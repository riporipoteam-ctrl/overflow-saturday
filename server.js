// Flux Rec Saturday overflow: public-read snapshots + launch status.
// Zero dependencies. Runs on Railway trial / Render free / any Node host.
// NEVER serve login, store purchases, or per-player data from here.
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, 'public');
const PORT = process.env.PORT || 8080;
const STATUS = { game: 'Flux Rec', launch: 'Saturday waves', wave: process.env.WAVE || '1',
  message: process.env.STATUS_MESSAGE || 'Launching in waves so servers stay stable. Keep this page open.',
  updated: new Date().toISOString() };
http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/health' || url === '/status.json') {
    res.writeHead(200, {'Content-Type':'application/json','Cache-Control':'public, max-age=30'});
    return res.end(JSON.stringify(url === '/health' ? {ok:true} : STATUS));
  }
  if (url === '/') {
    res.writeHead(200, {'Content-Type':'text/html','Cache-Control':'public, max-age=30'});
    return res.end(`<!doctype html><title>Flux Rec status</title><h1>Flux Rec</h1><p>${STATUS.message}</p><p>Wave ${STATUS.wave}</p>`);
  }
  const file = path.normalize(path.join(ROOT, url));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404, {'Content-Type':'application/json'}); return res.end('{"error":"not found"}');
  }
  res.writeHead(200, {'Content-Type':'application/json','Cache-Control':'public, max-age=3600, stale-while-revalidate=86400'});
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log('overflow on', PORT));
