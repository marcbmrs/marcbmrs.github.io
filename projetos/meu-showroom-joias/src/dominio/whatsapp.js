// Encaminhamento ao WhatsApp. Revalida a seleção antes de montar a mensagem.
// A mensagem expressa a intenção de compra e pede confirmação; não afirma reserva, pedido ou venda.
import { resolverConjunto } from './conjunto.js';
import { linkProduto, linkConjunto } from './compartilhar.js';
import { formatarPreco } from './regras.js';
import { SITUACAO } from './apresentacao-publica.js';

/** Aceita apenas dígitos com DDI, entre 10 e 15 dígitos. Retorna null se inválido. */
export function normalizarNumero(numero) {
  if (typeof numero !== 'string') return null;
  const digitos = numero.replace(/\D/g, '');
  return digitos.length >= 10 && digitos.length <= 15 ? digitos : null;
}

export function montarMensagem({ nomeShowroom, itens, totalCentavos, base }) {
  // Um link só: o do conjunto (ou o da peça, se for uma), com fotos, preços e disponibilidade atuais.
  const umaPeca = itens.length === 1;
  const link = umaPeca ? linkProduto(base, itens[0].id) : linkConjunto(base, itens.map((i) => i.id));
  const linhas = [
    `Olá, ${nomeShowroom}! Quero comprar ${umaPeca ? 'esta peça' : 'estas peças'}:`,
    '',
    ...itens.map((i) => `• ${i.nome} — ${formatarPreco(i.precoCentavos)}`),
    '',
    `Total: ${formatarPreco(totalCentavos)}`,
    `${umaPeca ? 'Ver a peça' : 'Ver as peças'}: ${link}`,
    '',
    'Valores conforme exibidos no showroom agora. Aguardo a confirmação de disponibilidade.',
  ];
  return linhas.join('\n');
}

/**
 * @returns {{ podeEnviar, itens, removidos, totalCentavos, mensagem, url, motivo }}
 * removidos: [{ id, nome|null, situacao }] — peças ocultas, arquivadas ou desconhecidas não têm o nome revelado.
 */
export function prepararContato(ids, produtos, { nomeShowroom, base, numero }) {
  const conjunto = resolverConjunto(ids, produtos);
  const removidos = conjunto.itens
    .filter((i) => i.situacao !== SITUACAO.DISPONIVEL)
    .map((i) => ({ id: i.id, situacao: i.situacao, nome: i.situacao === SITUACAO.GENERICA ? null : i.nome }));

  if (!conjunto.podeEnviar) {
    return { podeEnviar: false, itens: [], removidos, totalCentavos: 0, mensagem: '', url: null, motivo: 'sem-pecas' };
  }

  const mensagem = montarMensagem({ nomeShowroom, itens: conjunto.elegiveis, totalCentavos: conjunto.totalCentavos, base });
  const digitos = normalizarNumero(numero);
  return {
    podeEnviar: Boolean(digitos),
    itens: conjunto.elegiveis,
    removidos,
    totalCentavos: conjunto.totalCentavos,
    mensagem,
    url: digitos ? `https://wa.me/${digitos}?text=${encodeURIComponent(mensagem)}` : null,
    motivo: digitos ? null : 'sem-numero',
  };
}

/** Conversa geral com a loja, sem peças. Retorna null se não houver número válido. */
export function linkConversaGeral(numero, nomeShowroom) {
  const digitos = normalizarNumero(numero);
  if (!digitos) return null;
  const mensagem = `Olá, ${nomeShowroom}! Vi o showroom e gostaria de conversar.`;
  return `https://wa.me/${digitos}?text=${encodeURIComponent(mensagem)}`;
}
