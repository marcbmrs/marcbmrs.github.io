// Repositório local da demonstração.
// Une o acervo fictício distribuído às alterações feitas na simulação de cadastro,
// que ficam apenas no armazenamento deste navegador. Não há sincronização.
import { PRODUTOS } from './acervo.js';

/** Cada loja guarda as próprias alterações e a própria seleção neste navegador. */
export function chavesDaLoja(lojaId = 'orvalho') {
  return { alteracoes: `meu-showroom-demo:${lojaId}:alteracoes:v1`, selecao: `meu-showroom-demo:${lojaId}:selecao:v1` };
}
export const CHAVE_ALTERACOES = chavesDaLoja().alteracoes;
export const CHAVE_SELECAO = chavesDaLoja().selecao;
export const PREFIXO_LOCAL = 'local-';

function clonar(valor) {
  return JSON.parse(JSON.stringify(valor));
}

function lerJson(armazenamento, chave, padrao) {
  try {
    const bruto = armazenamento?.getItem(chave);
    return bruto ? JSON.parse(bruto) : padrao;
  } catch {
    return padrao;
  }
}

function gravarJson(armazenamento, chave, valor) {
  try {
    armazenamento?.setItem(chave, JSON.stringify(valor));
    return true;
  } catch {
    return false;
  }
}

/**
 * @param armazenamento objeto com getItem/setItem/removeItem (localStorage ou equivalente em testes)
 * @param acervo lista base de produtos (padrão: acervo fictício distribuído)
 */
export function criarRepositorio(armazenamento, acervo = PRODUTOS, { chave = CHAVE_ALTERACOES } = {}) {
  function alteracoes() {
    const dados = lerJson(armazenamento, chave, null);
    return dados && typeof dados === 'object' && dados.produtos ? dados : { produtos: {} };
  }

  function listar() {
    const { produtos: alterados } = alteracoes();
    const base = acervo.map((p) => (alterados[p.id] ? { ...clonar(p), ...alterados[p.id], id: p.id } : clonar(p)));
    const novos = Object.values(alterados).filter((p) => p.id?.startsWith(PREFIXO_LOCAL));
    return [...base, ...novos];
  }

  function obter(id) {
    return listar().find((p) => p.id === id) ?? null;
  }

  function salvar(produto) {
    const dados = alteracoes();
    dados.produtos[produto.id] = clonar(produto);
    return gravarJson(armazenamento, chave, dados);
  }

  function criarIdLocal() {
    const aleatorio = Math.random().toString(36).slice(2, 8);
    return `${PREFIXO_LOCAL}${Date.now().toString(36)}-${aleatorio}`;
  }

  function restaurar() {
    armazenamento?.removeItem(chave);
  }

  function possuiAlteracoes() {
    return Object.keys(alteracoes().produtos).length > 0;
  }

  return { listar, obter, salvar, criarIdLocal, restaurar, possuiAlteracoes };
}

export function ehPecaLocal(id) {
  return typeof id === 'string' && id.startsWith(PREFIXO_LOCAL);
}

/** Seleção do consumidor: guarda apenas identificadores públicos. */
export function criarSelecao(armazenamento, { chave = CHAVE_SELECAO } = {}) {
  function ler() {
    const ids = lerJson(armazenamento, chave, []);
    return Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : [];
  }
  function gravar(ids) {
    gravarJson(armazenamento, chave, ids);
  }
  return {
    ler,
    adicionar(id) {
      const ids = ler();
      if (!ids.includes(id)) gravar([...ids, id]);
    },
    remover(id) {
      gravar(ler().filter((x) => x !== id));
    },
    substituir(ids) {
      gravar([...ids]);
    },
    limpar() {
      gravar([]);
    },
    contem(id) {
      return ler().includes(id);
    },
  };
}
