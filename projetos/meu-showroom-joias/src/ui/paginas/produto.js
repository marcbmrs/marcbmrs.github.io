import { esc, preco, cartaoProduto, botaoAdicionar, botaoPedirPresente, folhaCompartilharLeve, TEXTO_SITUACAO } from '../componentes.js';
import { projecaoPublica, SITUACAO } from '../../dominio/apresentacao-publica.js';
import { sugerirComplementos } from '../../dominio/recomendacoes.js';
import { linkProduto } from '../../dominio/compartilhar.js';
import { CATEGORIAS } from '../../dominio/regras.js';
import { ESTILOS, TONALIDADES } from '../../dominio/catalogo.js';

/** Página genérica do contrato: não revela nome, fotos, preço, atributos nem o estado interno. */
export function htmlGenerica() {
  return `<div class="envoltorio generica">
  <p class="sobrelinha">Showroom</p>
  <h1 tabindex="-1">Esta peça não está disponível</h1>
  <p>O link pode ser antigo ou a peça pode ter saído do showroom. Que tal ver o que temos agora?</p>
  <div class="acoes" style="justify-content:center;margin-top:1.6rem">
    <a class="botao" href="#/pecas">Ver peças disponíveis</a>
    <a class="botao botao--claro" href="#/presentes">Assistente de presentes</a>
  </div>
</div>`;
}

export function render(ctx, rota) {
  const id = rota.segmentos[1] ?? '';
  const produto = ctx.produtos.find((p) => p.id === id);
  const pub = projecaoPublica(produto, id);
  if (pub.situacao === SITUACAO.GENERICA) {
    return { titulo: 'Peça não disponível', html: htmlGenerica() };
  }

  const disponivel = pub.situacao === SITUACAO.DISPONIVEL;
  const fotos = pub.fotos.length ? pub.fotos : [];
  const principal = fotos.find((f) => f.principal) ?? fotos[0];
  const miniaturas = fotos.length > 1
    ? `<div class="galeria__miniaturas" role="group" aria-label="Fotos da peça">${fotos.map((f, i) => `<button type="button" data-acao="foto" data-src="${esc(f.src)}" data-alt="${esc(f.alt)}" data-legenda="${f.uso ? 'Ilustração de uso para noção de proporção.' : ''}" aria-pressed="${f === principal}" aria-label="Ver foto ${i + 1} de ${fotos.length}${f.uso ? ', ilustração de uso' : ''}"><img src="${esc(f.src)}" alt="" width="80" height="100"></button>`).join('')}</div>`
    : '';

  const caracteristicas = [
    ['Categoria', CATEGORIAS[pub.categoria]?.singular],
    ['Estilo', ESTILOS[pub.atributos.estilo]],
    ['Tonalidade', TONALIDADES[pub.atributos.tonalidade]],
    ...pub.caracteristicas.map((c) => [c.rotulo, c.valor]),
  ].filter(([, v]) => v);

  const colecoes = pub.colecoes
    .map((c) => ctx.colecoes[c])
    .filter(Boolean)
    .map((c) => `<li><a href="#/pecas?colecao=${esc(c.id)}">Coleção ${esc(c.nome)}</a></li>`)
    .join('');

  const aviso = disponivel
    ? ''
    : `<div class="aviso aviso--alerta" role="status"><strong>${esc(TEXTO_SITUACAO[pub.situacao])}</strong><p>${pub.situacao === SITUACAO.VENDIDO ? 'Esta peça já foi vendida. Preço e fotos ficam aqui só como referência.' : 'No momento não há disponibilidade desta peça.'} Veja outras opções no showroom.</p></div>`;

  const local = ctx.ehLocal(id)
    ? '<div class="aviso"><strong>Peça criada na simulação de cadastro</strong><p>Ela existe só neste navegador. O link não abre em outro aparelho nesta demonstração.</p></div>'
    : '';

  const link = linkProduto(ctx.base, id);
  const acoes = disponivel
    ? `<div class="acoes produto__acoes">
        <span class="produto__acoes-preco so-movel" aria-hidden="true">${preco(pub.precoCentavos)}</span>
        ${ctx.selecaoIds.includes(id)
          ? '<a class="botao" href="#/selecao">Na sua seleção · ver conjunto</a>'
          : `<button type="button" class="botao" data-acao="adicionar" data-id="${esc(id)}">Adicionar à seleção<span class="visualmente-oculto">: ${esc(pub.nome)}</span></button>`}
        ${local ? '' : botaoPedirPresente('compartilhar-peca')}
      </div>
      ${local || folhaCompartilharLeve({ id: 'compartilhar-peca', link, umaPeca: true, subtitulo: `Mande o ${pub.nome} pra quem pode te presentear, com uma frase pronta e o link.` })}`
    : '<div class="acoes"><a class="botao" href="#/pecas">Ver peças disponíveis</a></div>';

  const sugestoes = sugerirComplementos(produto, ctx.produtos, { habilitadoNoShowroom: ctx.showroom.recomendacoesHabilitadas });
  const blocoSugestoes = sugestoes.length
    ? `<section class="secao secao--papel" aria-labelledby="t-combina">
  <div class="envoltorio">
    <div class="secao__topo"><div><p class="sobrelinha">Monte o seu conjunto</p><h2 id="t-combina">Combina com</h2></div></div>
    <div class="grade">${sugestoes.map((s) => cartaoProduto(s, { acao: botaoAdicionar(s.id, ctx.selecaoIds.includes(s.id), s.nome) })).join('')}</div>
  </div>
</section>`
    : '';

  return {
    titulo: pub.nome,
    html: `<div class="pagina-produto${disponivel ? ' pagina-produto--com-acao' : ''}"><div class="envoltorio">
  <nav class="trilha" aria-label="Você está em"><a href="#/">Início</a> / <a href="#/pecas?categoria=${esc(pub.categoria)}">${esc(CATEGORIAS[pub.categoria]?.plural ?? '')}</a> / ${esc(pub.nome)}</nav>
  <div class="produto">
    <div class="galeria">
      <a class="folha-fechar so-movel" href="#/pecas" data-acao="voltar" aria-label="Fechar e voltar">×</a>
      <div class="galeria__principal">${principal ? `<img id="foto-principal" src="${esc(principal.src)}" alt="${esc(principal.alt)}" width="800" height="1000">` : ''}</div>
      <p class="galeria__legenda" id="legenda-foto" aria-live="polite"></p>
      ${miniaturas}
    </div>
    <div class="produto__info">
      <p class="sobrelinha">${esc(CATEGORIAS[pub.categoria]?.singular ?? '')}</p>
      <h1 tabindex="-1">${esc(pub.nome)}</h1>
      <p class="produto__preco">${preco(pub.precoCentavos)}</p>
      ${aviso}
      <p class="produto__descricao">${esc(pub.descricao)}</p>
      ${caracteristicas.length ? `<dl class="caracteristicas">${caracteristicas.map(([r, v]) => `<dt>${esc(r)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : ''}
      ${colecoes ? `<ul class="etiquetas">${colecoes}</ul>` : ''}
      ${acoes}
      ${disponivel ? '<p class="ajuda" style="margin-top:1rem">A seleção abre uma conversa no WhatsApp da loja. Disponibilidade e condições são confirmadas pela loja.</p>' : ''}
    </div>
  </div>
</div>
${blocoSugestoes}</div>`,
  };
}
