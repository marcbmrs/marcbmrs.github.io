// node --test tests/logica.test.js tests/pagina.test.js
import test from 'node:test'
import assert from 'node:assert/strict'
import { CONFIG } from '../scripts/config.js'
import {
  CATEGORIAS, FAMILIAS, PERGUNTAS, NOS_REDE, PASSOS_EQUIPE, JORNADA, ITENS_KIT, APOIO, ORIGENS_APOIO,
  CAMINHOS_GANHO, NIVEIS_REDE, REGRAS_PLANO,
} from '../scripts/catalogo.js'
import {
  vistaDoHash, indiceCircular, sugerirFragrancia, mensagemEquipe, mensagemProdutos, numeroValido,
  linkWhatsapp, linkCadastro, contatosAtivos, condicaoParaTela, formatarReais, dataPorExtenso,
  lerValor, limitarQuantidade, simular, niveisDaVitrine, rotuloSimulacao, bonusDoNivel,
  mensagemSimulacao, mensagemKits, mensagemTabela, mensagemConversa,
} from '../scripts/logica.js'

test('navegação: hash desconhecido cai no início', () => {
  assert.equal(vistaDoHash('#equipe'), 'equipe')
  assert.equal(vistaDoHash('#comecar'), 'comecar')
  assert.equal(vistaDoHash(''), 'inicio')
  assert.equal(vistaDoHash('#<script>'), 'inicio')
})

test('prateleira: índice dá a volta nos dois sentidos', () => {
  assert.equal(indiceCircular(-1, 6), 5)
  assert.equal(indiceCircular(6, 6), 0)
  assert.equal(indiceCircular(3, 6), 3)
})

test('catálogo: seis categorias, perfumaria em destaque e na frente', () => {
  assert.deepEqual(CATEGORIAS.map(c => c.nome), ['Perfumaria', 'Cosméticos', 'Cuidados capilares', 'Cuidados pessoais', 'Bem-estar', 'Nutracêuticos'])
  assert.deepEqual(CATEGORIAS.filter(c => c.destaque).map(c => c.id), ['perfumaria'])
  for (const c of CATEGORIAS) assert.match(c.cor, /^#[0-9a-f]{6}$/)
})

test('seletor: as 125 combinações têm resultado, e a família escolhida é a principal', () => {
  const [estilos, ocasioes, familias] = PERGUNTAS.map(p => p.opcoes)
  assert.equal(estilos.length * ocasioes.length * familias.length, 125)
  for (const e of estilos) for (const o of ocasioes) for (const f of familias) {
    const r = sugerirFragrancia({ estilo: e.id, ocasiao: o.id, familia: f.id })
    assert.equal(r.principal.id, f.id)
    assert.notEqual(r.alternativa.id, f.id)
    assert.ok(FAMILIAS.includes(r.alternativa))
    assert.ok(r.principal.elementos.length >= 4)
    assert.match(r.perfil, new RegExp(`^família ${f.nome}, estilo `))
  }
})

test('seletor: estilo e ocasião escolhem a segunda família; resposta incompleta não sugere nada', () => {
  assert.equal(sugerirFragrancia({ estilo: 'marcante', ocasiao: 'festa', familia: 'citrica' }).alternativa.id, 'oriental')
  assert.equal(sugerirFragrancia({ estilo: 'romantico', ocasiao: 'presente', familia: 'amadeirada' }).alternativa.id, 'floral')
  assert.equal(sugerirFragrancia({ estilo: 'marcante', ocasiao: 'festa', familia: 'oriental' }).alternativa.id, 'amadeirada')
  assert.equal(sugerirFragrancia({ estilo: 'marcante' }), null)
  assert.equal(sugerirFragrancia({ estilo: 'x', ocasiao: 'festa', familia: 'floral' }), null)
})

test('mensagens: texto do briefing para equipe e para produtos', () => {
  assert.equal(mensagemEquipe('João'), 'Olá, João! Conheci sua apresentação e gostaria de entender melhor como funciona a revenda, o investimento inicial e o acompanhamento da equipe.')
  assert.equal(mensagemProdutos('João'), 'Olá, João! Conheci os produtos pelo site e gostaria de saber mais sobre as opções disponíveis.')
  assert.match(mensagemProdutos('João', { categoria: 'capilares' }), /Tenho interesse em cuidados capilares\.$/)
})

test('mensagens: o perfil do seletor de fragrâncias entra na mensagem', () => {
  const sugestao = sugerirFragrancia({ estilo: 'elegante', ocasiao: 'trabalho', familia: 'amadeirada' })
  const m = mensagemProdutos('João', { sugestao })
  assert.match(m, /meu perfil foi: família Amadeirada, estilo elegante, para o trabalho\./)
  assert.match(m, /Também posso gostar da família /)
})

test('contato: sem número válido não existe link de WhatsApp', () => {
  for (const n of [null, undefined, '', '51999999999 ', '+5551999999999', '(51) 99999-9999', '0551999999999', 5551999999999])
    assert.equal(linkWhatsapp(n, 'oi'), null)
  assert.equal(numeroValido('5551999999999'), true)
  assert.equal(linkWhatsapp('5551999999999', 'Olá, João!'), 'https://wa.me/5551999999999?text=Ol%C3%A1%2C%20Jo%C3%A3o!')
})

test('contato: link de cadastro só aceita https', () => {
  assert.equal(linkCadastro(null), null)
  assert.equal(linkCadastro('javascript:alert(1)'), null)
  assert.equal(linkCadastro('http://exemplo.com/x'), null)
  assert.equal(linkCadastro('https://exemplo.com/cadastro?id=1'), 'https://exemplo.com/cadastro?id=1')
})

test('prévia: contatos externos ficam desativados mesmo com dados preenchidos', () => {
  const cheio = { previa: true, contatos: { whatsapp: '5551999999999', linkCadastro: 'https://exemplo.com/' } }
  assert.deepEqual(contatosAtivos(cheio), { whatsapp: false, cadastro: false })
  assert.deepEqual(contatosAtivos({ ...cheio, previa: false }), { whatsapp: true, cadastro: true })
  assert.deepEqual(contatosAtivos({ previa: false, contatos: {} }), { whatsapp: false, cadastro: false })
})

test('configuração atual: nada inventado (sem número, sem link, sem foto)', () => {
  assert.equal(CONFIG.previa, true)
  assert.equal(CONFIG.contatos.whatsapp, null)
  assert.equal(CONFIG.contatos.linkCadastro, null)
  assert.equal(CONFIG.representante.foto, null)
  assert.deepEqual(contatosAtivos(CONFIG), { whatsapp: false, cadastro: false })
})

test('condições: valor só aparece em reais quando existe e foi confirmado', () => {
  const base = { id: 'x', rotulo: 'Primeira compra', texto: 'Valor mínimo a confirmar', detalhe: 'd' }
  assert.equal(condicaoParaTela({ ...base, valor: null, confirmado: false }).principal, 'Valor mínimo a confirmar')
  assert.equal(condicaoParaTela({ ...base, valor: 249.9, confirmado: false }).principal, 'Valor mínimo a confirmar')
  assert.equal(condicaoParaTela({ ...base, valor: 249.9, confirmado: false }).selo, 'A confirmar')
  const ok = condicaoParaTela({ ...base, valor: 249.9, confirmado: true })
  assert.equal(ok.principal, 'R$ 249,90')
  assert.equal(ok.selo, 'Confirmado')
  assert.equal(formatarReais(89.9), 'R$ 89,90')
  assert.equal(dataPorExtenso('2027-01-10'), '10/01/2027')
  assert.equal(dataPorExtenso(null), null)
})

test('condições atuais: nenhum valor antigo é exibido como vigente', () => {
  assert.equal(CONFIG.condicoes.length, 4)
  for (const c of CONFIG.condicoes) {
    assert.equal(c.confirmado, false)
    assert.equal(c.valor, null)
    assert.doesNotMatch(condicaoParaTela(c).principal, /R\$/)
  }
  assert.equal(CONFIG.condicoesConferidasEm, null)
})

test('rede e jornada: estrutura do briefing', () => {
  assert.deepEqual(NOS_REDE.map(n => n.id), ['voce', 'joao', 'interessados', 'clientes', 'revendedores', 'equipe'])
  assert.deepEqual(PASSOS_EQUIPE.map(p => p.titulo), [
    'Você começa revendendo.',
    'Conhece e apresenta os produtos.',
    'Ajuda outros revendedores a começar.',
    'Sua equipe realiza vendas e compras.',
    'Você pode receber bonificações conforme o plano.',
  ])
  let antes = 0
  for (const p of PASSOS_EQUIPE) {
    assert.ok(NOS_REDE.some(n => n.id === p.no))
    assert.ok(p.revela >= antes && p.revela <= NOS_REDE.length - 1, 'a rede só cresce até os pontos fixos da ilustração')
    antes = p.revela
  }
  assert.deepEqual(JORNADA.map(j => j.titulo), [
    'Conheça os produtos',
    'Converse com o João',
    'Entenda as condições e escolha seu kit',
    'Faça seu cadastro com orientação',
    'Receba o suporte da equipe',
    'Comece a revender e desenvolver seu negócio',
  ])
  for (const i of ITENS_KIT) assert.ok(CATEGORIAS.some(c => c.id === i.categoria))
})

test('benefícios: dez itens, separando o que é do João e o que é da empresa', () => {
  assert.deepEqual(ORIGENS_APOIO.map(o => o.id), ['joao', 'empresa'])
  assert.deepEqual(APOIO.filter(a => a.origem === 'joao').map(a => a.titulo), [
    'Acompanhamento pessoal', 'Orientação para o cadastro', 'Apoio para conhecer os produtos', 'Suporte para começar a revender', 'Grupo da equipe',
  ])
  assert.deepEqual(APOIO.filter(a => a.origem === 'empresa').map(a => a.titulo), [
    'Treinamentos da Ozon Academy', 'Escritório virtual', 'Link personalizado de cadastro', 'Sua própria equipe', 'Plano de carreira e incentivos',
  ])
  assert.equal(new Set(APOIO.map(a => a.id)).size, 10)
  for (const a of APOIO) assert.match(a.icone, /^M[\d .a-zA-Z-]+$/)
})

// ---------- calculadora ----------
const exemplo = q => simular({ quantidade: q, custo: CONFIG.simulacao.custoUnitario, preco: CONFIG.simulacao.precoRevenda, despesas: CONFIG.simulacao.despesas })

test('simulação: exemplo fictício em 0, 10, 30, 50 e 100 unidades', () => {
  const esperado = { 0: [0, 0, 0], 10: [300, 600, 300], 30: [900, 1800, 900], 50: [1500, 3000, 1500], 100: [3000, 6000, 3000] }
  for (const [q, [custo, faturamento, lucro]] of Object.entries(esperado)) {
    const r = exemplo(Number(q))
    assert.equal(r.quantidade, Number(q))
    assert.equal(r.custoTotal, custo)
    assert.equal(r.faturamento, faturamento)
    assert.equal(r.lucroBruto, lucro)
    assert.equal(r.resultado, lucro)
    assert.equal(r.prejuizo, false)
  }
  const r = exemplo(30)
  assert.equal(r.lucroUnitario, 30)
  assert.equal(r.acrescimo, 100, 'dobrar o custo é 100% de acréscimo sobre o custo')
  assert.equal(r.margem, 50, 'e 50% de margem bruta sobre a venda')
})

test('simulação: valores personalizados e despesas adicionais, sem erro de centavos', () => {
  const r = simular({ quantidade: 30, custo: '42,50', preco: '79,90', despesas: 122 })
  assert.deepEqual([r.custoTotal, r.faturamento, r.lucroBruto, r.resultado], [1275, 2397, 1122, 1000])
  const c = simular({ quantidade: 3, custo: 0.1, preco: 0.3, despesas: 0.2 })
  assert.deepEqual([c.custoTotal, c.faturamento, c.lucroBruto, c.resultado], [0.3, 0.9, 0.6, 0.4])
  // exemplo da pesquisa: 10 unidades a R$ 60, custo R$ 30, despesas R$ 50
  const p = simular({ quantidade: 10, custo: 30, preco: 60, despesas: 50 })
  assert.deepEqual([p.faturamento, p.lucroBruto, p.resultado], [600, 300, 250])
})

test('simulação: cenários de prejuízo aparecem como prejuízo', () => {
  const despesas = simular({ quantidade: 30, custo: 30, preco: 60, despesas: 1000 })
  assert.equal(despesas.lucroBruto, 900)
  assert.equal(despesas.resultado, -100)
  assert.equal(despesas.prejuizo, true)
  const abaixoDoCusto = simular({ quantidade: 30, custo: 30, preco: 25 })
  assert.equal(abaixoDoCusto.lucroBruto, -150)
  assert.equal(abaixoDoCusto.lucroUnitario, -5)
  assert.equal(abaixoDoCusto.prejuizo, true)
  const parado = simular({ quantidade: 0, custo: 30, preco: 60, despesas: 80 })
  assert.equal(parado.resultado, -80)
  assert.equal(parado.prejuizo, true)
  assert.equal(formatarReais(despesas.resultado), '-R$ 100,00')
})

test('simulação: moeda no formato brasileiro', () => {
  assert.equal(formatarReais(0), 'R$ 0,00')
  assert.equal(formatarReais(900), 'R$ 900,00')
  assert.equal(formatarReais(1800), 'R$ 1.800,00')
  assert.equal(formatarReais(1234567.8), 'R$ 1.234.567,80')
  assert.equal(formatarReais(0.5), 'R$ 0,50')
})

test('simulação: entradas inválidas são barradas', () => {
  assert.equal(lerValor('30'), 30)
  assert.equal(lerValor('30,5'), 30.5)
  assert.equal(lerValor('30.50'), 30.5)
  assert.equal(lerValor('1.200,00'), 1200)
  for (const valor of ['1200', '1.200', '1.200,00']) {
    assert.equal(lerValor(valor), 1200)
    assert.equal(simular({ quantidade: 30, custo: 30, preco: 60, despesas: valor }).resultado, -300)
  }
  assert.equal(lerValor('100.001'), null)
  assert.equal(lerValor(' R$ 45,90 '), 45.9)
  assert.equal(lerValor(0), 0)
  for (const ruim of ['', 'abc', '-5', '1e9', '12,345', '1,2,3', '30 reais', '<b>', null, undefined, NaN, Infinity, -1, 100001, '999999999'])
    assert.equal(lerValor(ruim), null, String(ruim))
  // valores inválidos valem zero na conta, nunca NaN
  const r = simular({ quantidade: 'muitos', custo: 'abc', preco: -3, despesas: null })
  assert.deepEqual([r.quantidade, r.custoTotal, r.faturamento, r.lucroBruto, r.resultado], [0, 0, 0, 0, 0])
  assert.equal(r.acrescimo, null)
  assert.equal(r.margem, null)
  assert.equal(limitarQuantidade(250), 100)
  assert.equal(limitarQuantidade(-4), 0)
  assert.equal(limitarQuantidade('12.6'), 13)
  assert.equal(limitarQuantidade(NaN), 0)
  assert.equal(simular({ quantidade: 5000, custo: 30, preco: 60 }).quantidade, 100)
})

test('simulação: vitrine enche um frasco a cada dez perfumes', () => {
  assert.deepEqual(niveisDaVitrine(0), Array(10).fill(0))
  assert.deepEqual(niveisDaVitrine(100), Array(10).fill(1))
  assert.deepEqual(niveisDaVitrine(35), [1, 1, 1, 0.5, 0, 0, 0, 0, 0, 0])
})

test('simulação: valores fictícios ficam separados dos dados oficiais', () => {
  const s = CONFIG.simulacao
  assert.equal(s.ilustrativa, true)
  assert.equal(s.tabelaConferidaEm, null)
  assert.deepEqual([s.custoUnitario, s.precoRevenda, s.quantidadeInicial, s.quantidadeMaxima], [30, 60, 10, 100])
  assert.deepEqual(s.atalhos, [10, 30, 50, 100])
  assert.equal(s.aviso, 'Simulação ilustrativa com valores fictícios. Os resultados dependem das vendas realizadas, dos custos e das condições comerciais vigentes. Não há garantia de ganhos.')
  assert.match(s.notaValores, /não representam a tabela oficial da Ozonteck/)
  assert.equal(rotuloSimulacao(s), 'Exemplo fictício')
  assert.equal(rotuloSimulacao({ ilustrativa: false, tabelaConferidaEm: null }), 'Exemplo fictício', 'sem data de conferência continua fictício')
  assert.equal(rotuloSimulacao({ ilustrativa: false, tabelaConferidaEm: '2027-01-10' }), 'Tabela conferida')
  // nenhum dado comercial confirmado empresta valor da simulação
  assert.deepEqual(CONFIG.kits, [])
  assert.deepEqual(CONFIG.pontuacao, [])
  for (const c of CONFIG.condicoes) assert.equal(c.valor, null)
})

test('simulação: mensagens prontas', () => {
  assert.equal(mensagemSimulacao('João'), 'Olá, João! Fiz uma simulação de revenda de perfumes no seu site e gostaria de entender como posso começar a fazer parte da sua equipe.')
  for (const m of [mensagemSimulacao('João'), mensagemKits('João'), mensagemTabela('João'), mensagemConversa('João')]) {
    assert.match(m, /^Olá, João! /)
    assert.doesNotMatch(m, /R\$|\d|%/, 'mensagem não leva valores')
  }
})

// ---------- plano ----------
test('plano: percentuais do manual, por nível e sobre pontos', () => {
  const p = CONFIG.plano
  assert.equal(p.base, 'pontos')
  assert.equal(p.confirmadoPeloJoao, false)
  assert.deepEqual(p.primeiraCompra, [20, 5, 5, 5, 5])
  assert.deepEqual(p.recompra.map(r => r.percentual), [12, 8, 8, 4, 4, 4, 6, 6, 8])
  assert.deepEqual(p.recompra.map(r => r.requisito), [null, null, null, null, null, null, 'Ozon Silver', 'Ozon Gold', 'Ozon Platinum'])
  assert.deepEqual(bonusDoNivel(p, 1), { nivel: 1, primeiraCompra: 20, recompra: 12, requisito: null, base: 'pontos' })
  assert.deepEqual(bonusDoNivel(p, 5), { nivel: 5, primeiraCompra: 5, recompra: 4, requisito: null, base: 'pontos' })
  assert.equal(bonusDoNivel(p, 6).primeiraCompra, null, 'primeira compra só vai até o 5º nível')
  assert.equal(bonusDoNivel(p, 9).requisito, 'Ozon Platinum')
  for (const fora of [0, 10, -1, 'x', null]) assert.equal(bonusDoNivel(p, fora), null)
  // não existe fator de conversão de pontos em reais em lugar nenhum da configuração
  assert.doesNotMatch(JSON.stringify(p), /reais|R\$|valorDoPonto|conversao/i)
})

test('plano: textos explicam as condições e não transformam percentual em dinheiro', () => {
  assert.deepEqual(CAMINHOS_GANHO.map(c => c.id), ['venda', 'primeira', 'recompra'])
  assert.deepEqual(CAMINHOS_GANHO.map(c => c.alcance), [undefined, 5, 9])
  assert.equal(NIVEIS_REDE.length, CONFIG.plano.recompra.length)
  const regras = REGRAS_PLANO.join(' ')
  assert.match(regras, /incidem sobre os pontos dos produtos, não sobre o preço do kit/)
  assert.match(regras, /Cadastrar pessoas não gera ganho/)
  assert.match(regras, /ativação em dia/)
  assert.match(regras, /não se somam/)
  assert.match(regras, /não converte pontos em reais/)
  assert.match(regras, /plano vigente/)
  assert.match(CAMINHOS_GANHO[0].detalhe, /100% de acréscimo sobre o custo e 50% de margem bruta sobre a venda/)
  const textos = JSON.stringify({ CAMINHOS_GANHO, NIVEIS_REDE, REGRAS_PLANO })
  assert.doesNotMatch(textos, /R\$\s?\d/)
  // percentual só aparece na explicação do dobro (venda direta); os do plano vêm de CONFIG.plano
  assert.deepEqual(textos.match(/\d+\s?%/g), ['100%', '50%'])
})

test('responsabilidade comercial: textos sem promessa de renda, valores ou alegação de saúde', () => {
  // a simulação (exemplo fictício) e o plano (percentuais do manual) são os únicos blocos com números; têm testes próprios acima
  const { simulacao, plano, ...restoDaConfig } = CONFIG
  const comuns = JSON.stringify({ restoDaConfig, CATEGORIAS, FAMILIAS, PERGUNTAS, NOS_REDE, PASSOS_EQUIPE, JORNADA, APOIO, ITENS_KIT })
    + mensagemEquipe('João') + mensagemProdutos('João')
  const todos = comuns + JSON.stringify({ simulacao, plano, CAMINHOS_GANHO, NIVEIS_REDE, REGRAS_PLANO })
    + mensagemSimulacao('João') + mensagemKits('João') + mensagemTabela('João') + mensagemConversa('João')
  const proibidosSempre = [
    /liberdade financeira/i, /renda (extra )?garantida/i, /ganh(e|ar) (dinheiro|at[eé])/i, /milion[aá]ri/i, /enrique/i, /renda passiva/i, /sal[aá]rio/i,
    /249|89,90|89\.9/, /(?<![a-zà-ú])(cura|curar|tratar|tratamento|previne|preven[cç][aã]o|doen[cç]as?|patologias?|dor|dores)(?![a-zà-ú])/i,
    /[uú]ltimas vagas|s[oó] hoje|vagas limitadas/i, /por ano|(?<![a-z])anual|em \d+ meses/i, /ganhos? t[ií]pic/i, /sem limite|ilimitad/i,
  ]
  for (const p of proibidosSempre) assert.doesNotMatch(todos, p)
  const proibidosForaDosBlocos = [/lucro/i, /\d+\s?%/, /R\$\s?\d/, /comiss[aã]o|b[oô]nus/i]
  for (const p of proibidosForaDosBlocos) assert.doesNotMatch(comuns, p)
  assert.match(CONFIG.avisos.resultados, /dependem de vendas, atividade, condições do plano e trabalho individual/)
  assert.match(CONFIG.simulacao.aviso, /Não há garantia de ganhos\.$/)
})
