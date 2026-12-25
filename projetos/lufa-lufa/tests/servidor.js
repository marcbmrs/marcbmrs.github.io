// Servidor estático mínimo para a prévia local e para o teste de navegador.
// Atende pedidos parciais (Range), que o vídeo usa. Uso: node tests/servidor.js 8795
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const RAIZ = path.join(__dirname, '..');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.md': 'text/markdown; charset=utf-8' };

function criar({ falhar } = {}) {
  return http.createServer((req, res) => {
    let caminho = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (caminho.endsWith('/')) caminho += 'index.html';
    const arquivo = path.normalize(path.join(RAIZ, caminho));
    if (!arquivo.startsWith(RAIZ) || (falhar && falhar.test(caminho))) { res.writeHead(404).end('nao encontrado'); return; }
    fs.stat(arquivo, (erro, info) => {
      if (erro || !info.isFile()) { res.writeHead(404).end('nao encontrado'); return; }
      const cab = { 'Content-Type': TIPOS[path.extname(arquivo)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
      const faixa = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
      if (faixa) {
        const ini = faixa[1] ? Number(faixa[1]) : 0;
        const fim = faixa[2] ? Math.min(Number(faixa[2]), info.size - 1) : info.size - 1;
        if (ini > fim) { res.writeHead(416, { 'Content-Range': `bytes */${info.size}` }).end(); return; }
        res.writeHead(206, { ...cab, 'Content-Range': `bytes ${ini}-${fim}/${info.size}`, 'Content-Length': fim - ini + 1 });
        fs.createReadStream(arquivo, { start: ini, end: fim }).pipe(res);
      } else {
        res.writeHead(200, { ...cab, 'Content-Length': info.size });
        fs.createReadStream(arquivo).pipe(res);
      }
    });
  });
}

module.exports = { criar };
if (require.main === module) {
  const porta = Number(process.argv[2]) || 8795;
  criar().listen(porta, '127.0.0.1', () => console.log(`Lufa-Lufa em http://127.0.0.1:${porta}/`));
}
