// Presente virtual no fragmento da URL: #p=<base64url de um vetor JSON compacto>.
// Nada vai para servidor. Tudo é validado na leitura e renderizado como texto.
import { GIFTS } from './state.js';

export const LIMITS = { name: 24, msg: 240, encoded: 1800 };
export const BOX_COLORS = ['#B91C2B', '#167A56', '#1F4FA3', '#FFF4DC', '#6B2FA0', '#0F2C4F'];
export const BOX_NAMES = ['Vermelho natalino', 'Verde esmeralda', 'Azul noite polar', 'Papel creme', 'Ameixa', 'Azul-marinho'];
export const PATTERNS = ['liso', 'listras', 'bolinhas', 'flocos', 'xadrez'];
export const PATTERN_NAMES = ['Liso', 'Listras', 'Bolinhas', 'Flocos de neve', 'Xadrez'];
export const BOW_COLORS = ['#FFD27A', '#F5FAFF', '#B91C2B', '#167A56', '#F29CB7'];
export const BOW_NAMES = ['Dourado', 'Branco neve', 'Vermelho', 'Verde', 'Rosa'];
export const TAGS = ['estrela', 'coracao', 'floco', 'pinheiro'];
export const TAG_NAMES = ['Estrela', 'Coração', 'Floco', 'Pinheiro'];

// Remove caracteres de controle e espaços invisíveis de direção; preserva acentos e emojis.
export function clean(text, max) {
  const s = String(text ?? '')
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return Array.from(s).slice(0, max).join('');
}
const index = (value, list) => Number.isInteger(value) && value >= 0 && value < list.length;

export function validate(g) {
  if (!g || typeof g !== 'object') return null;
  const from = clean(g.from, LIMITS.name).replace(/\n/g, ' ');
  const to = clean(g.to, LIMITS.name).replace(/\n/g, ' ');
  const msg = clean(g.msg, LIMITS.msg);
  if (!from || !to || !msg) return null;
  const gift = Number(g.gift), box = Number(g.box), pattern = Number(g.pattern), bow = Number(g.bow), tag = Number(g.tag);
  if (!index(gift, GIFTS) || !index(box, BOX_COLORS) || !index(pattern, PATTERNS) || !index(bow, BOW_COLORS) || !index(tag, TAGS)) return null;
  return { from, to, msg, gift, box, pattern, bow, tag };
}

const toB64 = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64 = text => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

export function encode(g) {
  const v = validate(g);
  if (!v) return null;
  const json = JSON.stringify([1, v.from, v.to, v.msg, v.gift, v.box, v.pattern, v.bow, v.tag]);
  return toB64(new TextEncoder().encode(json));
}

// Aceita o fragmento com ou sem "#". Devolve null para qualquer coisa fora do formato.
export function decode(hash) {
  try {
    const m = /^#?p=([A-Za-z0-9_-]{8,})$/.exec(String(hash || ''));
    if (!m || m[1].length > LIMITS.encoded) return null;
    const data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(fromB64(m[1])));
    if (!Array.isArray(data) || data.length !== 9 || data[0] !== 1) return null;
    const [, from, to, msg, gift, box, pattern, bow, tag] = data;
    if (![from, to, msg].every(s => typeof s === 'string')) return null;
    if (Array.from(from).length > LIMITS.name || Array.from(to).length > LIMITS.name || Array.from(msg).length > LIMITS.msg) return null;
    if (![gift, box, pattern, bow, tag].every(Number.isInteger)) return null;
    return validate({ from, to, msg, gift, box, pattern, bow, tag });
  } catch {
    return null;
  }
}
