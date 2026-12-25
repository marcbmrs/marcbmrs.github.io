// Confere a página estática: prévia sem indexação, metadados, estrutura e arquivos.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..')
const html = readFileSync(join(raiz, 'index.html'), 'utf8')
const meta = nome => (html.match(new RegExp(`<meta (?:name|property)="${nome}" content="([^"]*)"`)) || [])[1]

test('prévia: noindex e identificação', () => {
  assert.match(meta('robots'), /noindex/)
  assert.match(html, /Prévia de conceito/)
  assert.doesNotMatch(html, /rel="canonical"/)
})

test('compartilhamento: Open Graph completo com arte 1200 × 630 existente', () => {
  const base = 'https://marcosdevweb.com.br/projetos/joao-ozonteck/'
  assert.equal(meta('og:url'), base)
  assert.equal(meta('og:type'), 'website')
  assert.ok(meta('og:title') && meta('og:description') && meta('og:image:alt'))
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
  assert.ok(statSync(arquivo).size < 400_000)
})

test('estrutura: cinco telas, cinco abas e um único h1', () => {
  for (const id of ['inicio', 'produtos', 'equipe', 'comecar', 'contato']) {
    assert.match(html, new RegExp(`<section class="tela" id="${id}"`))
    assert.match(html, new RegExp(`data-nav="${id}"`))
  }
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1)
  assert.match(html, /id="pularAbertura"/)
  assert.match(html, /<dialog class="folha"/)
})

test('segurança: sem contato inventado, sem formulário e sem recurso externo', () => {
  assert.doesNotMatch(html, /wa\.me|api\.whatsapp|tel:\+?\d/)
  assert.doesNotMatch(html, /<form|<textarea|<select|type="(password|email|tel|file|hidden)"/i)
  // os únicos campos são os da calculadora: quantidade e três valores em reais. Nada é enviado nem guardado.
  const campos = [...html.matchAll(/<input[^>]*>/g)].map(m => m[0])
  assert.deepEqual(campos.map(c => c.match(/id="([^"]+)"/)[1]), ['simQuantidade', 'simCampoCusto', 'simCampoPreco', 'simCampoDespesas'])
  for (const c of campos) {
    assert.match(c, /type="range"|type="text" inputmode="decimal"/)
    assert.doesNotMatch(c, / name=/, 'campo sem nome: não faz parte de nenhum envio')
  }
  for (const arq of ['scripts/main.js', 'scripts/logica.js'])
    assert.doesNotMatch(readFileSync(join(raiz, arq), 'utf8'), /localStorage|sessionStorage|document\.cookie|fetch\(|XMLHttpRequest|sendBeacon/, arq + ' não guarda nem envia o que é digitado')
  const externos = [...html.matchAll(/(?:src|href)="(https?:\/\/[^"]+)"/g)].map(m => m[1])
  assert.deepEqual(externos, [])
  for (const arq of ['scripts/main.js', 'scripts/cena.js', 'scripts/produtos3d.js', 'styles/main.css'])
    assert.doesNotMatch(readFileSync(join(raiz, arq), 'utf8'), /https?:\/\/(?!wa\.me\/\$)/, arq + ' não deve carregar nada de fora')
})

test('simulação ilustrativa: bloco delimitado, com aviso permanente e chamada para o João', () => {
  const blocos = html.match(/<!-- simulação ilustrativa[^>]*-->[\s\S]*?<!-- \/simulação ilustrativa -->/g) || []
  assert.equal(blocos.length, 1)
  const b = blocos[0]
  assert.match(b, /Quanto você pode ganhar <em>revendendo\?<\/em>/)
  assert.match(b, /Faça uma simulação e descubra como as vendas podem se encaixar na sua rotina\./)
  assert.match(b, /<input type="range" id="simQuantidade" min="0" max="100" step="1" value="10">/)
  for (const rotulo of ['Quantidade vendida', 'Custo dos produtos vendidos', 'Faturamento mensal', 'Lucro bruto no mês', 'Resultado após despesas informadas', 'Personalizar simulação', 'Custo unitário', 'Preço de venda', 'Despesas adicionais no mês'])
    assert.match(b, new RegExp(rotulo))
  // o aviso fica dentro do cartão de resultados e não depende de nenhum botão para aparecer
  const resultado = b.slice(b.indexOf('id="simResultado"'), b.indexOf('data-contato="simulacao"'))
  assert.match(resultado, /id="simAviso"[\s\S]*data-sim="aviso"/)
  assert.doesNotMatch(resultado.slice(resultado.indexOf('id="simAviso"') - 40, resultado.indexOf('id="simAviso"') + 20), /hidden/)
  assert.match(b, /data-contato="simulacao">Quero começar com o João</)
  assert.match(html, /id="vitrine" aria-hidden="true"/)
})

test('responsabilidade comercial: fora da simulação a página não cita valores nem promessas', () => {
  const semSimulacao = html.replace(/<!-- simulação ilustrativa[^>]*-->[\s\S]*?<!-- \/simulação ilustrativa -->/, '')
  for (const p of [/lucro/i, /faturamento/i]) assert.doesNotMatch(semSimulacao, p)
  // nem dentro da simulação há número fixo no HTML: valores e percentuais vêm de scripts/config.js
  const proibidos = [/R\$\s?\d/, /\d+\s?%/, /249|89,90/, /liberdade financeira/i, /renda (extra )?garantida/i, /renda passiva/i, /por ano|(?<![a-z])anual/i]
  for (const p of proibidos) assert.doesNotMatch(html, p)
  assert.match(html, /Quanto preciso <em>para começar\?<\/em>/)
  assert.match(html, /Consultar kits disponíveis com o João/)
  assert.match(html, /Você não precisa <em>começar sozinho\.<\/em>/)
  for (const chamada of ['Quero fazer parte da equipe', 'Simular meus ganhos', 'Quero conhecer os produtos', 'Entender como funciona', 'Falar com o João', 'Consultar os kits'])
    assert.match(html, new RegExp('>' + chamada + '<'), chamada)
  assert.match(html, /Ilustração educativa: não representa ganhos nem tamanho de equipe/)
  assert.match(html, /Cadastro gratuito não significa começar sem custos/)
})

test('arquivos: fontes, ícone e three.js locais; movimento reduzido respeitado', () => {
  for (const arq of ['assets/fonts/eb-garamond.woff2', 'assets/fonts/eb-garamond-italic.woff2', 'assets/fonts/manrope.woff2', 'assets/icons/favicon.svg', 'scripts/vendor/three-0.170.0.module.min.js'])
    assert.ok(existsSync(join(raiz, arq)), arq)
  assert.match(readFileSync(join(raiz, 'styles/main.css'), 'utf8'), /prefers-reduced-motion: reduce/)
  assert.match(readFileSync(join(raiz, 'scripts/main.js'), 'utf8'), /prefers-reduced-motion: reduce/)
})

test('imagens: cada elemento aromático do catálogo tem arquivo WebP leve', async () => {
  const { IMAGENS_AROMA } = await import('../scripts/catalogo.js');
  const { statSync } = await import('node:fs');
  const nomes = Object.values(IMAGENS_AROMA).flat();
  assert.ok(nomes.length >= 7);
  for (const nome of nomes) {
    const arquivo = new URL(`../assets/images/${nome}-384w.webp`, import.meta.url);
    assert.ok(statSync(arquivo).size < 60000, `${nome} acima de 60 KB`);
  }
});

test('imagens: toda foto de produto usada na cena existe e é leve', async () => {
  const fonte = readFileSync(join(raiz, 'scripts/produtos3d.js'), 'utf8')
  const nomes = [...new Set([...fonte.matchAll(/'(prod-[a-z-]+)'/g)].map(m => m[1]))]
  assert.ok(nomes.length >= 17, 'esperava ao menos 17 fotos de produto')
  for (const nome of nomes) assert.ok(statSync(join(raiz, 'assets/images', `${nome}.webp`)).size < 90000, `${nome} acima de 90 KB`)
})

test('imagens: texturas da caixa presentes e leves', () => {
  for (const nome of ['tex-papel', 'tex-papel-tampa', 'tex-papel-tampa-metal', 'tex-papel-frente', 'tex-papel-frente-metal', 'tex-forro'])
    assert.ok(statSync(join(raiz, 'assets/images', `${nome}.webp`)).size < 130000, `${nome} acima de 130 KB`)
})
