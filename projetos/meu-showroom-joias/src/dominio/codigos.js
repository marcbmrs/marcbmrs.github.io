// Códigos curtos e públicos das peças, para links curtos (#/p/<código> e #/c/<código>.<código>).
// Derivados do identificador estável (mesmo id → mesmo código, sempre), então não mudam com
// preço, nome ou disponibilidade e não carregam dado pessoal. Na operação real o banco poderá
// atribuir o código; a regra continua: código público, único no showroom e permanente.

const TAMANHO = 3;
const ESPACO = 36 ** TAMANHO;

/** FNV-1a de 32 bits: simples, determinístico e igual em qualquer navegador. */
function hash(texto) {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i += 1) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

export function codigoCurto(id) {
  return (hash(String(id)) % ESPACO).toString(36).padStart(TAMANHO, '0');
}

/** Converte códigos em ids, preservando a ordem. Código desconhecido fica como está: vira uma
 * posição "peça não disponível" no conjunto, sem revelar nada. */
export function idsDosCodigos(codigos, produtos) {
  const porCodigo = new Map(produtos.map((p) => [codigoCurto(p.id), p.id]));
  return codigos.map((c) => porCodigo.get(c) ?? c);
}
