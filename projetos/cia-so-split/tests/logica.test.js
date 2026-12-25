// Regras puras: mensagem, link, validações e geometria.
import test from 'node:test'
import assert from 'node:assert/strict'
import { montarMensagem, linkWhatsApp, numeroValido, contatoAtivo, limparTexto, indiceMaisProximo, passo, contagemDeGraus, curvaDoFio, linhasDeAr, LIMITE_OBSERVACAO } from '../scripts/logica.js'
import { CONFIG } from '../scripts/config.js'

test('mensagem simples, sem nada preenchido', () => {
  assert.equal(montarMensagem(), 'Olá, Jackson! Vi o site da Cia Só Split e gostaria de um orçamento.')
  assert.equal(montarMensagem({ servico: null, cidade: null, observacao: '   ' }), montarMensagem())
})

test('mensagem com serviço, cidade, referência e observação', () => {
  const texto = montarMensagem({ servico: 'instalacao', cidade: 'porto-alegre', referencia: { tipo: 'ambiente', nome: 'Quarto' }, observacao: 'Dois aparelhos' })
  assert.equal(texto, 'Olá, Jackson! Vi o site da Cia Só Split e gostaria de um orçamento de instalação.\n\nCidade: Porto Alegre\nQuero algo parecido com o ambiente: Quarto\nObservação: Dois aparelhos')
  assert.match(montarMensagem({ servico: 'manutencao' }), /orçamento de manutenção\.$/)
  assert.match(montarMensagem({ referencia: { tipo: 'detalhe', nome: 'Drenagem' } }), /\n\nVi de perto o detalhe: Drenagem$/)
  assert.match(montarMensagem({ cidade: 'outra' }), /Cidade: outra cidade/)
})

test('valores desconhecidos são ignorados, sem inventar serviço nem cidade', () => {
  assert.equal(montarMensagem({ servico: 'higienizacao', cidade: 'canoas', referencia: { tipo: 'outro', nome: 'x' } }), montarMensagem())
})

test('o que a pessoa digita é tratado como texto e limitado', () => {
  assert.equal(limparTexto('  oi \n\n tudo\tbem  '), 'oi tudo bem')
  assert.equal(limparTexto('a\u0000b\u0007c'), 'abc')
  assert.equal(limparTexto('x'.repeat(500)).length, LIMITE_OBSERVACAO)
  assert.equal(limparTexto(null), '')
  assert.match(montarMensagem({ observacao: '<script>alert(1)</script>' }), /Observação: <script>alert\(1\)<\/script>$/)
})

test('número de WhatsApp: só E.164 brasileiro com dígitos', () => {
  for (const bom of ['5551999998888', '555133334444']) assert.ok(numeroValido(bom), bom)
  for (const ruim of [null, undefined, 5551999998888, '', '51999998888', '+5551999998888', '55 51 99999-8888', '5551999998', '55519999988889', '5501999998888']) assert.ok(!numeroValido(ruim), String(ruim))
})

test('link wa.me com a mensagem codificada; nulo sem número válido', () => {
  const link = linkWhatsApp('5551999998888', 'Olá, Jackson!\nCidade: Viamão')
  assert.equal(link, 'https://wa.me/5551999998888?text=Ol%C3%A1%2C%20Jackson!%0ACidade%3A%20Viam%C3%A3o')
  assert.equal(linkWhatsApp('51999998888', 'oi'), null)
  assert.equal(linkWhatsApp(null, 'oi'), null)
})

test('a demonstração não abre contato real', () => {
  assert.equal(CONFIG.previa, true)
  assert.equal(CONFIG.whatsapp, null)
  assert.equal(contatoAtivo(CONFIG), false)
  assert.equal(contatoAtivo({ previa: true, whatsapp: '5551999998888' }), false, 'número preenchido não basta enquanto for prévia')
  assert.equal(contatoAtivo({ previa: false, whatsapp: 'abc' }), false)
  assert.equal(contatoAtivo({ previa: false, whatsapp: '5551999998888' }), true)
  assert.equal(contatoAtivo(null), false)
})

test('trilhos: item mais próximo e passos sem dar a volta', () => {
  const inicios = [0, 360, 720, 1080]
  assert.equal(indiceMaisProximo(0, inicios), 0)
  assert.equal(indiceMaisProximo(170, inicios), 0)
  assert.equal(indiceMaisProximo(190, inicios), 1)
  assert.equal(indiceMaisProximo(5000, inicios), 3)
  assert.equal(passo(0, 4, -1), 0)
  assert.equal(passo(0, 4, 1), 1)
  assert.equal(passo(3, 4, 1), 3)
})

test('visor: contagem até a temperatura final', () => {
  assert.deepEqual(contagemDeGraus(27, 23), [27, 26, 25, 24, 23])
  assert.deepEqual(contagemDeGraus(23, 23), [23])
  assert.deepEqual(contagemDeGraus(21, 23), [21, 22, 23])
})

test('fio: curva nasce na borda do ponto e termina no detalhe', () => {
  const baixo = curvaDoFio({ x: 100, y: 50 }, { x: 20, y: 300 }, 'baixo', 16)
  assert.match(baixo, /^M100 66C100 /)
  assert.match(baixo, / 20 300$/)
  const lado = curvaDoFio({ x: 100, y: 50 }, { x: 700, y: 20 }, 'lado', 16)
  assert.match(lado, /^M116 50C/)
  assert.match(lado, / 700 20$/)
  assert.doesNotMatch(baixo + lado, /NaN|undefined/)
})

test('ar: uma linha por saída, todas descendo a partir da abertura do aparelho', () => {
  const saida = { x: 0.6, y: 0.25, w: 0.18, h: 0.012 }
  const linhas = linhasDeAr(saida, 1536, 1024, 5)
  assert.equal(linhas.length, 5)
  for (const d of linhas) {
    const [, x0, y0] = d.match(/^M([\d.]+) ([\d.]+)C/)
    const [xf, yf] = d.split(' ').slice(-2).map(Number)
    assert.ok(x0 >= saida.x * 1536 && x0 <= (saida.x + saida.w) * 1536, 'começa dentro da abertura')
    assert.ok(Math.abs(y0 - (saida.y + saida.h) * 1024) < 0.2)
    assert.ok(yf > Number(y0) + 200, 'desce')
    assert.ok(xf > 0 && xf < 1536)
  }
})
