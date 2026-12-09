import { esc, cartaoProduto, botaoAdicionar, vazio } from '../componentes.js';
import { buscar, contarPorCategoria, FAIXAS_PRECO, ESTILOS, TONALIDADES, ORDENACOES } from '../../dominio/catalogo.js';
import { CATEGORIAS } from '../../dominio/regras.js';

function opcoes(mapa, selecionado, rotuloTodos) {
  return [`<option value="">${esc(rotuloTodos)}</option>`]
    .concat(Object.entries(mapa).map(([v, r]) => `<option value="${esc(v)}"${v === selecionado ? ' selected' : ''}>${esc(r)}</option>`))
    .join('');
}

export const CAMPOS_FILTRO = ['texto', 'categoria', 'colecao', 'estilo', 'tonalidade', 'faixa', 'ordem'];
const CAMPOS_FOLHA = ['colecao', 'estilo', 'tonalidade', 'faixa', 'ordem'];

/** Rota da lista com os filtros atuais e as mudanças indicadas. */
export function hrefFiltros(f, mudancas = {}) {
  const p = new URLSearchParams();
  for (const c of CAMPOS_FILTRO) {
    const v = Object.hasOwn(mudancas, c) ? mudancas[c] : f[c];
    if (v) p.set(c, v);
  }
  const q = p.toString();
  return `#/pecas${q ? `?${q}` : ''}`;
}

function grupoChips(nome, legenda, mapa, valor, todos) {
  const itens = [['', todos], ...Object.entries(mapa)];
  return `<fieldset class="filtro-grupo">
  <legend>${esc(legenda)}</legend>
  <div class="opcoes">${itens.map(([v, r]) => `<label class="opcao"><input type="radio" name="${nome}" value="${esc(v)}"${(valor || '') === v ? ' checked' : ''}><span>${esc(r)}</span></label>`).join('')}</div>
</fieldset>`;
}

export function render(ctx, rota) {
  const f = Object.fromEntries(CAMPOS_FILTRO.map((c) => [c, rota.parametros.get(c) ?? '']));
  const resultados = buscar(ctx.produtos, f, ctx.colecoes);
  const colecoes = Object.fromEntries(Object.values(ctx.colecoes).map((c) => [c.id, c.nome]));
  const categorias = Object.fromEntries(Object.entries(CATEGORIAS).map(([k, v]) => [k, v.plural]));
  const faixas = Object.fromEntries(FAIXAS_PRECO.map((x) => [x.id, x.rotulo]));
  const algumFiltro = CAMPOS_FILTRO.some((c) => c !== 'ordem' && f[c]);
  const contagem = contarPorCategoria(ctx.produtos);
  const totalElegiveis = Object.values(contagem).reduce((a, b) => a + b, 0);
  const rotulos = { colecao: colecoes, estilo: ESTILOS, tonalidade: TONALIDADES, faixa: faixas, ordem: ORDENACOES };
  const ativosFolha = CAMPOS_FOLHA.filter((c) => f[c] && rotulos[c][f[c]]).map((c) => [c, rotulos[c][f[c]]]);

  const titulo = f.colecao && ctx.colecoes[f.colecao]
    ? `Coleção ${ctx.colecoes[f.colecao].nome}`
    : f.categoria && CATEGORIAS[f.categoria] ? CATEGORIAS[f.categoria].plural : 'Todas as peças';

  const lista = resultados.length
    ? `<p class="resultado-contagem" role="status">${resultados.length} ${resultados.length === 1 ? 'peça encontrada' : 'peças encontradas'}</p>
       <div class="grade">${resultados.map((p) => cartaoProduto(p, { acao: botaoAdicionar(p.id, ctx.selecaoIds.includes(p.id), p.nome), nivel: 2 })).join('')}</div>`
    : vazio({
        titulo: 'Nenhuma peça com esses critérios',
        texto: 'Tente outra palavra ou remova algum filtro. Também dá para começar por uma coleção ou pelo assistente de presentes.',
        acoes: `<a class="botao" href="#/pecas">Limpar filtros</a><a class="botao botao--claro" href="#/presentes">Assistente de presentes</a><a class="botao botao--texto" href="#/">Ver coleções</a>`,
      });

  return {
    titulo,
    html: `<div class="envoltorio">
  <nav class="trilha" aria-label="Você está em"><a href="#/">Início</a> / ${esc(titulo)}</nav>
  <h1 tabindex="-1">${esc(titulo)}</h1>
  ${f.colecao && ctx.colecoes[f.colecao] ? `<p class="suave" style="margin-top:0">${esc(ctx.colecoes[f.colecao].resumo)}</p>` : ''}
  <form class="filtros" data-form="filtros" role="search" aria-label="Pesquisar e filtrar peças">
    <div class="busca">
      <label class="visualmente-oculto" for="f-texto">Pesquisar peças</label>
      <input id="f-texto" name="texto" type="search" placeholder="Pesquise por nome, tipo, estilo ou cor" value="${esc(f.texto)}" autocomplete="off">
      <button class="botao" type="submit">Pesquisar</button>
    </div>
    <div class="filtros__linha so-desktop-grid">
      <div class="campo"><label for="f-categoria">Categoria</label><select id="f-categoria" name="categoria">${opcoes(categorias, f.categoria, 'Todas')}</select></div>
      <div class="campo"><label for="f-colecao">Coleção</label><select id="f-colecao" name="colecao">${opcoes(colecoes, f.colecao, 'Todas')}</select></div>
      <div class="campo"><label for="f-estilo">Estilo</label><select id="f-estilo" name="estilo">${opcoes(ESTILOS, f.estilo, 'Todos')}</select></div>
      <div class="campo"><label for="f-tonalidade">Tonalidade</label><select id="f-tonalidade" name="tonalidade">${opcoes(TONALIDADES, f.tonalidade, 'Todas')}</select></div>
      <div class="campo"><label for="f-faixa">Preço</label><select id="f-faixa" name="faixa">${opcoes(faixas, f.faixa, 'Qualquer valor')}</select></div>
      <div class="campo"><label for="f-ordem">Ordenar</label><select id="f-ordem" name="ordem">${Object.entries(ORDENACOES).map(([v, r]) => `<option value="${v === 'destaque' ? '' : v}"${(f.ordem || '') === (v === 'destaque' ? '' : v) ? ' selected' : ''}>${esc(r)}</option>`).join('')}</select></div>
    </div>
    ${algumFiltro ? '<div class="so-desktop"><a class="botao botao--texto" href="#/pecas">Limpar filtros</a></div>' : ''}
  </form>
  <div class="controles-movel so-movel">
    <nav class="abas-categoria" aria-label="Categorias">
      <a href="${hrefFiltros(f, { categoria: '' })}"${!f.categoria ? ' aria-current="true"' : ''}>Todas <span>${totalElegiveis}</span></a>
      ${Object.entries(CATEGORIAS).map(([k, v]) => `<a href="${hrefFiltros(f, { categoria: k })}"${f.categoria === k ? ' aria-current="true"' : ''}>${esc(v.plural)} <span>${contagem[k]}</span></a>`).join('')}
    </nav>
    <div class="barra-filtros">
      <button type="button" class="botao botao--claro botao--pequeno" data-acao="abrir-folha" data-alvo="folha-filtros" aria-haspopup="dialog">
        <svg class="icone-mini" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"/></svg>
        Filtrar e ordenar${ativosFolha.length ? ` <span class="contador">${ativosFolha.length}</span>` : ''}
      </button>
    </div>
    ${ativosFolha.length ? `<ul class="filtros-ativos" aria-label="Filtros aplicados">${ativosFolha.map(([c, r]) => `<li><a href="${hrefFiltros(f, { [c]: '' })}">${esc(r)}<span aria-hidden="true">×</span><span class="visualmente-oculto"> (remover filtro)</span></a></li>`).join('')}</ul>` : ''}
  </div>
  ${lista}
</div>
<dialog class="folha" id="folha-filtros" aria-labelledby="t-filtros">
  <form data-form="filtros-folha" method="dialog">
    <div class="folha-pega" aria-hidden="true"></div>
    <button type="button" class="folha-fechar" data-acao="fechar-folha" aria-label="Fechar filtros">×</button>
    <div class="folha-corpo">
      <h2 id="t-filtros">Filtrar e ordenar</h2>
      <input type="hidden" name="texto" value="${esc(f.texto)}">
      <input type="hidden" name="categoria" value="${esc(f.categoria)}">
      ${grupoChips('ordem', 'Ordenar', Object.fromEntries(Object.entries(ORDENACOES).filter(([k]) => k !== 'destaque')), f.ordem, 'Destaques')}
      ${grupoChips('colecao', 'Coleção', colecoes, f.colecao, 'Todas')}
      ${grupoChips('estilo', 'Estilo', ESTILOS, f.estilo, 'Todos')}
      ${grupoChips('tonalidade', 'Tonalidade', TONALIDADES, f.tonalidade, 'Todas')}
      ${grupoChips('faixa', 'Preço', faixas, f.faixa, 'Qualquer valor')}
    </div>
    <div class="folha-rodape">
      <button type="button" class="botao botao--claro" data-acao="limpar-folha">Limpar</button>
      <button type="submit" class="botao" data-contagem-folha>Ver ${resultados.length} ${resultados.length === 1 ? 'peça' : 'peças'}</button>
    </div>
  </form>
</dialog>`,
  };
}
