// Regras puras, sem DOM nem 3D. Testadas em tests/logica.test.js.
import { FAMILIAS, PERGUNTAS, CATEGORIAS } from './catalogo.js'

export const VISTAS = ['inicio', 'produtos', 'equipe', 'comecar', 'contato']

export function vistaDoHash(hash) {
  const id = String(hash || '').replace(/^#/, '').split('/')[0]
  return VISTAS.includes(id) ? id : 'inicio'
}

export function indiceCircular(i, total) {
  return ((i % total) + total) % total
}

function opcao(perguntaId, opcaoId) {
  const p = PERGUNTAS.find(p => p.id === perguntaId)
  return p ? p.opcoes.find(o => o.id === opcaoId) || null : null
}

// respostas: { estilo, ocasiao, familia }. A família escolhida é sempre a principal;
// estilo e ocasião indicam uma segunda família para conhecer.
export function sugerirFragrancia(respostas) {
  const r = respostas || {}
  const estilo = opcao('estilo', r.estilo)
  const ocasiao = opcao('ocasiao', r.ocasiao)
  const principal = FAMILIAS.find(f => f.id === r.familia)
  if (!estilo || !ocasiao || !principal) return null

  const pontos = {}
  for (const f of FAMILIAS) pontos[f.id] = 0
  for (const fonte of [estilo.afinidade, ocasiao.afinidade])
    for (const [id, n] of Object.entries(fonte || {})) pontos[id] += n

  const alternativa = FAMILIAS.filter(f => f.id !== principal.id)
    .map((f, ordem) => ({ f, ordem }))
    .sort((a, b) => pontos[b.f.id] - pontos[a.f.id] || a.ordem - b.ordem)[0].f

  return {
    principal,
    alternativa,
    estilo,
    ocasiao,
    perfil: `família ${principal.nome}, estilo ${estilo.nome.toLowerCase()}, ${ocasiao.frase}`,
  }
}

export function mensagemEquipe(nome) {
  return `Olá, ${nome}! Conheci sua apresentação e gostaria de entender melhor como funciona a revenda, o investimento inicial e o acompanhamento da equipe.`
}

// extra: { sugestao } do seletor de fragrâncias ou { categoria } da prateleira.
export function mensagemProdutos(nome, extra = {}) {
  let texto = `Olá, ${nome}! Conheci os produtos pelo site e gostaria de saber mais sobre as opções disponíveis.`
  const cat = extra.categoria && CATEGORIAS.find(c => c.id === extra.categoria)
  if (cat && !extra.sugestao) texto += ` Tenho interesse em ${cat.nome.toLowerCase()}.`
  if (extra.sugestao) {
    const s = extra.sugestao
    texto += ` No seletor de fragrâncias, meu perfil foi: ${s.perfil}. Também posso gostar da família ${s.alternativa.nome}.`
  }
  return texto
}

export function numeroValido(numero) {
  return typeof numero === 'string' && /^[1-9]\d{9,14}$/.test(numero)
}

// Sem número válido não há link: a prévia mostra e copia a mensagem.
export function linkWhatsapp(numero, texto) {
  if (!numeroValido(numero)) return null
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`
}

export function linkCadastro(url) {
  if (typeof url !== 'string') return null
  try {
    const u = new URL(url)
    return u.protocol === 'https:' ? u.href : null
  } catch {
    return null
  }
}

export function contatosAtivos(config) {
  const c = (config && config.contatos) || {}
  const previa = !config || config.previa !== false
  return {
    whatsapp: !previa && numeroValido(c.whatsapp),
    cadastro: !previa && linkCadastro(c.linkCadastro) !== null,
  }
}

export function formatarReais(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/\u00a0/g, ' ')
}

// Só mostra valor em reais quando há número e a condição foi confirmada.
export function condicaoParaTela(c) {
  const temValor = typeof c.valor === 'number' && Number.isFinite(c.valor) && c.valor >= 0
  const confirmado = c.confirmado === true
  return {
    id: c.id,
    rotulo: c.rotulo,
    principal: temValor && confirmado ? formatarReais(c.valor) : c.texto,
    detalhe: c.detalhe,
    confirmado,
    selo: confirmado ? 'Confirmado' : 'A confirmar',
  }
}

export function dataPorExtenso(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '')
  if (!m) return null
  return `${m[3]}/${m[2]}/${m[1]}`
}

// ---------- simulação de revenda (calculadora ilustrativa) ----------
// Lê um valor em reais digitado pela pessoa: aceita "30", "30,5", "1.200,00" e "30.5".
// Devolve número com duas casas ou null quando o texto não é um valor válido.
export const VALOR_MAXIMO = 100000
export function lerValor(texto) {
  if (typeof texto === 'number') return Number.isFinite(texto) && texto >= 0 && texto <= VALOR_MAXIMO ? Math.round(texto * 100) / 100 : null
  let t = String(texto == null ? '' : texto).trim().replace(/^R\$\s*/i, '').replace(/\s/g, '')
  if (!/^\d{1,3}(\.\d{3})+(,\d{1,2})?$|^\d+([.,]\d{1,2})?$/.test(t)) return null
  if (t.includes(',') || /\.\d{3}$/.test(t)) t = t.replace(/\./g, '').replace(',', '.')
  const n = Number(t)
  return Number.isFinite(n) && n <= VALOR_MAXIMO ? Math.round(n * 100) / 100 : null
}

export function limitarQuantidade(valor, maximo = 100) {
  const n = Math.round(Number(valor))
  if (!Number.isFinite(n)) return 0
  return Math.max(0, Math.min(maximo, n))
}

// Conta em centavos para não acumular erro de ponto flutuante. Entradas inválidas valem zero.
export function simular({ quantidade, custo, preco, despesas = 0 } = {}, maximo = 100) {
  const centavos = v => { const n = lerValor(v); return n === null ? 0 : Math.round(n * 100) }
  const q = limitarQuantidade(quantidade, maximo)
  const c = centavos(custo), p = centavos(preco), d = centavos(despesas)
  const custoTotal = q * c, faturamento = q * p
  const lucroBruto = faturamento - custoTotal
  const resultado = lucroBruto - d
  return {
    quantidade: q,
    custoUnitario: c / 100,
    precoUnitario: p / 100,
    lucroUnitario: (p - c) / 100,
    custoTotal: custoTotal / 100,
    faturamento: faturamento / 100,
    lucroBruto: lucroBruto / 100,
    despesas: d / 100,
    resultado: resultado / 100,
    prejuizo: resultado < 0,
    // acréscimo sobre o custo e margem bruta sobre a venda, em % (null quando não há base)
    acrescimo: c > 0 ? Math.round(((p - c) / c) * 1000) / 10 : null,
    margem: p > 0 ? Math.round(((p - c) / p) * 1000) / 10 : null,
  }
}

// Vitrine da calculadora: quanto cada frasco está cheio (0 a 1) para a quantidade simulada.
export function niveisDaVitrine(quantidade, maximo = 100, frascos = 10) {
  const porFrasco = maximo / frascos
  return Array.from({ length: frascos }, (_, i) => Math.max(0, Math.min(1, (quantidade - i * porFrasco) / porFrasco)))
}

export function rotuloSimulacao(simulacao) {
  return simulacao && simulacao.ilustrativa === false && simulacao.tabelaConferidaEm ? 'Tabela conferida' : 'Exemplo fictício'
}

export function mensagemSimulacao(nome) {
  return `Olá, ${nome}! Fiz uma simulação de revenda de perfumes no seu site e gostaria de entender como posso começar a fazer parte da sua equipe.`
}
export function mensagemKits(nome) {
  return `Olá, ${nome}! Vi a sua apresentação e gostaria de consultar os kits disponíveis e as condições atuais para começar.`
}
export function mensagemTabela(nome) {
  return `Olá, ${nome}! Vi no seu site como funciona o plano e gostaria de receber a tabela atual de produtos, pontos e regras.`
}
export function mensagemConversa(nome) {
  return `Olá, ${nome}! Conheci sua apresentação e gostaria de conversar sobre como seria o seu acompanhamento para eu começar.`
}

// Percentuais do plano para um nível (1 a 9). Sempre sobre pontos: nunca vira reais aqui.
export function bonusDoNivel(plano, nivel) {
  const n = Math.round(Number(nivel))
  if (!plano || !Number.isFinite(n) || n < 1 || n > plano.recompra.length) return null
  const r = plano.recompra[n - 1]
  return {
    nivel: n,
    primeiraCompra: n <= plano.primeiraCompra.length ? plano.primeiraCompra[n - 1] : null,
    recompra: r.percentual,
    requisito: r.requisito,
    base: plano.base,
  }
}
