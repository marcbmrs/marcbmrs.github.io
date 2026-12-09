// Início da Cora Acessórios: outra vitrine para o mesmo acervo. Muda a composição
// (stories de categorias, cartão de destaque, prateleiras que deslizam, "vibes"),
// o tom e o visual; os dados, fotos, preços e regras são os mesmos da Orvalho.
import { DESTINATARIOS } from '../../dominio/presentes.js';
import { esc, cartaoProduto, botaoAdicionar, imagemPrincipal, preco } from '../componentes.js';
import { produtosElegiveis } from '../../dominio/catalogo.js';
import { resolverConjunto } from '../../dominio/conjunto.js';
import { rotaConjunto } from '../../dominio/compartilhar.js';
import { CATEGORIAS } from '../../dominio/regras.js';

const CORES = ['coral', 'lilas', 'sol'];
const PARA_QUEM = Object.freeze({
  mae: 'Pra mãe', amiga: 'Pra amiga', par: 'Pro amor', filha: 'Pra filha', avo: 'Pra vó', colega: 'Pra colega', 'para-mim': 'Pra mim mesma',
});

function cartao(p, ctx) {
  return cartaoProduto(p, { acao: botaoAdicionar(p.id, ctx.selecaoIds.includes(p.id), p.nome) });
}

function prateleira({ id, titulo, sub, link, rotuloLink, pecas }, ctx) {
  if (!pecas.length) return '';
  return `<section class="cora-secao" aria-labelledby="${id}">
  <div class="envoltorio">
    <div class="cora-secao__topo">
      <div><h2 id="${id}">${titulo}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div>
      ${link ? `<a class="cora-link" href="${link}">${esc(rotuloLink)} <span aria-hidden="true">→</span></a>` : ''}
    </div>
    <div class="cora-trilho">${pecas.map((p) => cartao(p, ctx)).join('')}</div>
  </div>
</section>`;
}

export function render(ctx) {
  const elegiveis = produtosElegiveis(ctx.produtos);

  const stories = [
    `<a class="story story--presente" href="#/presentes"><span class="story__aro"><span class="story__miolo" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3.5" y="8" width="17" height="4.5" rx="1"/><path d="M5.5 12.5V20h13v-7.5M12 8v12"/><path d="M12 8C10.5 4.5 6.5 4.6 6.8 6.8 7 8 9.5 8 12 8c2.5 0 5 0 5.2-1.2.3-2.2-3.7-2.3-5.2 1.2"/></svg></span></span><span class="story__nome">presente</span></a>`,
    ...Object.entries(CATEGORIAS).map(([id, c], i) => {
      const exemplo = elegiveis.find((p) => p.categoria === id);
      if (!exemplo) return '';
      const foto = imagemPrincipal(exemplo);
      return `<a class="story story--${CORES[i % 3]}" href="#/pecas?categoria=${id}"><span class="story__aro"><span class="story__miolo">${foto ? `<img src="${esc(foto.src)}" alt="" width="120" height="120" loading="lazy">` : ''}</span></span><span class="story__nome">${esc(c.plural.toLowerCase())}</span></a>`;
    }),
  ].join('');

  const emAlta = elegiveis.slice(0, 8);
  const noBolso = [...elegiveis].filter((p) => p.precoCentavos <= 10000).sort((a, b) => a.precoCentavos - b.precoCentavos).slice(0, 8);

  const vibes = Object.values(ctx.colecoes).map((c, i) => {
    const exemplo = elegiveis.find((p) => (p.colecoes ?? []).includes(c.id));
    const foto = exemplo ? exemplo.fotos.find((f) => f.uso) ?? imagemPrincipal(exemplo) : null;
    return `<a class="vibe vibe--${CORES[i % 3]}" href="#/pecas?colecao=${esc(c.id)}">
  ${foto ? `<img src="${esc(foto.src)}" alt="" loading="lazy" width="400" height="500">` : ''}
  <span class="vibe__texto"><span class="vibe__tag">vibe</span><strong>${esc(c.nome)}</strong></span>
</a>`;
  }).join('');

  const combos = ctx.conjuntosSugeridos.map((c, i) => {
    const r = resolverConjunto(c.ids, ctx.produtos);
    if (!r.podeEnviar) return '';
    return `<a class="combo combo--${CORES[i % 3]}" href="${rotaConjunto(c.ids)}">
  <span class="combo__fotos">${r.elegiveis.slice(0, 3).map((p) => `<img src="${esc(imagemPrincipal(p)?.src)}" alt="" width="120" height="120" loading="lazy">`).join('')}</span>
  <span class="combo__nome">${esc(c.nome)}</span>
  <span class="combo__info">${r.elegiveis.length} peças · ${preco(r.totalCentavos)}</span>
</a>`;
  }).join('');

  return {
    titulo: 'Início',
    html: `
<div class="cora-stories" role="navigation" aria-label="Categorias">
  <div class="envoltorio"><div class="cora-stories__trilho">${stories}</div></div>
</div>

<section class="cora-hero" aria-labelledby="cora-titulo">
  <div class="envoltorio">
    <div class="cora-hero__cartao">
      <div class="cora-hero__texto">
        <p class="cora-hero__tag">nova coleção ✨</p>
        <h1 id="cora-titulo" tabindex="-1">Brilho do seu jeito</h1>
        <p class="cora-hero__sub">Ear cuff, argola, colar em camadas… monta o seu mix e chama a gente no zap.</p>
      </div>
      <picture class="cora-hero__foto">
        <source media="(min-width: 821px)" srcset="midia/banner/cora-desktop.webp" width="1920" height="1080">
        <img src="midia/banner/cora-movel.webp" alt="" width="900" height="900" fetchpriority="high">
      </picture>
      <div class="cora-hero__acoes">
        <a class="botao" href="#/pecas">Ver as peças</a>
        <a class="botao botao--claro" href="#/presentes">Achar presente</a>
      </div>
    </div>
  </div>
</section>

${prateleira({ id: 'cora-alta', titulo: 'Em alta <span aria-hidden="true">🔥</span>', sub: 'O que tá todo mundo querendo', link: '#/pecas', rotuloLink: 'ver tudo', pecas: emAlta }, ctx)}

<section class="cora-secao" aria-labelledby="cora-presente">
  <div class="envoltorio">
    <a class="cora-presente" href="#/presentes">
      <span class="cora-presente__titulo" id="cora-presente">Presente sem erro <span aria-hidden="true">🎁</span></span>
      <span class="cora-presente__texto">4 toques e a gente separa 3 mimos com o porquê de cada um.</span>
      <span class="cora-presente__botao">Bora <span aria-hidden="true">→</span></span>
    </a>
    <div class="cora-chips" aria-label="Presente para quem?">${Object.keys(DESTINATARIOS).map((k) => `<a class="cora-chip" href="#/presentes?para=${k}">${esc(PARA_QUEM[k] ?? DESTINATARIOS[k])}</a>`).join('')}</div>
  </div>
</section>

${prateleira({ id: 'cora-bolso', titulo: 'Cabe no bolso <span aria-hidden="true">💸</span>', sub: 'Até R$ 100', link: '#/pecas?faixa=ate-150&ordem=menor-preco', rotuloLink: 'mais baratinhos', pecas: noBolso }, ctx)}

<section class="cora-secao" aria-labelledby="cora-vibes">
  <div class="envoltorio">
    <div class="cora-secao__topo"><div><h2 id="cora-vibes">Escolhe sua vibe</h2><p>Coleções pra cada momento</p></div></div>
    <div class="cora-vibes">${vibes}</div>
  </div>
</section>

${combos ? `<section class="cora-secao" aria-labelledby="cora-combos">
  <div class="envoltorio">
    <div class="cora-secao__topo"><div><h2 id="cora-combos">Combinadinhos</h2><p>Mix prontos pra copiar</p></div></div>
    <div class="cora-trilho cora-trilho--combos">${combos}</div>
  </div>
</section>` : ''}`,
  };
}
