// Staging-only static host. Unknown paths remain 404; known sections get their emitted document.
const { createServer } = require('node:http');
const { createReadStream, statSync } = require('node:fs');
const { resolve, extname, sep, join } = require('node:path');
const { createGzip } = require('node:zlib');
const directory=resolve(process.env.ATLAS_DIST||'dist');
const port=Number(process.env.ATLAS_PORT||4293);
const prefix=process.env.ATLAS_PREFIX||'';
const media={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.woff2':'font/woff2','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.avif':'image/avif','.webp':'image/webp','.txt':'text/plain; charset=utf-8'};
createServer((req,res)=>{
  try {
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if(prefix && !(pathname===prefix||pathname.startsWith(prefix+'/'))){res.writeHead(404).end('Not found');return;}
    let file=resolve(directory,'.'+(pathname.slice(prefix.length)||'/'));
    if(file!==directory&&!file.startsWith(directory+sep)){res.writeHead(404).end('Not found');return;}
    if(statSync(file).isDirectory())file=join(file,'index.html');
    if(!statSync(file).isFile()){res.writeHead(404).end('Not found');return;}
    const mime=media[extname(file)]||'application/octet-stream';
    const headers={'Content-Type':mime};
    const gzip=/(^|,| )gzip(,|$|;)/.test(req.headers['accept-encoding']||'')&&/^(text\/|application\/json|image\/svg)/.test(mime);
    if(gzip){headers['Content-Encoding']='gzip';headers['Vary']='Accept-Encoding';}
    res.writeHead(200,headers);
    if(req.method==='HEAD'){res.end();return;}
    const stream=createReadStream(file);
    if(gzip)stream.pipe(createGzip()).pipe(res);else stream.pipe(res);
  } catch {
    if (req.headers.accept?.includes('text/html')) {
      res.writeHead(404, { 'Content-Type': media['.html'] });
      const page = createReadStream(join(directory, '404.html'));
      page.on('error', () => res.end('Not found'));
      page.pipe(res);
    } else res.writeHead(404).end('Not found');
  }
}).listen(port,'127.0.0.1');
