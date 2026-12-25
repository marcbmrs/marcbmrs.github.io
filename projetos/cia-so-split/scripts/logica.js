// Regras puras da demonstração (sem acesso à página): mensagem, link, validações e geometria.

export const SERVICOS = { instalacao: 'instalação', manutencao: 'manutenção' }
export const CIDADES = { viamao: 'Viamão', 'porto-alegre': 'Porto Alegre', outra: 'outra cidade (combino na conversa)' }
export const LIMITE_OBSERVACAO = 240

/** Trata o que a pessoa digita como texto simples: sem caracteres de controle, sem espaços em excesso, com limite. */
export function limparTexto(texto, limite = LIMITE_OBSERVACAO) {
  return String(texto ?? '')
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*\n\s*/g, ' ')
    .trim()
    .slice(0, limite)
    .trim()
}

/** Número brasileiro em E.164, só dígitos: 55 + DDD + 8 ou 9 dígitos. */
export function numeroValido(numero) {
  return typeof numero === 'string' && /^55[1-9]\d(9\d{8}|[2-5]\d{7})$/.test(numero)
}

/** O contato real só é aberto fora da demonstração e com número válido. */
export function contatoAtivo(config) {
  return Boolean(config) && config.previa === false && numeroValido(config.whatsapp)
}

/**
 * Monta a mensagem para o WhatsApp. Tudo é opcional.
 * referencia: { tipo: 'detalhe' | 'ambiente', nome }
 */
export function montarMensagem({ responsavel = 'Jackson', empresa = 'Cia Só Split', servico, cidade, referencia, observacao } = {}) {
  const pedido = SERVICOS[servico] ? `um orçamento de ${SERVICOS[servico]}` : 'um orçamento'
  const linhas = [`Olá, ${responsavel}! Vi o site da ${empresa} e gostaria de ${pedido}.`]
  const extras = []
  if (CIDADES[cidade]) extras.push(`Cidade: ${CIDADES[cidade]}`)
  const nome = referencia && limparTexto(referencia.nome, 60)
  if (nome && referencia.tipo === 'detalhe') extras.push(`Vi de perto o detalhe: ${nome}`)
  if (nome && referencia.tipo === 'ambiente') extras.push(`Quero algo parecido com o ambiente: ${nome}`)
  const obs = limparTexto(observacao)
  if (obs) extras.push(`Observação: ${obs}`)
  if (extras.length) linhas.push('', ...extras)
  return linhas.join('\n')
}

/** Link wa.me com a mensagem codificada. Devolve null se o número não for válido. */
export function linkWhatsApp(numero, mensagem) {
  if (!numeroValido(numero)) return null
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`
}

/** Índice do item cujo início está mais perto da rolagem atual do trilho. */
export function indiceMaisProximo(rolagem, inicios) {
  let melhor = 0
  inicios.forEach((inicio, i) => {
    if (Math.abs(inicio - rolagem) < Math.abs(inicios[melhor] - rolagem)) melhor = i
  })
  return melhor
}

/** Próximo índice dentro dos limites (sem dar a volta). */
export function passo(atual, total, direcao) {
  return Math.min(total - 1, Math.max(0, atual + direcao))
}

/** Sequência de temperaturas mostrada no visor ao ligar o aparelho. */
export function contagemDeGraus(de = 27, ate = 23) {
  const lista = []
  const sentido = de >= ate ? -1 : 1
  for (let g = de; sentido < 0 ? g >= ate : g <= ate; g += sentido) lista.push(g)
  return lista
}

const r = v => Math.round(v * 10) / 10

/**
 * Curva suave do ponto tocado na imagem até o detalhe ampliado.
 * sentido 'lado' (detalhe ao lado da imagem) ou 'baixo' (detalhe abaixo da imagem).
 * raio: folga para a linha nascer na borda do marcador, não no centro.
 */
export function curvaDoFio(inicio, fim, sentido = 'baixo', raio = 16) {
  if (sentido === 'lado') {
    const x0 = inicio.x + raio, meio = Math.max(40, (fim.x - x0) / 2)
    return `M${r(x0)} ${r(inicio.y)}C${r(x0 + meio)} ${r(inicio.y)} ${r(fim.x - meio)} ${r(fim.y)} ${r(fim.x)} ${r(fim.y)}`
  }
  const y0 = inicio.y + raio, meio = Math.max(24, (fim.y - y0) / 2)
  return `M${r(inicio.x)} ${r(y0)}C${r(inicio.x)} ${r(y0 + meio)} ${r(fim.x)} ${r(fim.y - meio)} ${r(fim.x)} ${r(fim.y)}`
}

/** Linhas de ar que saem da abertura do aparelho. Coordenadas em fração da cena; devolve caminhos no quadro largura × altura. */
export function linhasDeAr(saida, largura = 1536, altura = 1024, quantidade = 5) {
  const caminhos = []
  for (let i = 0; i < quantidade; i++) {
    const t = quantidade === 1 ? 0.5 : i / (quantidade - 1)
    const abre = (t - 0.5) * 2
    const x0 = (saida.x + saida.w * (0.1 + 0.8 * t)) * largura
    const y0 = (saida.y + saida.h) * altura
    const x1 = x0 + abre * 0.1 * largura
    const y1 = y0 + (0.36 - Math.abs(abre) * 0.04) * altura
    caminhos.push(`M${r(x0)} ${r(y0)}C${r(x0 + abre * 0.012 * largura)} ${r(y0 + 0.11 * altura)} ${r(x1 - abre * 0.04 * largura)} ${r(y1 - 0.14 * altura)} ${r(x1)} ${r(y1)}`)
  }
  return caminhos
}
