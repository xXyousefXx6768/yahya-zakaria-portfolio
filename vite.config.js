import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

const publicDirectory = fileURLToPath(new URL('./public/', import.meta.url));
export const weddingVariantsManifest = fileURLToPath(new URL('./src/data/wedding-variants.json', import.meta.url));
const imageExtension = /\.(webp|avif|jpe?g|png)$/i;
const groups = {
  'wedding-editorial': [
    '2y6a4570', '2y6a4523', '2y6a4486', '2y6a4428', '2y6a2306', '2y6a1888',
    '2y6a1253', '2y6a1217', '2y6a1190', '2y6a1186', '2y6a1174', '2y6a1130',
    '2y6a4797', '2y6a4785', '2y6a4784', '2y6a1055', '2y6a1048', '2y6a0894',
    '2y6a0878', '2y6a0877', '2y6a0631', '2y6a0628', '2y6a0606', '2y6a0594',
    '2y6a0497',
  ],
  'bridal-portraits': [
    '2y6a2094', '2y6a0608', '2y6a0348', '2y6a0325', 'img_3619', 'img_3617',
    'img_3620', 'img_3621', 'img_3615', 'img_3613', 'img_3616', 'img_3614',
    'img_3592', '2y6a0663', '2y6a0508', '2y6a8669', '2y6a8572-recovered',
    '2y6a8540-recovered', '2y6a8499-recovered', '2y6a8453-recovered', '2y6a0763',
    '2y6a0762', '2y6a0760', '2y6a0660', '2y6a0644', '2y6a0598',
  ],
};

function publicImages(directory, url) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, {withFileTypes: true}).flatMap(entry => {
    const file = join(directory, entry.name);
    const path = `${url}/${encodeURIComponent(entry.name)}`;
    if (entry.isDirectory()) return publicImages(file, path);
    const match = entry.name.match(imageExtension);
    return entry.isFile() && match ? [{
      file, path, name: entry.name, stem: entry.name.slice(0, match.index).toLowerCase(),
      format: match[1].toLowerCase(),
    }] : [];
  });
}

export function weddingOriginals() {
  const names = new Set(Object.values(groups).flat());
  return publicImages(join(publicDirectory, 'media'), '/media')
    .filter(image => names.has(image.stem) && /^(jpe?g|png)$/.test(image.format));
}

function mediaSettings() {
  const formats = ['webp', 'avif', 'jpg', 'jpeg', 'png'];
  const images = publicImages(join(publicDirectory, 'media'), '/media');
  images.sort((a, b) => formats.indexOf(a.format) - formats.indexOf(b.format) || a.path.localeCompare(b.path, 'en'));
  const byName = new Map();
  const paths = new Map();
  for (const image of images) {
    if (!byName.has(image.stem)) byName.set(image.stem, image);
    paths.set(image.path.toLowerCase(), image.path);
  }
  const variants = existsSync(weddingVariantsManifest)
    ? JSON.parse(readFileSync(weddingVariantsManifest, 'utf8'))
    : {};
  const weddingPhotos = Object.fromEntries(Object.entries(groups).map(([project, names]) => [
    project, names.flatMap((name, index) => {
      const alt = `Wedding photograph ${index + 1}`;
      const optimized = variants[name];
      if (optimized && paths.has(optimized.src.toLowerCase())) {
        const sizes = optimized.sizes.filter(size => paths.has(size.src.toLowerCase()));
        return [{...optimized, alt, sizes}];
      }
      const image = byName.get(name);
      if (!image) return [];
      const base = image.path.slice(0, image.path.lastIndexOf('.')).toLowerCase();
      const sizes = [480, 960].flatMap(width => {
        const src = paths.get(`${base}-${width}.${image.format}`);
        return src ? [{src, width}] : [];
      });
      return [{src: image.path, source: image.name, sizes, alt}];
    }),
  ]));
  const certificate = images.find(image =>
    image.path.startsWith('/media/credentials/') && image.stem === 'taalamha-content-creation',
  );
  return {
    __LOCAL_WEDDING_PHOTOS__: JSON.stringify(weddingPhotos),
    __TAALAMHA_CERTIFICATE__: JSON.stringify(certificate?.path || ''),
  };
}

export default defineConfig(() => ({plugins: [react()], define: mediaSettings()}));
