// Página da peça na Cora Acessórios: mesma peça, mesmas fotos e regras da Orvalho,
// outra composição — fotos que deslizam, cartão de informações por cima, "perfeito pra"
// com atalhos para o assistente, detalhes recolhidos e "Completa o look" em prateleira.
import { esc, preco, cartaoProduto, botaoAdicionar, botaoPedirPresente, folhaCompartilharLeve, TEXTO_SITUACAO } from '../componentes.js';
import { projecaoPublica, SITUACAO } from '../../dominio/apresentacao-publica.js';
import { sugerirComplementos } from '../../dominio/recomendacoes.js';
import { linkProduto } from '../../dominio/compartilhar.js';
import { CATEGORIAS } from '../../dominio/regras.js';
import { ESTILOS, TONALIDADES } from '../../dominio/catalogo.js';
import { htmlGenerica } from './produto.js';

const PARA_QUEM = Object.freeze({
  mae: 'mãe', amiga: 'amiga', par: 'o amor', filha: 'filha', avo: 'vó', colega: 'colega', 'para-mim': 'você mesma',
});
const CORES = ['coral', 'lilas', 'sol'];

export function render(ctx, rota) {
  const id = rota.segmentos[1] ?? '';
  const produto = ctx.produtos.find((p) => p.id === id);
  const pub = projecaoPublica(produto, id);
  if (pub.situacao === SITUACAO.GENERICA) return { titulo: 'Peça não disponível', html: htmlGenerica() };

  const disponivel = pub.situacao === SITUACAO.DISPONIVEL;
  const fotos = pub.fotos;
  const categoria = CATEGORIAS[pub.categoria]?.singular ?? '';

  const galeria = `<div class="cora-fotos" role="group" aria-label="Fotos da peça${fotos.length > 1 ? ', deslize para ver mais' : ''}">
  ${fotos.map((f, i) => `<figure class="cora-fotos__item"><img src="${esc(f.src)}" alt="${esc(f.alt)}" width="800" height="1000"${i ? ' loading="lazy"' : ' fetchpriority="high"'}>${f.uso ? '<figcaption>foto de uso, pra ter noção do tamanho</figcaption>' : ''}</figure>`).join('')}
</div>
${fotos.length > 1 ? `<p class="cora-fotos__dica" aria-hidden="true">${fotos.length} fotos · deslize <span>→</span></p>` : ''}`;

  const tags = [
    categoria && `<span class="cora-tag cora-tag--coral">${esc(categoria)}</span>`,
    ESTILOS[pub.atributos.estilo] && `<span class="cora-tag cora-tag--lilas">${esc(ESTILOS[pub.atributos.estilo].toLowerCase())}</span>`,
    TONALIDADES[pub.atributos.tonalidade] && `<span class="cora-tag cora-tag--sol">${esc(TONALIDADES[pub.atributos.tonalidade].toLowerCase())}</span>`,
    ...pub.colecoes.map((c) => ctx.colecoes[c]).filter(Boolean).map((c) => `<a class="cora-tag" href="#/pecas?colecao=${esc(c.id)}">vibe ${esc(c.nome)}</a>`),
  ].filter(Boolean).join('');

  const destinatarios = disponivel ? (produto.presente?.destinatarios ?? []).filter((d) => PARA_QUEM[d]) : [];
  const perfeitoPra = destinatarios.length
    ? `<div class="cora-perfeito">
    <p class="cora-perfeito__titulo">Perfeito pra…</p>
    <div class="cora-perfeito__lista">${destinatarios.map((d, i) => `<a class="cora-chip cora-chip--${CORES[i % 3]}" href="#/presentes?para=${esc(d)}">${esc(PARA_QUEM[d])}</a>`).join('')}</div>
  </div>`
    : '';
  const porque = disponivel && produto.presente?.porque
    ? `<blockquote class="cora-porque"><p>“${esc(produto.presente.porque)}”</p><footer>— ${esc(ctx.showroom.nome)}</footer></blockquote>`
    : '';

  const detalhes = [
    ['Tipo', categoria],
    ['Estilo', ESTILOS[pub.atributos.estilo]],
    ['Tom', TONALIDADES[pub.atributos.tonalidade]],
    ...pub.caracteristicas.map((c) => [c.rotulo, c.valor]),
  ].filter(([, v]) => v);

  const aviso = disponivel
    ? ''
    : `<div class="aviso aviso--alerta" role="status"><strong>${esc(TEXTO_SITUACAO[pub.situacao])}</strong><p>${pub.situacao === SITUACAO.VENDIDO ? 'Essa já foi! Preço e fotos ficam aqui só de referência.' : 'Sem estoque agora.'} Dá uma olhada nas outras peças.</p></div>`;
  const local = ctx.ehLocal(id)
    ? '<div class="aviso"><strong>Peça criada na simulação de cadastro</strong><p>Ela existe só neste navegador. O link não abre em outro aparelho nesta demonstração.</p></div>'
    : '';

  const link = linkProduto(ctx.base, id);
  const acoes = disponivel
    ? `<div class="acoes produto__acoes cora-acoes">
        <span class="produto__acoes-preco so-movel" aria-hidden="true">${preco(pub.precoCentavos)}</span>
        ${ctx.selecaoIds.includes(id)
          ? '<a class="botao" href="#/selecao">Na sua seleção · ver</a>'
          : `<button type="button" class="botao" data-acao="adicionar" data-id="${esc(id)}">Quero essa!<span class="visualmente-oculto">: adicionar ${esc(pub.nome)} à seleção</span></button>`}
        ${local ? '' : botaoPedirPresente('compartilhar-peca')}
      </div>
      ${local || folhaCompartilharLeve({ id: 'compartilhar-peca', link, umaPeca: true, subtitulo: `Manda o ${pub.nome} pra quem pode te dar de presente, com frase pronta e o link.` })}`
    : '<div class="acoes"><a class="botao" href="#/pecas">Ver outras peças</a></div>';

  const sugestoes = sugerirComplementos(produto, ctx.produtos, { habilitadoNoShowroom: ctx.showroom.recomendacoesHabilitadas });
  const look = sugestoes.length
    ? `<section class="cora-secao" aria-labelledby="t-look">
  <div class="envoltorio">
    <div class="cora-secao__topo"><div><h2 id="t-look">Completa o look <span aria-hidden="true">✨</span></h2><p>Combina com ${esc(pub.nome)}</p></div></div>
    <div class="cora-trilho">${sugestoes.map((s) => cartaoProduto(s, { acao: botaoAdicionar(s.id, ctx.selecaoIds.includes(s.id), s.nome) })).join('')}</div>
  </div>
</section>`
    : '';

  return {
    titulo: pub.nome,
    html: `<div class="pagina-produto pagina-cora${disponivel ? ' pagina-produto--com-acao' : ''}">
<div class="envoltorio cora-produto">
  <div class="cora-produto__fotos">
    <a class="cora-voltar" href="#/pecas" data-acao="voltar" aria-label="Voltar"><span aria-hidden="true">←</span></a>
    ${galeria}
  </div>
  <div class="cora-produto__info">
    <div class="cora-tags">${tags}</div>
    <h1 tabindex="-1">${esc(pub.nome)}</h1>
    <p class="cora-produto__preco">${preco(pub.precoCentavos)}</p>
    ${aviso}
    <p class="cora-produto__descricao">${esc(pub.descricao)}</p>
    ${porque}
    ${perfeitoPra}
    ${acoes}
    ${detalhes.length ? `<details class="cora-detalhes"><summary>Detalhes da peça</summary><dl>${detalhes.map(([r, v]) => `<dt>${esc(r)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></details>` : ''}
    ${disponivel ? '<p class="cora-ajuda">Você monta a seleção e a gente confirma disponibilidade e condições no WhatsApp.</p>' : ''}
  </div>
</div>
${look}</div>`,
  };
}
