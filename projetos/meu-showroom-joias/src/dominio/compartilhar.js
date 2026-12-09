// Links estáveis: só identificadores públicos no endereço, sem dados pessoais ou internos.
import { normalizarIds, idValido } from './conjunto.js';
import { codigoCurto } from './codigos.js';

const SEPARADOR = '.';

export function rotaProduto(id) {
  return `#/peca/${encodeURIComponent(id)}`;
}

export function rotaConjunto(ids) {
  return `#/conjunto/${normalizarIds(ids).join(SEPARADOR)}`;
}

// Links para compartilhar: curtos, com o código público de cada peça.
// As rotas longas (#/peca/<id>, #/conjunto/<ids>) continuam valendo para links antigos e para a navegação.
export function linkProduto(base, id) {
  return `${base}#/p/${codigoCurto(id)}`;
}

export function linkConjunto(base, ids) {
  return `${base}#/c/${normalizarIds(ids).map(codigoCurto).join(SEPARADOR)}`;
}

export function lerIdsDoConjunto(segmento) {
  let texto = '';
  try {
    texto = decodeURIComponent(segmento ?? '');
  } catch {
    return [];
  }
  return normalizarIds(texto.split(/[.,]/).map((s) => s.trim()).filter(idValido));
}

export function textoPresenteProduto(nomePeca, link) {
  return `Gostaria de ganhar esta peça: ${nomePeca}. ${link}`;
}

export function textoPresenteConjunto(link) {
  return `Gostaria de ganhar estas peças. Veja a seleção: ${link}`;
}

// Compartilhar a seleção num tom leve: a pessoa escolhe para quem vai mandar e
// recebe uma frase descontraída já com o link. Nada aqui promete compra ou reserva.
export const DESTINOS_COMPARTILHAR = [
  {
    id: 'amor',
    rotulo: 'Meu amor',
    emoji: '💛',
    frases: [
      'Amor, não tô pedindo nada… mas se fosse pedir, seria isso aqui 👀',
      'Só deixando aqui uma dica totalmente aleatória 😇💛',
      'Achei umas peças que têm muito a minha cara. Fica a dica 😉',
    ],
    frasesPeca: [
      'Amor, não tô pedindo nada… mas se fosse pedir, seria essa aqui 👀',
      'Só deixando aqui uma dica totalmente aleatória 😇💛',
      'Achei uma peça que tem muito a minha cara. Fica a dica 😉',
    ],
  },
  {
    id: 'mae',
    rotulo: 'Mãe',
    emoji: '🌷',
    frases: [
      'Mãe, olha que lindas essas peças que eu separei 🥰',
      'Mãe, só pra você saber o que eu gosto… caso precise 😇',
      'Mãe, fiz uma listinha de presentes. Sem pressão 🌷',
    ],
    frasesPeca: [
      'Mãe, olha que linda essa peça 🥰',
      'Mãe, só pra você saber o que eu gosto… caso precise 😇',
      'Mãe, achei meu próximo presente. Sem pressão 🌷',
    ],
  },
  {
    id: 'amiga',
    rotulo: 'Amiga',
    emoji: '✨',
    frases: [
      'Amiga, meu aniversário tá chegando… só deixando aqui 😇✨',
      'Amiga, se um dia quiser me dar um mimo, já sabe 👀',
      'Separei umas peças que eu amei. Fica a dica, amiga ✨',
    ],
    frasesPeca: [
      'Amiga, meu aniversário tá chegando… só deixando aqui 😇✨',
      'Amiga, se um dia quiser me dar um mimo, já sabe 👀',
      'Me apaixonei por essa peça. Fica a dica, amiga ✨',
    ],
  },
  {
    id: 'grupo',
    rotulo: 'Grupo',
    emoji: '💬',
    frases: [
      'Gente, se alguém tiver dúvida do que me dar… 👀🎁',
      'Pra quem perguntou o que eu quero de presente 😅✨',
      'Deixando aqui minha listinha de desejos, vai que… 💛',
    ],
    frasesPeca: [
      'Gente, se alguém tiver dúvida do que me dar… 👀🎁',
      'Pra quem perguntou o que eu quero de presente 😅✨',
      'Deixando aqui meu desejo do momento, vai que… 💛',
    ],
  },
];

/** Frase do destino escolhido (o índice dá a volta), com o link no fim. `umaPeca` usa o singular (página da peça). */
export function fraseCompartilhar(destinoId, link, indice = 0, { umaPeca = false } = {}) {
  const destino = DESTINOS_COMPARTILHAR.find((d) => d.id === destinoId) ?? DESTINOS_COMPARTILHAR[0];
  const frases = umaPeca ? destino.frasesPeca : destino.frases;
  const n = frases.length;
  return `${frases[((indice % n) + n) % n]}\n${link}`;
}

/** Link para abrir o WhatsApp escolhendo o contato na hora (sem número fixo). */
export function linkWhatsappCompartilhar(texto) {
  return `https://wa.me/?text=${encodeURIComponent(texto)}`;
}
