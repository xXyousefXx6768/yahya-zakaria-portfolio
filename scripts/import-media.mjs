import {spawnSync} from 'node:child_process';
import {
  closeSync, copyFileSync, mkdirSync, mkdtempSync, openSync, readFileSync, readdirSync,
  renameSync, rmSync, writeFileSync,
} from 'node:fs';
import {basename, extname, join, resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';

const root = fileURLToPath(new URL('../', import.meta.url));
const catalogPath = join(root, 'public', 'api', 'videos.json');
const photoFormat = /\.(jpe?g|png|webp)$/i;
const videoFormat = /\.(mp4|mov|m4v|webm)$/i;
const videoCategories = new Set(['weddings', 'food', 'commercial', 'corporate']);

function run(command, args, showProgress = false) {
  const result = spawnSync(command, args, {
    encoding: 'utf8',
    windowsHide: true,
    stdio: ['ignore', showProgress ? 'ignore' : 'pipe', showProgress ? 'inherit' : 'pipe'],
  });
  if (result.error?.code === 'ENOENT') throw new Error(`${command} is not on PATH. Install FFmpeg and reopen the terminal.`);
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(result.stderr?.trim() || `${command} stopped (${result.signal || result.status}). See the preceding output.`);
  }
  return result.stdout;
}

function ffmpeg(args, showProgress = false) {
  const progress = showProgress ? ['-stats', '-stats_period', '1'] : [];
  return run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-nostdin', '-y', '-filter_threads', '2',
    ...progress, ...args], showProgress);
}

function probe(file) {
  const {streams: [stream], format} = JSON.parse(run('ffprobe', [
    '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', file,
  ]));
  if (!stream?.width || !stream?.height) throw new Error(`No image or video stream in ${basename(file)}`);
  return {width: stream.width, height: stream.height, duration: Number(format?.duration) || 0};
}

function slug(file) {
  const stem = basename(file, extname(file)).normalize('NFKD').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (!stem) throw new Error(`Give "${file}" a name containing letters A-Z or numbers, such as bridal-01.jpg.`);
  return stem;
}

function listFiles(folder, format) {
  const names = readdirSync(resolve(folder), {withFileTypes: true})
    .filter(entry => entry.isFile() && format.test(entry.name))
    .map(entry => entry.name).sort((a, b) => a.localeCompare(b, 'en', {numeric: true}));
  if (!names.length) throw new Error(`No matching media in ${folder}`);
  if (new Set(names.map(slug)).size !== names.length) throw new Error(`Rename files with duplicate base names in ${folder}.`);
  return names;
}

export function imageSet({input, directory, name, stage, at}) {
  const seek = at === undefined ? [] : ['-ss', String(at)];
  function makeImage(suffix, filter, quality) {
    const filename = `${name}${suffix}.webp`;
    const output = join(stage, directory, filename);
    ffmpeg([...seek, '-i', input, '-vf', filter, '-frames:v', '1', '-an', '-c:v', 'libwebp', '-quality', String(quality), output]);
    const {width, height} = probe(output);
    return {src: `/media/${directory}/${filename}`, width, height, output};
  }

  const original = makeImage('', "scale='min(1600,iw)':'min(1920,ih)':force_original_aspect_ratio=decrease", 82);
  const sizes = [480, 960].filter(width => width < original.width).map(width => {
    const variant = makeImage(`-${width}`, `scale=${width}:-1`, 75);
    return {src: variant.src, width: variant.width};
  });
  const thumb = makeImage('-placeholder', 'scale=16:16:force_original_aspect_ratio=decrease', 40);
  const placeholder = `data:image/webp;base64,${readFileSync(thumb.output).toString('base64')}`;
  rmSync(thumb.output);
  return {src: original.src, width: original.width, height: original.height, sizes, placeholder};
}

function prepareVideo(file, stage, existing, category) {
  const source = basename(file);
  const stem = slug(source);
  const output = join(stage, 'videos', `${stem}.mp4`);
  const scale = "scale=w='min(if(gt(iw,ih),1280,720),iw)':h='min(if(gt(iw,ih),720,1280),ih)':force_original_aspect_ratio=decrease:force_divisible_by=2";
  ffmpeg(['-i', file, '-map', '0:v:0', '-map', '0:a:0?', '-vf', scale, '-c:v', 'libx264', '-preset', 'fast',
    '-crf', '24', '-pix_fmt', 'yuv420p', '-threads', '2', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', output], true);
  console.log(`  Creating poster for ${source}…`);
  const {width, height, duration} = probe(output);
  const cover = imageSet({input: output, directory: 'posters', name: stem, stage, at: Math.min(1, duration / 5)});
  return {
    id: stem, title: source.slice(0, -extname(source).length), category,
    alt: `Preview frame from ${source}`, ...existing, source,
    src: `/media/videos/${stem}.mp4`, poster: cover.src, width, height, sizes: cover.sizes, placeholder: cover.placeholder,
  };
}

function importMedia(options) {
  if (!options.bridal && !options.videos) throw new Error('Specify --bridal, --videos, or both. Run npm run media:import -- --help.');
  if (!videoCategories.has(options.category)) throw new Error('Choose weddings, food, commercial, or corporate with --category.');
  const bridal = options.bridal ? listFiles(options.bridal, photoFormat) : [];
  const videos = options.videos ? listFiles(options.videos, videoFormat) : [];
  const lockPath = `${catalogPath}.import-lock`;
  let lock;
  try {
    lock = openSync(lockPath, 'wx');
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    throw new Error('An import may already be running. If it was interrupted and has stopped, delete public/api/videos.json.import-lock before retrying.');
  }
  let stage;
  const pendingCatalog = `${catalogPath}.${process.pid}.tmp`;

  try {
    stage = mkdtempSync(join(tmpdir(), 'yahya-media-'));
    const folders = ['videos', 'posters', 'bridal-home'];
    folders.forEach(folder => mkdirSync(join(stage, folder)));
    const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'));
    console.log(`Preparing ${bridal.length} bridal photos and ${videos.length} videos…`);

    if (bridal.length) {
      const previews = bridal.map((file, index) => {
        console.log(`[Photo ${index + 1}/${bridal.length}] ${file}`);
        return {
          ...imageSet({input: resolve(options.bridal, file), directory: 'bridal-home', name: slug(file), stage}),
          source: file, alt: `Bridal collection portrait ${index + 1}`,
        };
      });
      catalog.homePreviews = {...catalog.homePreviews, 'bridal-portraits': previews};
    }

    const entries = new Map(catalog.videos.map(item => [item.id, item]));
    for (const [index, file] of videos.entries()) {
      console.log(`[Video ${index + 1}/${videos.length}] ${file}`);
      const id = slug(file);
      const existing = catalog.videos.find(item => item.source?.toLowerCase() === file.toLowerCase());
      if (!existing && entries.has(id)) throw new Error(`The video ID ${id} is already used. Rename ${file}.`);
      const entry = prepareVideo(resolve(options.videos, file), stage, existing, options.category);
      entries.set(entry.id, entry);
    }
    catalog.videos = [...entries.values()];
    console.log('Saving media and updating the catalog…');

    for (const folder of folders) {
      const target = join(root, 'public', 'media', folder);
      mkdirSync(target, {recursive: true});
      readdirSync(join(stage, folder)).forEach(file => copyFileSync(join(stage, folder, file), join(target, file)));
    }
    writeFileSync(pendingCatalog, JSON.stringify(catalog, null, 2) + '\n');
    renameSync(pendingCatalog, catalogPath);
    console.log(`Imported ${bridal.length} bridal photos and ${videos.length} videos. Catalog updated: public/api/videos.json`);
  } finally {
    if (stage) rmSync(stage, {force: true, recursive: true});
    rmSync(pendingCatalog, {force: true});
    closeSync(lock);
    rmSync(lockPath, {force: true});
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const {values: options} = parseArgs({options: {
      bridal: {type: 'string'}, videos: {type: 'string'}, category: {type: 'string', default: 'commercial'},
      help: {type: 'boolean'},
    }});
    if (options.help) console.log('npm run media:import -- [--bridal <photo folder>] [--videos <video folder>] [--category commercial]');
    else importMedia(options);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
