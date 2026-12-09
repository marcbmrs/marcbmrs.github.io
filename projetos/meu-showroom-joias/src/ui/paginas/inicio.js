import { DESTINATARIOS } from '../../dominio/presentes.js';
import { icone } from '../icones.js';
import { esc, cartaoProduto, imagemPrincipal, preco } from '../componentes.js';
import { produtosElegiveis, contarPorCategoria } from '../../dominio/catalogo.js';
import { resolverConjunto } from '../../dominio/conjunto.js';
import { rotaConjunto, rotaProduto } from '../../dominio/compartilhar.js';
import { CATEGORIAS } from '../../dominio/regras.js';

export function render(ctx) {
  const elegiveis = produtosElegiveis(ctx.produtos);
  const porId = new Map(elegiveis.map((p) => [p.id, p]));
  const mosaico = ['orv-colar-gota-orvalho', 'orv-argola-media-rose', 'orv-anel-buque']
    .map((id) => porId.get(id))
    .filter(Boolean);
  while (mosaico.length < 3 && elegiveis[mosaico.length]) mosaico.push(elegiveis.find((p) => !mosaico.includes(p)));

  const contagem = contarPorCategoria(ctx.produtos);
  const categorias = Object.entries(CATEGORIAS).map(([id, c]) => {
    const exemplo = elegiveis.find((p) => p.categoria === id);
    const foto = exemplo ? imagemPrincipal(exemplo) : null;
    return `<a class="categoria" href="#/pecas?categoria=${id}">
  ${foto ? `<img src="${esc(foto.src)}" alt="" loading="lazy" width="300" height="300">` : ''}
  <span>${esc(c.plural)}<small>${contagem[id]} ${contagem[id] === 1 ? 'peça' : 'peças'}</small></span>
</a>`;
  }).join('');

  const colecoes = Object.values(ctx.colecoes).map((c) => {
    const exemplo = elegiveis.find((p) => (p.colecoes ?? []).includes(c.id));
    // A capa da coleção usa a foto da peça em uso, mais editorial que a de estúdio.
    const foto = exemplo ? exemplo.fotos.find((f) => f.uso) ?? imagemPrincipal(exemplo) : null;
    return `<a class="colecao" href="#/pecas?colecao=${esc(c.id)}">
  ${foto ? `<img src="${esc(foto.src)}" alt="" loading="lazy" width="400" height="500">` : ''}
  <div class="colecao__texto"><h3>${esc(c.nome)}</h3><p>${esc(c.resumo)}</p></div>
</a>`;
  }).join('');

  const conjuntos = ctx.conjuntosSugeridos.map((c) => {
    const resolvido = resolverConjunto(c.ids, ctx.produtos);
    if (!resolvido.podeEnviar) return '';
    const imagens = resolvido.elegiveis.slice(0, 3).map((i) => `<img src="${esc(imagemPrincipal(i)?.src)}" alt="" loading="lazy" width="120" height="120">`).join('');
    return `<article class="conjunto-cartao">
  <div class="conjunto-cartao__imagens">${imagens}</div>
  <h3>${esc(c.nome)}</h3>
  <p class="suave" style="margin:0">${esc(c.resumo)}</p>
  <p style="margin:0">${resolvido.elegiveis.length} de ${resolvido.itens.length} peças disponíveis · ${preco(resolvido.totalCentavos)}</p>
  <a class="botao botao--claro botao--pequeno" href="${rotaConjunto(c.ids)}">Ver conjunto</a>
</article>`;
  }).join('');

  const novidades = elegiveis.slice(0, 4).map((p) => cartaoProduto(p)).join('');

  return {
    titulo: 'Início',
    html: `
<section class="hero hero--banner">
  <picture class="hero__fundo">
    <source media="(min-width: 821px)" srcset="midia/banner/orvalho-desktop.webp" width="1920" height="1080">
    <img src="midia/banner/orvalho-movel.webp" alt="" width="900" height="1125" fetchpriority="high">
  </picture>
  <div class="envoltorio">
    <div class="hero__texto">
      <p class="sobrelinha">Semijoias · coleção atual</p>
      <h1 class="titulo-display" tabindex="-1">Brilho que acompanha o seu dia</h1>
      <p>Peças delicadas e marcantes para usar, combinar e presentear. Monte o seu conjunto e fale com a gente pelo WhatsApp.</p>
      <div class="acoes">
        <a class="botao" href="#/pecas">Explorar peças</a>
        <a class="botao botao--claro" href="#/presentes">Encontrar um presente</a>
      </div>
    </div>
  </div>
</section>

<section class="secao secao--presente" aria-labelledby="t-presente">
  <div class="envoltorio">
    <a class="ideal" href="#/presentes">
      <span class="ideal__selo">✦ Presente ideal</span>
      <span class="ideal__titulo" id="t-presente">Não sabe o que dar?</span>
      <span class="ideal__texto">Responda 4 perguntas rápidas e a gente separa peças disponíveis que cabem no seu orçamento.</span>
      <span class="ideal__botao">Começar agora <span aria-hidden="true">→</span></span>
      <span class="ideal__pecas" aria-hidden="true">${mosaico.slice(0, 3).map((p) => `<img src="${esc(imagemPrincipal(p).src)}" alt="" width="200" height="250">`).join('')}</span>
    </a>
    <h2 class="pessoas__titulo">Para quem é?</h2>
    <div class="pessoas">${Object.entries(DESTINATARIOS).map(([k, v]) => `<a class="pessoa" href="#/presentes?para=${k}">${icone(`para-${k}`, { classe: 'pessoa__icone' })}<span>${esc(v)}</span></a>`).join('')}</div>
  </div>
</section>

<section class="secao secao--papel" aria-labelledby="t-categorias">
  <div class="envoltorio">
    <div class="secao__topo"><div><p class="sobrelinha">Navegue por tipo</p><h2 id="t-categorias">Categorias</h2></div></div>
    <div class="categorias">${categorias}</div>
  </div>
</section>

<section class="secao" aria-labelledby="t-colecoes">
  <div class="envoltorio">
    <div class="secao__topo"><div><p class="sobrelinha">Histórias em peças</p><h2 id="t-colecoes">Coleções</h2></div></div>
    <div class="colecoes">${colecoes}</div>
  </div>
</section>

<section class="secao secao--papel" aria-labelledby="t-conjuntos">
  <div class="envoltorio">
    <div class="secao__topo">
      <div><p class="sobrelinha">Combinações da loja</p><h2 id="t-conjuntos">Conjuntos para inspirar</h2></div>
      <p class="suave" style="margin:0;max-width:26rem">O total considera só as peças disponíveis agora.</p>
    </div>
    <div class="conjuntos-sugeridos">${conjuntos}</div>
  </div>
</section>

<section class="secao" aria-labelledby="t-novidades">
  <div class="envoltorio">
    <div class="secao__topo"><div><p class="sobrelinha">Para começar</p><h2 id="t-novidades">Peças em destaque</h2></div><a href="#/pecas">Ver todas as peças</a></div>
    <div class="grade">${novidades}</div>
  </div>
</section>`,
  };
}
