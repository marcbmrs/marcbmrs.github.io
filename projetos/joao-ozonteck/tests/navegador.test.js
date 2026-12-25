// Teste de ponta a ponta no Chrome sem interface, em nove tamanhos de tela.
// node --test tests/navegador.test.js   (pula se o Chrome não for encontrado)
// CAPTURAS=<pasta> também salva uma imagem PNG de cada etapa principal.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { existsSync, mkdtempSync } from 'node:fs'
import { execFile } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, join, extname, normalize } from 'node:path'
import { tmpdir } from 'node:os'

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..')
const CHROME = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find(c => c && existsSync(c))
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif' }
// os dois últimos: celular deitado e computador de 1366 × 768 com zoom de 200%
const TAMANHOS = [[320, 568], [360, 800], [390, 844], [430, 932], [768, 1024], [1366, 768], [1440, 900], [844, 390], [683, 384]]
const ETAPAS_CAPTURA = ['inicio', 'arrasto', 'aberta', 'produtos', 'quiz', 'folha', 'equipe', 'ganhos', 'niveis', 'apoio', 'simular', 'personalizar', 'mensagem', 'kit', 'custos', 'jornada', 'contato']

let servidor, base
test.before(async () => {
  servidor = createServer(async (req, res) => {
    try {
      let caminho = decodeURIComponent(new URL(req.url, 'http://x').pathname)
      if (caminho.endsWith('/')) caminho += 'index.html'
      const arquivo = normalize(join(raiz, caminho))
      if (!arquivo.startsWith(raiz)) throw new Error('fora da pasta')
      const corpo = await readFile(arquivo)
      res.writeHead(200, { 'content-type': TIPOS[extname(arquivo)] || 'application/octet-stream', 'cache-control': 'no-store' })
      res.end(corpo)
    } catch {
      res.writeHead(404).end()
    }
  })
  await new Promise(r => servidor.listen(0, '127.0.0.1', r))
  base = `http://127.0.0.1:${servidor.address().port}`
})
test.after(() => servidor && servidor.close())

const perfil = mkdtempSync(join(tmpdir(), 'joao-ozonteck-'))
let execucao = 0
function chrome(args) {
  // um perfil por execução: com o perfil compartilhado o Chrome reaproveita o processo e não devolve a saída
  const dados = join(perfil, String(++execucao))
  return new Promise((resolve, reject) => {
    const filho = execFile(CHROME, ['--headless=new', '--hide-scrollbars', '--no-first-run', '--disable-extensions', `--user-data-dir=${dados}`, '--virtual-time-budget=20000', ...args],
      { maxBuffer: 20e6, timeout: 60000, windowsHide: true }, (erro, saida) => (erro ? reject(erro) : resolve(saida)))
    filho.stdin && filho.stdin.end()
  })
}

for (const [w, h] of TAMANHOS) {
  test(`experiência completa em ${w} × ${h}`, { skip: !CHROME && 'Chrome não encontrado', timeout: 120000 }, async () => {
    const dom = await chrome([`--window-size=${Math.max(w, 600) + 40},${h + 160}`, '--dump-dom', `${base}/tests/moldura.html?w=${w}&h=${h}`])
    const bruto = (dom.match(/<pre id="resultado"[^>]*>([\s\S]*?)<\/pre>/) || [])[1]
    assert.ok(bruto, 'o roteiro não terminou')
    const r = JSON.parse(bruto.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'))
    assert.equal(r.largura, w)
    assert.equal(r.altura, h)
    assert.ok(r.total >= 100, `poucas verificações: ${r.total}`)
    assert.deepEqual(r.falhas, [])
  })
}

// Mesmo roteiro num aparelho sem WebGL: calculadora, ganhos e demais telas precisam funcionar sem a cena 3D.
for (const [w, h] of [[360, 800], [1366, 768]]) {
  test(`experiência completa sem WebGL em ${w} × ${h}`, { skip: !CHROME && 'Chrome não encontrado', timeout: 120000 }, async () => {
    const dom = await chrome([`--window-size=${Math.max(w, 600) + 40},${h + 160}`, '--dump-dom', `${base}/tests/moldura.html?w=${w}&h=${h}&sem3d=1`])
    const bruto = (dom.match(/<pre id="resultado"[^>]*>([\s\S]*?)<\/pre>/) || [])[1]
    assert.ok(bruto, 'o roteiro não terminou')
    const r = JSON.parse(bruto.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'))
    assert.ok(r.resultados.some(x => x.nome === 'sem WebGL: página segue sem a cena 3D' && x.ok))
    assert.ok(r.total >= 95, `poucas verificações: ${r.total}`)
    assert.deepEqual(r.falhas, [])
  })
}

test('capturas das etapas principais', { skip: (!CHROME || !process.env.CAPTURAS) && 'defina CAPTURAS=<pasta> para gerar', timeout: 600000 }, async () => {
  for (const [w, h] of [[390, 844], [1366, 768]])
    for (const etapa of ETAPAS_CAPTURA) {
      const arquivo = join(process.env.CAPTURAS, `${w}-${String(ETAPAS_CAPTURA.indexOf(etapa) + 1).padStart(2, '0')}-${etapa}.png`)
      // telas estreitas vão dentro da moldura (o Chrome não abre janela com menos de ~500 px); recortar depois
      await chrome([`--window-size=${Math.max(w, 600)},${h}`, `--screenshot=${arquivo}`, `${base}/tests/moldura.html?w=${w}&h=${h}&ate=${etapa}`])
      assert.ok(existsSync(arquivo), arquivo)
    }
})
