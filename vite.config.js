import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { PARK_COVER_SIZES } from './src/data/parkCover.js';
import { routes, routeMeta } from './src/data/routeMetadata.js';

// Defaults to the existing GitHub Pages project path. The custom-domain build uses VITE_BASE_URL=/.
const base =
  process.env.VITE_BASE_URL || (process.env.NODE_ENV === 'production' ? '/personal-profile/' : '/');
function escape(text) {
  return text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}
function routeDocuments() {
  return {
    name: 'travel-route-documents',
    enforce: 'post',
    generateBundle(_, bundle) {
      const index = bundle['index.html'];
      if (!index) return;
      const template = String(index.source);
      for (const [path, meta] of Object.entries({ ...routes, '/404': routeMeta('/404') })) {
        const title = escape(meta.title),
          description = escape(meta.description);
        const hints = [];
        const names = { '/parks': 'Parks', '/usmap': 'USMap' };
        const chunk = Object.values(bundle).find(
          (item) => item.type === 'chunk' && item.name === names[path],
        );
        if (chunk) {
          const dependencies = new Set(),
            css = new Set();
          function collect(item) {
            if (!item || dependencies.has(item.fileName) || item.type !== 'chunk' || item.isEntry)
              return;
            dependencies.add(item.fileName);
            for (const filename of item.viteMetadata?.importedCss || []) css.add(filename);
            for (const file of item.imports) collect(bundle[file]);
          }
          collect(chunk);
          for (const file of dependencies)
            hints.push('<link rel="modulepreload" crossorigin href="' + base + file + '">');
          for (const file of css) hints.push('<link rel="stylesheet" href="' + base + file + '">');
        }
        const sans = Object.keys(bundle).find(name => name.includes('inter-latin-variable-') && name.endsWith('.woff2'));
        if (sans) hints.push(`<link rel="preload" as="font" type="font/woff2" crossorigin href="${base}${sans}">`);
        if (path !== '/404') {
          const serif = Object.keys(bundle).find(
            (name) => name.includes(path === '/' ? 'newsreader-latin-italic-variable-' : 'newsreader-latin-variable-') && name.endsWith('.woff2'),
          );
          if (serif)
            hints.push(
              '<link rel="preload" as="font" type="font/woff2" crossorigin href="' + base + serif + '">',
            );
        }
        if (path === '/parks') {
          const photos = base + 'atlas/photos/';
          hints.push(
            '<link rel="preload" as="image" type="image/webp" fetchpriority="high" imagesrcset="' +
              photos +
              'yosemite-small.webp 640w, ' +
              photos +
              'yosemite-medium.webp 960w, ' +
              photos +
              'yosemite.webp 1600w" imagesizes="' +
              PARK_COVER_SIZES +
              '">',
          );
        }
        const html = template
          .replace('</head>', hints.join('\n') + '\n</head>')
          .replace(/<title>.*?<\/title>/, '<title>' + title + '</title>')
          .replace(
            /(<meta\s+(?:name|property)="(?:og:title|twitter:title)"\s+content=")[^"]*(")/g,
            '$1' + title + '$2',
          )
          .replace(
            /(<meta\s+(?:name|property)="(?:description|og:description|twitter:description)"\s+content=")[^"]*(")/g,
            '$1' + description + '$2',
          );
        if (path === '/') index.source = html;
        else this.emitFile({ type: 'asset', fileName: path === '/404' ? '404.html' : path.slice(1) + '/index.html', source: html });
      }
    },
  };
}
export default defineConfig({
  base,
  build: { copyPublicDir: false, assetsInlineLimit: 0 },
  plugins: [react(), routeDocuments()],
});
