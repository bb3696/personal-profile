const PARK_THUMBNAIL_VERSION = 'illustrated-520-v1';

export function getParkThumbnailFilename(name) {
  if (name === 'Chiricahua') return 'Chiricahua_National_Monument.jpg';
  return `${name
    .replace(/’/g, '')
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, '_')}_National_Park.jpg`;
}

export function getParkThumbnailPath(name) {
  return `${import.meta.env.BASE_URL}thumbnails/${getParkThumbnailFilename(name)}?v=${PARK_THUMBNAIL_VERSION}`;
}
