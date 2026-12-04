import React, {createContext, useContext, useEffect, useMemo, useState} from 'react';
import {categories, photoProjects} from './projects';
import assets from './assets.json';

const PortfolioContext = createContext(null);
const endpoint = import.meta.env.VITE_MEDIA_API_URL || import.meta.env.VITE_VIDEO_API_URL || '/api/videos.json';
const supportedCategories = new Set(categories.filter(category => category.id !== 'all').map(category => category.id));
let catalogRequest;

function safeSource(value) {
  return typeof value === 'string' && (/^\/(?!\/)/.test(value) || /^https?:\/\//i.test(value));
}

function prepareImage(item, src) {
  return {
    src, width: Number(item.width) > 0 ? Number(item.width) : 1080,
    height: Number(item.height) > 0 ? Number(item.height) : 1920,
    sizes: Array.isArray(item.sizes) ? item.sizes.filter(size => size && safeSource(size.src) && Number(size.width) > 0) : [],
    placeholder: typeof item.placeholder === 'string' && /^data:image\/(avif|webp|jpeg|png);base64,[\w+/=]+$/.test(item.placeholder)
      ? item.placeholder : undefined,
  };
}

function preparePhotos(items, title) {
  return Array.isArray(items) ? items.filter(image => safeSource(image?.src)).map(image => ({
    ...prepareImage(image, image.src),
    source: image.source || image.src, alt: image.alt || title,
    kind: 'photo', device: image.device || 'pending',
  })) : [];
}

const photosByPath = new Map(Object.values(assets).map(photo => [photo.src, photo]));

function photoName(item) {
  return (item.source || item.src || '').split(/[?#]/, 1)[0].split('/').pop()
    .replace(/\.(webp|avif|jpe?g|png)$/i, '').toLowerCase();
}

function withWeddingPhotos(project) {
  const incoming = __LOCAL_WEDDING_PHOTOS__[project.id];
  if (!incoming?.length) return project;

  const existing = new Set(project.media.map(photoName));
  const photos = incoming.filter(photo => !existing.has(photoName(photo))).map(photo => ({
    ...photo, ...photosByPath.get(photo.src), alt: photo.alt,
  }));
  if (!photos.length) return project;

  return {
    ...project,
    homePreview: project.homePreview || project.media.slice(0, 3),
    media: [...project.media, ...preparePhotos(photos, project.title)],
  };
}

const initialPhotos = photoProjects.map(withWeddingPhotos);

function resolveCategory(value) {
  return supportedCategories.has(value) ? value : 'commercial';
}

function catalogOf(data) {
  if (!Array.isArray(data?.videos)) throw new Error('Invalid portfolio catalog');
  const verified = new Map(photoProjects.map(project => [project.id, project]));
  const validId = item => item && /^[a-z0-9-]+$/.test(item.id || '') && typeof item.title === 'string' && item.title;
  if (Array.isArray(data.photos)) {
    for (const item of data.photos) {
      if (!validId(item) || !Array.isArray(item.media)) continue;
      const media = preparePhotos(item.media, item.title);
      if (media.length) verified.set(item.id, {
        id: item.id, title: item.title, category: resolveCategory(item.category), description: item.description,
        mark: safeSource(item.mark) ? item.mark : verified.get(item.id)?.mark,
        markAlt: item.markAlt || verified.get(item.id)?.markAlt,
        tone: item.tone || verified.get(item.id)?.tone, media,
      });
    }
  }

  for (const [id, project] of verified) {
    const preview = preparePhotos(data.homePreviews?.[id], project.title);
    if (preview.length) verified.set(id, {...project, homePreview: preview});
  }

  const ids = new Set(verified.keys());
  const films = data.videos.flatMap(item => {
    if (!validId(item) || ids.has(item.id) || !safeSource(item.src) || !safeSource(item.poster)) return [];
    ids.add(item.id);
    return [{
      id: item.id, title: item.title, description: item.description, category: resolveCategory(item.category),
      media: [{
        ...prepareImage(item, item.poster), kind: 'video', source: item.source || item.id, videoUrl: item.src,
        alt: item.alt || item.title, device: item.device || 'pending',
        captionsUrl: safeSource(item.captionsUrl) ? item.captionsUrl : undefined,
      }],
    }];
  });
  return {films, photos: Array.from(verified.values(), withWeddingPhotos), loading: false, failed: false};
}

function loadCatalog() {
  catalogRequest ??= fetch(endpoint).then(response => {
    if (!response.ok) throw new Error('Portfolio catalog unavailable');
    return response.json();
  }).then(catalogOf).catch(error => {
    catalogRequest = undefined;
    throw error;
  });
  return catalogRequest;
}

if (typeof window !== 'undefined') loadCatalog().catch(() => {});

export function PortfolioProvider({children}) {
  const [catalog, setCatalog] = useState({films: [], photos: initialPhotos, loading: true, failed: false});
  useEffect(() => {
    let mounted = true;
    loadCatalog().then(result => {
      if (mounted) setCatalog(result);
    }).catch(() => {
      if (mounted) setCatalog({films: [], photos: initialPhotos, loading: false, failed: true});
    });
    return () => { mounted = false; };
  }, []);

  const value = useMemo(() => {
    const projects = [...catalog.photos, ...catalog.films];
    return {...catalog, projects, getProject: id => projects.find(project => project.id === id)};
  }, [catalog]);
  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export const usePortfolio = () => useContext(PortfolioContext);
