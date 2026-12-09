// Componentes de apresentação (funções puras que retornam HTML escapado).
import { escaparHtml as esc } from '../dominio/texto.js';
import { formatarPreco, CATEGORIAS } from '../dominio/regras.js';
import { rotaProduto, DESTINOS_COMPARTILHAR, fraseCompartilhar } from '../dominio/compartilhar.js';
import { SITUACAO } from '../dominio/apresentacao-publica.js';
import { TONALIDADES } from '../dominio/catalogo.js';

export { esc };

export function preco(centavos) {
  return `<span class="preco">${esc(formatarPreco(centavos))}</span>`;
}

export function imagemPrincipal(produto) {
  return (produto.fotos ?? []).find((f) => f.principal) ?? produto.fotos?.[0] ?? null;
}

/** Cartão de produto elegível. `acao` opcional: HTML de um botão adicional. */
export function cartaoProduto(produto, { selo = '', acao = '', nivel = 3 } = {}) {
  const foto = imagemPrincipal(produto);
  return `<article class="cartao">
  <a class="cartao__imagem" href="${rotaProduto(produto.id)}" tabindex="-1" aria-hidden="true">
    ${foto ? `<img src="${esc(foto.src)}" alt="" loading="lazy" width="400" height="500">` : ''}
    ${selo ? `<span class="cartao__selo">${esc(selo)}</span>` : ''}
  </a>
  <div class="cartao__meta">
    <h${nivel} class="cartao__titulo"><a class="cartao__nome" href="${rotaProduto(produto.id)}">${esc(produto.nome)}</a></h${nivel}>
  </div>
  <div class="cartao__meta">
    <span class="suave">${esc(CATEGORIAS[produto.categoria]?.singular ?? '')}</span>
    ${preco(produto.precoCentavos)}
  </div>
  ${acao}
</article>`;
}

export function botaoAdicionar(id, naSelecao, nome = '') {
  const contexto = nome ? `<span class="visualmente-oculto">: ${esc(nome)}</span>` : '';
  return naSelecao
    ? `<a class="botao botao--claro botao--pequeno cartao__acao cartao__acao--feita" href="#/selecao"><span class="cartao__acao-icone" aria-hidden="true">✓</span><span class="cartao__acao-texto">Na sua seleção · ver</span>${contexto}</a>`
    : `<button type="button" class="botao botao--claro botao--pequeno cartao__acao" data-acao="adicionar" data-id="${esc(id)}"><span class="cartao__acao-icone" aria-hidden="true">+</span><span class="cartao__acao-texto">Adicionar à seleção</span>${contexto}</button>`;
}

export const TEXTO_SITUACAO = {
  [SITUACAO.VENDIDO]: 'Peça vendida',
  [SITUACAO.INDISPONIVEL]: 'Indisponível no momento',
  [SITUACAO.GENERICA]: 'Esta peça não está disponível',
};

/** Botão de remover da lista: ícone × com área de toque de 44 px e nome da peça para leitores de tela. */
function botaoRemover(id, nome) {
  return `<button type="button" class="botao-remover" data-acao="remover" data-id="${esc(id)}"><span aria-hidden="true">×</span><span class="visualmente-oculto">Remover ${esc(nome)} da seleção</span></button>`;
}

/** Item de conjunto/seleção com tratamento por situação pública. */
export function itemConjunto(item, { removivel = false } = {}) {
  if (item.situacao === SITUACAO.GENERICA) {
    return `<li class="item-conjunto item-conjunto--inativo">
  <div class="item-conjunto__marcador" aria-hidden="true"></div>
  <div class="item-conjunto__info"><h3>Peça não disponível</h3><p class="etiqueta-estado">${esc(TEXTO_SITUACAO[SITUACAO.GENERICA])}</p></div>
  ${removivel ? botaoRemover(item.id, 'peça não disponível') : ''}
</li>`;
  }
  const foto = imagemPrincipal(item);
  const ativo = item.situacao === SITUACAO.DISPONIVEL;
  const meta = [CATEGORIAS[item.categoria]?.singular, TONALIDADES[item.atributos?.tonalidade]].filter(Boolean).join(' · ');
  return `<li class="item-conjunto${ativo ? '' : ' item-conjunto--inativo'}">
  ${foto ? `<img src="${esc(foto.src)}" alt="" width="72" height="90" loading="lazy">` : '<div class="item-conjunto__marcador"></div>'}
  <div class="item-conjunto__info">
    <h3><a href="${rotaProduto(item.id)}">${esc(item.nome)}</a></h3>
    ${meta ? `<p class="item-conjunto__meta">${esc(meta)}</p>` : ''}
    ${ativo ? `<div class="item-conjunto__preco">${preco(item.precoCentavos)}</div>` : `<p class="etiqueta-estado">${esc(TEXTO_SITUACAO[item.situacao])} · fora do total</p>`}
  </div>
  ${removivel ? botaoRemover(item.id, item.nome) : ''}
</li>`;
}

export function vazio({ titulo, texto, acoes }) {
  return `<div class="vazio" role="status">
  <h2>${esc(titulo)}</h2>
  <p class="suave">${esc(texto)}</p>
  <div class="acoes">${acoes}</div>
</div>`;
}

/** Painel de compartilhamento: copiar link, copiar texto de presente e compartilhamento nativo. */
const ICONE_PRESENTE = '<svg class="icone-mini" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="8" width="17" height="4.5" rx="1"/><path d="M5.5 12.5V20h13v-7.5M12 8v12"/><path d="M12 8C10.5 4.5 6.5 4.6 6.8 6.8 7 8 9.5 8 12 8c2.5 0 5 0 5.2-1.2.3-2.2-3.7-2.3-5.2 1.2"/></svg>';

/** Botão que abre a folha "Pedir de presente". `curto` mostra só "Presente" (barra do celular). */
export function botaoPedirPresente(idFolha, { classe = 'botao--claro', curto = false } = {}) {
  const texto = curto
    ? 'Presente<span class="visualmente-oculto">: pedir de presente</span>'
    : 'Pedir de presente';
  return `<button type="button" class="botao ${classe} botao-presente" data-acao="abrir-folha" data-alvo="${esc(idFolha)}" aria-haspopup="dialog">${ICONE_PRESENTE}<span class="botao__texto">${texto}</span></button>`;
}

/** Folha (modal) para mandar a seleção a alguém com uma frase leve e editável, já com o link. */
export function folhaCompartilharLeve({ id, link, titulo = 'Pedir de presente', subtitulo = '', aviso = '', umaPeca = false }) {
  const i = esc(id);
  const destinos = DESTINOS_COMPARTILHAR.map((d, n) => `<label class="chip chip--opcao">
      <input type="radio" name="${i}-destino" value="${esc(d.id)}"${n === 0 ? ' checked' : ''} data-destino-compartilhar>
      <span aria-hidden="true">${d.emoji}</span> ${esc(d.rotulo)}</label>`).join('');
  return `<dialog class="folha" id="${i}" aria-labelledby="${i}-titulo">
  <div class="folha-pega" aria-hidden="true"></div>
  <button type="button" class="folha-fechar" data-acao="fechar-folha" aria-label="Fechar">×</button>
  <div class="folha-corpo painel-leve" data-link="${esc(link)}" data-indice="0"${umaPeca ? ' data-uma-peca' : ''}>
    <div class="painel-leve__cabeca">
      <h2 id="${i}-titulo">${esc(titulo)} <span aria-hidden="true">🎁</span></h2>
      ${subtitulo ? `<p class="suave">${esc(subtitulo)}</p>` : ''}
    </div>
    <fieldset class="painel-leve__destinos">
      <legend>Vai mandar pra quem?</legend>
      <div class="painel-leve__chips">${destinos}</div>
    </fieldset>
    ${aviso}
    <label class="visualmente-oculto" for="${i}-texto">Mensagem (dá para editar)</label>
    <div class="balao">
      <textarea id="${i}-texto" rows="4">${esc(fraseCompartilhar(DESTINOS_COMPARTILHAR[0].id, link, 0, { umaPeca }))}</textarea>
    </div>
    <button type="button" class="botao botao--texto botao--pequeno painel-leve__outra" data-acao="outra-frase">↻ Outra frase</button>
    <div class="acoes painel-leve__acoes">
      <button type="button" class="botao" data-acao="compartilhar-whatsapp" data-alvo="${i}-texto">Mandar no WhatsApp</button>
      <button type="button" class="botao botao--claro" data-acao="compartilhar-nativo" data-alvo="${i}-texto" data-compartilhar-nativo hidden>Outros apps</button>
      <button type="button" class="botao botao--claro" data-acao="copiar" data-alvo="${i}-texto" data-copiado="Texto copiado">Copiar texto</button>
      <button type="button" class="botao botao--claro" data-acao="copiar" data-alvo="${i}-link" data-copiado="Link copiado">Copiar link</button>
    </div>
    <input id="${i}-link" class="visualmente-oculto" type="text" readonly value="${esc(link)}" tabindex="-1" aria-hidden="true">
    <p class="ajuda">Quem abrir o link vê preço e disponibilidade sempre atualizados.</p>
  </div>
</dialog>`;
}
