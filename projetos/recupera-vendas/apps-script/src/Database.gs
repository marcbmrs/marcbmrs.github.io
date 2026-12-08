/* Recupera Vendas — leitura e gravação nas abas da planilha.
   A planilha é o banco de dados: cada empresário tem a própria cópia, na própria conta Google. */

const ABAS = {
  orcamentos: 'Orçamentos',
  contatos: 'Histórico de contatos',
  config: 'Configurações',
  modelos: 'Modelos de mensagens'
};

const COLUNAS = {
  orcamentos: ['id', 'cliente', 'telefone', 'descricao', 'valor', 'data_cadastro', 'status',
    'proximo_contato', 'ultimo_contato', 'total_tentativas', 'data_fechamento'],
  contatos: ['id', 'orcamento_id', 'data_contato', 'tentativa', 'observacao', 'resultado'],
  config: ['chave', 'valor', 'descricao'],
  modelos: ['tentativa', 'nome', 'mensagem']
};

// Tipos por aba: "valor" é número em Orçamentos, mas texto livre em Configurações.
const COLUNAS_DATA = {
  orcamentos: ['data_cadastro', 'proximo_contato', 'ultimo_contato', 'data_fechamento'],
  contatos: ['data_contato']
};
const COLUNAS_NUMERO = {
  orcamentos: ['valor', 'total_tentativas'],
  contatos: ['tentativa'],
  modelos: ['tentativa']
};

function planilha_() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function aba_(chave) {
  const aba = planilha_().getSheetByName(ABAS[chave]);
  if (!aba) throw new Error('A aba "' + ABAS[chave] + '" não existe. Use o menu Recupera Vendas > Instalar ou reparar.');
  return aba;
}

function linhaParaObjeto_(chave, linha) {
  const cols = COLUNAS[chave];
  const datas = COLUNAS_DATA[chave] || [];
  const numeros = COLUNAS_NUMERO[chave] || [];
  const o = {};
  cols.forEach(function (c, i) {
    const v = linha[i];
    if (datas.indexOf(c) >= 0) o[c] = paraIso_(v);
    else if (numeros.indexOf(c) >= 0) o[c] = Number(v) || 0;
    else o[c] = String(v == null ? '' : v).trim();
  });
  return o;
}

function objetoParaLinha_(cols, o) {
  return cols.map(function (c) { return o[c] == null ? '' : o[c]; });
}

/** Lê todas as linhas preenchidas de uma aba como objetos. */
function lerLinhas_(chave) {
  const aba = aba_(chave);
  const cols = COLUNAS[chave];
  const total = aba.getLastRow() - 1;
  if (total < 1) return [];
  return aba.getRange(2, 1, total, cols.length).getValues()
    .filter(function (l) { return String(l[0]).trim() !== ''; })
    .map(function (l) { return linhaParaObjeto_(chave, l); });
}

function lerOrcamentos_() { return lerLinhas_('orcamentos'); }
function lerContatos_() { return lerLinhas_('contatos'); }

/** Número da linha (1 = cabeçalho) que tem este id na coluna A, ou 0. */
function linhaDoId_(aba, id) {
  const total = aba.getLastRow() - 1;
  if (total < 1) return 0;
  const ids = aba.getRange(2, 1, total, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 2;
  return 0;
}

/** Atualiza a linha do id ou acrescenta no fim. */
function gravarObjeto_(chave, o) {
  const aba = aba_(chave);
  const cols = COLUNAS[chave];
  const linha = linhaDoId_(aba, o[cols[0]]) || aba.getLastRow() + 1;
  aba.getRange(linha, 1, 1, cols.length).setValues([objetoParaLinha_(cols, o)]);
}

function gravarOrcamento_(o) { gravarObjeto_('orcamentos', o); }
function gravarContato_(c) { gravarObjeto_('contatos', c); }

/** Apaga, de baixo para cima, as linhas cujo valor da coluna `indice` (0 = A) é `valor`. */
function apagarLinhas_(chave, indice, valor) {
  const aba = aba_(chave);
  const total = aba.getLastRow() - 1;
  if (total < 1) return 0;
  const valores = aba.getRange(2, indice + 1, total, 1).getValues();
  let apagadas = 0;
  for (let i = valores.length - 1; i >= 0; i--) {
    if (String(valores[i][0]) === String(valor)) { aba.deleteRow(i + 2); apagadas++; }
  }
  return apagadas;
}

/* ---------- Configurações (chave | valor | descrição) ---------- */

function lerMapaConfig_() {
  const mapa = {};
  lerLinhas_('config').forEach(function (l) { mapa[l.chave] = l.valor; });
  return mapa;
}

function simNao_(v) {
  if (v === true || v === false) return v;
  return ['sim', 'true', 'verdadeiro', '1', 'ativo'].indexOf(String(v).trim().toLowerCase()) >= 0;
}

function lerConfig_() {
  const m = lerMapaConfig_();
  const p = Cadencia.CONFIG_PADRAO;
  const prazo = function (k, i) { const n = Math.round(Number(m[k])); return n >= 1 ? n : p.prazos[i]; };
  return {
    nome_empresa: m.nome_empresa || p.nome_empresa,
    email_notificacao: m.email_notificacao || '',
    prazos: [prazo('prazo_1', 0), prazo('prazo_2', 1), prazo('prazo_3', 2)],
    notificacoes_ativas: m.notificacoes_ativas === undefined ? p.notificacoes_ativas : simNao_(m.notificacoes_ativas),
    max_tentativas: Math.round(Number(m.max_tentativas)) >= 1 ? Math.round(Number(m.max_tentativas)) : p.max_tentativas
  };
}

const DESCRICAO_CONFIG = {
  nome_empresa: 'Nome que aparece nas mensagens ({empresa}).',
  email_notificacao: 'E-mail que recebe o resumo diário.',
  prazo_1: 'Dias entre o envio do orçamento e o 1º acompanhamento.',
  prazo_2: 'Dias entre o 1º e o 2º acompanhamento.',
  prazo_3: 'Dias entre o 2º e o último acompanhamento.',
  notificacoes_ativas: 'sim ou não: envia o resumo diário por e-mail.',
  max_tentativas: 'Acompanhamentos antes de pedir revisão. Nunca marca como perdido sozinho.',
  id_instalacao: 'Uso interno: identifica esta cópia. Não altere.'
};

function configParaMapa_(cfg) {
  return {
    nome_empresa: cfg.nome_empresa,
    email_notificacao: cfg.email_notificacao,
    prazo_1: cfg.prazos[0],
    prazo_2: cfg.prazos[1],
    prazo_3: cfg.prazos[2],
    notificacoes_ativas: cfg.notificacoes_ativas ? 'sim' : 'não',
    max_tentativas: cfg.max_tentativas
  };
}

/** Grava as chaves informadas; mantém as demais linhas como estão. */
function gravarConfig_(cfg) {
  const mapa = configParaMapa_(cfg);
  Object.keys(mapa).forEach(function (k) {
    gravarObjeto_('config', { chave: k, valor: mapa[k], descricao: DESCRICAO_CONFIG[k] || '' });
  });
}

/* ---------- Modelos de mensagens ---------- */

const NOMES_MODELOS = ['1º acompanhamento', '2º acompanhamento', 'Último acompanhamento'];

function lerModelos_() {
  const linhas = lerLinhas_('modelos');
  return Cadencia.MODELOS_PADRAO.map(function (padrao, i) {
    const l = linhas.filter(function (x) { return Number(x.tentativa) === i + 1; })[0];
    return l && l.mensagem ? l.mensagem : padrao;
  });
}

function gravarModelos_(modelos) {
  modelos.forEach(function (m, i) {
    gravarObjeto_('modelos', { tentativa: i + 1, nome: NOMES_MODELOS[i], mensagem: m });
  });
}
