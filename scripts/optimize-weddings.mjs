import {createHash} from 'node:crypto';
import {
  closeSync, constants, copyFileSync, existsSync, mkdirSync, mkdtempSync, openSync,
  readFileSync, realpathSync, renameSync, rmSync, statSync, unlinkSync, writeFileSync,
} from 'node:fs';
import {basename, dirname, isAbsolute, join, relative, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
import {weddingOriginals, weddingVariantsManifest} from '../vite.config.js';
import {imageSet} from './import-media.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const optimizedDirectory = 'weddings-optimized';
const target = join(root, 'public', 'media', optimizedDirectory);
const lockPath = join(root, 'scripts', '.optimize-weddings.lock');

const mb = bytes => `${(bytes / 1_000_000).toFixed(2)} MB`;
const bytesOf = files => files.reduce((total, file) => total + statSync(file).size, 0);
const fingerprint = file => createHash('sha256').update(readFileSync(file)).digest('hex');

function isInProject(folder) {
  const path = relative(realpathSync(root), folder);
  return path === '' || (!isAbsolute(path) && path !== '..' && !path.startsWith(`..${sep}`));
}

function selectOriginals() {
  const byName = new Map();
  const references = ['src/data/assets.json', 'public/api/videos.json'].map(file => readFileSync(join(root, file), 'utf8'));
  for (const image of weddingOriginals()) {
    if (references.some(json => json.includes(JSON.stringify(image.path)))) {
      console.log(`Keeping ${image.name} because it has a separate catalog reference.`);
      continue;
    }
    const matching = byName.get(image.stem) || [];
    if (matching.length && fingerprint(matching[0].file) !== fingerprint(image.file)) {
      throw new Error(`Two different wedding photos share the name ${image.stem}. Move the unintended duplicate outside public/media and retry.`);
    }
    matching.push(image);
    byName.set(image.stem, matching);
  }
  return [...byName.values()];
}

function optimize(backupArg) {
  if (!backupArg) throw new Error('Specify a backup folder outside the project with --backup <path>.');
  const requestedBackup = resolve(backupArg);
  if (isInProject(requestedBackup)) throw new Error('Choose a backup folder outside the project.');
  const originals = selectOriginals();
  if (!originals.length) {
    console.log('No unoptimized wedding JPG, JPEG or PNG photos found.');
    return;
  }
  mkdirSync(requestedBackup, {recursive: true});
  const backup = realpathSync(requestedBackup);
  if (isInProject(backup)) throw new Error('The backup folder resolves to a folder inside the project.');

  let lock;
  try {
    lock = openSync(lockPath, 'wx');
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    throw new Error('Another optimization may be in progress. If it has stopped, remove scripts/.optimize-weddings.lock before retrying.');
  }

  let stage;
  const pendingManifest = `${weddingVariantsManifest}.${process.pid}.tmp`;
  try {
    stage = mkdtempSync(join(root, '.wedding-optimize-'));
    const folder = join(stage, optimizedDirectory);
    mkdirSync(folder);
    const prepared = [];
    for (const [index, inputs] of originals.entries()) {
      const original = inputs[0];
      console.log(`[${index + 1}/${originals.length}] ${original.name}`);
      const media = imageSet({input: original.file, directory: optimizedDirectory, name: original.stem, stage});
      const files = [media.src, ...media.sizes.map(size => size.src)].map(src => join(folder, basename(src)));
      const before = bytesOf(inputs.map(image => image.file));
      const after = bytesOf(files);
      if (after >= before) {
        console.log('  Keeping the original because it is already smaller.');
        continue;
      }
      prepared.push({inputs, files, before, after, media: {...media, source: original.name}});
    }
    if (!prepared.length) return;

    // Finish the backups before changing public assets.
    for (const {inputs} of prepared) {
      for (const image of inputs) {
        const copy = join(backup, relative(root, image.file));
        mkdirSync(dirname(copy), {recursive: true});
        if (!existsSync(copy)) copyFileSync(image.file, copy, constants.COPYFILE_EXCL);
        if (fingerprint(copy) !== fingerprint(image.file)) {
          throw new Error(`The backup differs for ${image.name}. Choose a fresh backup folder and retry.`);
        }
        image.backup = copy;
      }
    }

    const variants = existsSync(weddingVariantsManifest)
      ? JSON.parse(readFileSync(weddingVariantsManifest, 'utf8'))
      : {};
    mkdirSync(target, {recursive: true});
    for (const {inputs, files, media} of prepared) {
      for (const file of files) renameSync(file, join(target, basename(file)));
      variants[inputs[0].stem] = media;
    }
    writeFileSync(pendingManifest, JSON.stringify(variants, null, 2) + '\n');
    renameSync(pendingManifest, weddingVariantsManifest);

    for (const {inputs} of prepared) {
      for (const image of inputs) {
        if (fingerprint(image.file) !== fingerprint(image.backup)) {
          throw new Error(`${image.name} changed during optimization. Its original is still in the project.`);
        }
        unlinkSync(image.file);
      }
    }

    const before = prepared.reduce((total, entry) => total + entry.before, 0);
    const after = prepared.reduce((total, entry) => total + entry.after, 0);
    console.log(`Optimized ${prepared.length} photos: ${mb(before)} → ${mb(after)}. Saved ${mb(before - after)}.`);
    console.log(`Originals backed up to ${backup}`);
    console.log('Restart Vite, or run npm run build to prepare a deployment.');
  } finally {
    if (stage) rmSync(stage, {force: true, recursive: true});
    rmSync(pendingManifest, {force: true});
    closeSync(lock);
    rmSync(lockPath, {force: true});
  }
}

try {
  const {values} = parseArgs({options: {backup: {type: 'string'}, help: {type: 'boolean'}}});
  if (values.help) console.log('node scripts/optimize-weddings.mjs --backup <folder outside the project>');
  else optimize(values.backup);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
