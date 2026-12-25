// Confere a página estática: prévia sem indexação, metadados, estrutura, honestidade e arquivos.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..')
const ler = arquivo => readFileSync(join(raiz, arquivo), 'utf8')
const html = ler('index.html')
const meta = nome => (html.match(new RegExp(`<meta (?:name|property)="${nome}" content="([^"]*)"`)) || [])[1]
const visivel = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg class="so-leitor"[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ')

test('prévia: noindex, sem canonical e identificada como demonstração independente', () => {
  assert.match(meta('robots'), /noindex/)
  assert.match(meta('robots'), /nofollow/)
  assert.doesNotMatch(html, /rel="canonical"/)
  assert.match(html, /<p class="faixa">Demonstração independente · Marcos Dev<\/p>/)
  assert.match(html, /Não é o site oficial da Cia Só Split/)
  assert.match(html, /<html lang="pt-BR">/)
})

test('compartilhamento: Open Graph completo com arte 1200 × 630 existente', () => {
  const base = 'https://marcbmrs.github.io/projetos/cia-so-split/'
  assert.equal(meta('og:url'), base)
  assert.equal(meta('og:type'), 'website')
  assert.ok(meta('og:title') && meta('og:description') && meta('og:image:alt') && meta('description'))
  assert.equal(meta('og:image:width'), '1200')
  assert.equal(meta('og:image:height'), '630')
  assert.equal(meta('twitter:card'), 'summary_large_image')
  const imagem = meta('og:image')
  assert.ok(imagem.startsWith(base))
  const arquivo = join(raiz, imagem.slice(base.length))
  assert.ok(existsSync(arquivo), 'arte de compartilhamento ausente: ' + arquivo)
  const bytes = readFileSync(arquivo)
  // JPEG: procura o marcador SOF para ler as dimensões
  let i = 2, largura = 0, altura = 0
  while (i < bytes.length) {
    const m = bytes[i + 1]
    if (m >= 0xc0 && m <= 0xc3) { altura = bytes.readUInt16BE(i + 5); largura = bytes.readUInt16BE(i + 7); break }
    i += 2 + bytes.readUInt16BE(i + 2)
  }
  assert.deepEqual([largura, altura], [1200, 630])
  assert.ok(statSync(arquivo).size < 300_000)
})

test('estrutura: um h1, as cinco seções, quatro detalhes, dois serviços e três ambientes', () => {
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1)
  for (const id of ['inicio', 'de-perto', 'servicos', 'ambientes', 'contato']) assert.match(html, new RegExp(`<section class="[a-z]+" id="${id}"`))
  assert.equal((html.match(/class="ponto"/g) || []).length, 4)
  assert.equal((html.match(/<article class="detalhe"/g) || []).length, 4)
  assert.equal((html.match(/class="servico" role="tabpanel"/g) || []).length, 2)
  assert.equal((html.match(/<figure class="ambiente"/g) || []).length, 3)
  assert.match(html, /<dialog class="folha"/)
  assert.match(html, /<a class="pular" href="#conteudo">/)
})

test('cada ponto da imagem tem o seu detalhe na mesma posição e na mesma ordem', () => {
  const pontos = [...html.matchAll(/class="ponto" type="button" style="(--x:[\d.]+;--y:[\d.]+)" data-ponto="(\d)"[^>]*aria-label="Detalhe (\d): ([^"]+)"/g)]
  const detalhes = [...html.matchAll(/<article class="detalhe" style="(--x:[\d.]+;--y:[\d.]+)" data-detalhe="([^"]+)"/g)]
  assert.equal(pontos.length, 4)
  pontos.forEach((ponto, i) => {
    assert.equal(ponto[1], detalhes[i][1])
    assert.equal(Number(ponto[2]), i)
    assert.equal(Number(ponto[3]), i + 1)
    const [x, y] = ponto[1].match(/[\d.]+/g).map(Number)
    assert.ok(x > 6 && x < 94 && y > 8 && y < 92, 'ponto com folga das bordas da imagem')
  })
})

test('honestidade: imagens marcadas como ilustrativas e nada inventado', () => {
  assert.ok((html.match(/class="selo">Image(m|ns) ilustrativas?</g) || []).length >= 6, 'toda imagem grande leva o selo')
  assert.match(html, /Imagens ilustrativas, geradas por IA: não são fotos de serviços realizados/)
  const proibidos = [/R\$\s?\d/, /\d+\s+anos/i, /\d+\s*(clientes|instala[çc][õo]es|avalia[çc][õo]es)/i, /garantia/i, /certificad/i, /autorizad/i, /depoimento/i, /estrelas?/i, /credenciad/i, /melhor(es)? da regi/i, /BTU/i, /higieniza/i, /carga de g[aá]s/i]
  for (const p of proibidos) assert.doesNotMatch(visivel, p)
  for (const marca of ['Samsung', 'LG', 'Midea', 'Gree', 'Daikin', 'Fujitsu', 'Elgin', 'Consul', 'Electrolux', 'Carrier', 'Springer', 'Philco', 'TCL', 'Hitachi']) assert.doesNotMatch(visivel, new RegExp(`\\b${marca}\\b`))
})

test('contato: nenhum número, link ou dado privado na página; mensagem só simulada', () => {
  for (const arquivo of ['index.html', 'scripts/config.js', 'scripts/main.js', 'styles/main.css'])
    assert.doesNotMatch(ler(arquivo), /wa\.me\/\d|api\.whatsapp|tel:\+?\d|\(\d{2}\)\s?\d{4,5}-?\d{4}|\b55\d{10,11}\b|@gmail|@hotmail/, arquivo)
  assert.match(ler('scripts/config.js'), /previa: true/)
  assert.match(ler('scripts/config.js'), /whatsapp: null/)
  assert.match(html, /Demonstração: nada é enviado/)
  assert.doesNotMatch(html, /<input[^>]+type="(email|tel|password)"/)
  assert.doesNotMatch(html, /required/)
  assert.match(html, /<textarea name="observacao" rows="2" maxlength="240"/)
})

test('segurança: nenhum recurso externo e nenhum HTML montado a partir do que a pessoa digita', () => {
  const externos = [...html.matchAll(/(?:src|href|srcset)="(https?:\/\/[^"]+)"/g)].map(m => m[1])
  assert.deepEqual(externos, [])
  for (const arquivo of ['scripts/main.js', 'scripts/logica.js', 'styles/main.css']) {
    const fonte = ler(arquivo)
    assert.doesNotMatch(fonte.replace('https://wa.me/${numero}', ''), /https?:\/\//, arquivo + ' não deve carregar nada de fora')
    assert.doesNotMatch(fonte, /innerHTML|insertAdjacentHTML|document\.write|eval\(/, arquivo)
  }
})

test('imagens: toda foto citada existe em AVIF e WebP, com dimensões declaradas e peso contido', () => {
  const citadas = [...new Set([...html.matchAll(/assets\/images\/([a-z0-9-]+\.(?:avif|webp|jpg))/g)].map(m => m[1]))]
  assert.ok(citadas.length >= 45, 'esperava 11 fotos em duas larguras e dois formatos, mais a arte: ' + citadas.length)
  for (const nome of citadas) {
    const arquivo = join(raiz, 'assets/images', nome)
    assert.ok(existsSync(arquivo), nome)
    assert.ok(statSync(arquivo).size < 160_000, nome + ' acima de 160 KB')
  }
  const naPasta = readdirSync(join(raiz, 'assets/images'))
  assert.deepEqual(naPasta.filter(n => !citadas.includes(n)), [], 'arquivo sobrando em assets/images')
  assert.deepEqual(naPasta.filter(n => /\.(png|svg)$/.test(n)), [], 'originais ficam fora do repositório')
  const imagens = [...html.matchAll(/<img[^>]+>/g)].map(m => m[0])
  for (const img of imagens) {
    assert.match(img, / width="\d+" height="\d+"/, img)
    assert.match(img, / alt="/, img)
  }
  const principal = imagens.find(i => /cena__imagem/.test(i))
  assert.doesNotMatch(principal, /loading="lazy"/, 'a foto da primeira tela não é adiada')
  assert.equal(imagens.filter(i => /loading="lazy"/.test(i)).length, 10)
})

test('acessibilidade na marcação: rótulos, abas e movimento reduzido', () => {
  const semNome = [...html.matchAll(/<button[^>]*>\s*<svg[^>]*>.*?<\/svg>\s*<\/button>/gs)].map(m => m[0]).filter(b => !/aria-label="/.test(b))
  assert.deepEqual(semNome, [], 'botão só com ícone precisa de rótulo')
  assert.match(html, /role="tablist" aria-label="Escolha o serviço"/)
  assert.equal((html.match(/role="tab" /g) || []).length, 2)
  assert.match(html, /class="controle" type="button" aria-pressed="false"/)
  assert.match(ler('styles/main.css'), /prefers-reduced-motion: reduce/)
  assert.match(ler('scripts/main.js'), /prefers-reduced-motion: reduce/)
  assert.match(ler('styles/main.css'), /env\(safe-area-inset-bottom\)/)
  assert.doesNotMatch(html, /user-scalable=no|maximum-scale/)
})

test('arquivos: fontes e ícone locais', () => {
  for (const arquivo of ['assets/fonts/manrope.woff2', 'assets/fonts/eb-garamond-italic.woff2', 'assets/icons/favicon.svg', 'README.md', 'GUIA-IMAGENS.md'])
    assert.ok(existsSync(join(raiz, arquivo)), arquivo)
})
