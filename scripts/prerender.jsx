import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import sharp from 'sharp';
import App from '../src/App';
import { PARK_NAMES } from '../src/data/parkList';
import { getParkThumbnailFilename } from '../src/utils/parkImages';

const base = import.meta.env.BASE_URL;
// Only public, non-personalized pages can be hydrated from static markup.
for (const path of ['/', '/projects']) {
  const file = join('dist', path, 'index.html');
  const html = await readFile(file, 'utf8');
  const content = renderToString(
    <StaticRouter basename={base.replace(/\/$/, '') || '/'} location={base + path.slice(1)}>
      <App />
    </StaticRouter>,
  );
  const root = `<div id="root" data-page="${path}">${content}</div>`;
  await writeFile(file, html.replace('<div id="root"></div>', () => root));
}

// Preserve the illustration originals and publish only the thumbnails used by the log.
await cp('public', 'dist', { recursive: true, filter: path => path !== join('public', 'thumbnails') });
await mkdir('dist/thumbnails', { recursive: true });
for (const park of PARK_NAMES) {
  const file = getParkThumbnailFilename(park);
  await sharp(join('public/thumbnails', file))
    .resize({ width: 520, withoutEnlargement: true })
    .jpeg({ quality: 82, progressive: true })
    .toFile(join('dist/thumbnails', file));
}
