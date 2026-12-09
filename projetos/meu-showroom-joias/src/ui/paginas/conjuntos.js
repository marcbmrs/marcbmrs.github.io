// Seleção em montagem (#/selecao) e conjunto compartilhado (#/conjunto/<ids>).
import { esc, preco, itemConjunto, vazio, folhaCompartilharLeve, botaoPedirPresente, cartaoProduto, botaoAdicionar } from '../componentes.js';
import { sugerirParaSelecao } from '../../dominio/recomendacoes.js';
import { resolverConjunto } from '../../dominio/conjunto.js';
import { linkConjunto, lerIdsDoConjunto } from '../../dominio/compartilhar.js';
import { formatarPreco } from '../../dominio/regras.js';
import { SITUACAO } from '../../dominio/apresentacao-publica.js';

const PASSOS_COMPRA = [
  { icone: '<path d="M5 12.5l4.2 4.2L19 7"/>', titulo: 'Conferimos as peças', texto: 'Na hora de enviar, conferimos de novo preço e disponibilidade de cada peça.' },
  { icone: '<path d="M4.2 19.8 5.4 16A8 8 0 1 1 8 18.6z"/>', titulo: 'Abrimos o WhatsApp da loja', texto: 'Com a sua lista pronta: peças, preços, total e o link para a loja ver tudo.' },
  { icone: '<rect x="3.5" y="8" width="17" height="4.5" rx="1"/><path d="M5.5 12.5V20h13v-7.5M12 8v12"/>', titulo: 'A loja confirma com você', texto: 'Disponibilidade, pagamento e entrega são combinados na conversa. Nada é cobrado nem reservado aqui no site.' },
];

/** Link discreto que abre a folha "Como funciona a compra". */
function comoFunciona() {
  return '<button type="button" class="link-como-funciona" data-acao="abrir-folha" data-alvo="folha-como-funciona" aria-haspopup="dialog">Como funciona a compra <span aria-hidden="true">›</span></button>';
}

/** Folha (modal) com os 3 passos da compra; uma por página. */
function folhaComoFunciona(ctx) {
  return `<dialog class="folha folha--compacta" id="folha-como-funciona" aria-labelledby="t-como-funciona">
  <div class="folha-pega" aria-hidden="true"></div>
  <button type="button" class="folha-fechar" data-acao="fechar-folha" aria-label="Fechar">×</button>
  <div class="folha-corpo">
    <h2 id="t-como-funciona">Como funciona a compra</h2>
    <ol class="passos-compra">${PASSOS_COMPRA.map((p) => `<li>
      <span class="passos-compra__icone"><svg viewBox="0 0 24 24" aria-hidden="true">${p.icone}</svg></span>
      <div><strong>${p.titulo}</strong><p>${p.texto}</p></div>
    </li>`).join('')}</ol>
    ${ctx.whatsappConfigurado ? '' : '<p class="aviso aviso--compacto">Nesta demonstração ainda não há número de WhatsApp configurado: você verá a mensagem pronta, sem abrir a conversa.</p>'}
    <button type="button" class="botao botao--largo" data-acao="fechar-folha">Entendi</button>
  </div>
</dialog>`;
}

function blocoWhatsapp(ctx, ids, podeEnviar, { classe = '' } = {}) {
  if (!podeEnviar) {
    return '<p class="aviso aviso--alerta" role="status">Nenhuma peça desta lista está disponível agora, por isso não há o que enviar ao WhatsApp.</p>';
  }
  return `<button type="button" class="botao${classe ? ` ${classe}` : ''}" data-acao="whatsapp" data-ids="${esc(ids.join('.'))}"><svg class="icone-mini" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.2 19.8 5.4 16A8 8 0 1 1 8 18.6z"/></svg><span>Comprar pelo WhatsApp</span></button>`;
}

const resultadoWhatsapp = '<div id="resultado-whatsapp" aria-live="polite"></div>';

const pecas = (n) => `${n} ${n === 1 ? 'peça' : 'peças'}`;

/** "Completa o seu conjunto": peças que combinam com a seleção, para adicionar sem sair dela. */
function blocoCompleta(ctx, ids) {
  const sugestoes = sugerirParaSelecao(ids, ctx.produtos, { habilitadoNoShowroom: ctx.showroom.recomendacoesHabilitadas });
  const verTodas = '<a class="ver-todas" href="#/pecas">Ver todas<span class="visualmente-oculto"> as peças</span> <span aria-hidden="true">›</span></a>';
  if (!sugestoes.length) return `<div class="completa completa--vazia">${verTodas}</div>`;
  return `<section class="completa" aria-labelledby="t-completa">
  <div class="completa__topo">
    <h2 id="t-completa">Completa o seu conjunto</h2>
    ${verTodas}
  </div>
  <div class="grade completa__trilho">${sugestoes.map((p) => cartaoProduto(p, { acao: botaoAdicionar(p.id, false, p.nome) })).join('')}</div>
</section>`;
}

export function renderSelecao(ctx) {
  const ids = ctx.selecaoIds;
  const conjunto = resolverConjunto(ids, ctx.produtos);
  if (!conjunto.itens.length) {
    return {
      titulo: 'Sua seleção',
      html: `<div class="envoltorio" style="padding-bottom:3rem">
  <nav class="trilha" aria-label="Você está em"><a href="#/">Início</a> / Sua seleção</nav>
  <h1 tabindex="-1">Sua seleção</h1>
  ${vazio({ titulo: 'Sua seleção está vazia', texto: 'Adicione peças para montar um conjunto, ver o total e conversar com a loja.', acoes: '<a class="botao" href="#/pecas">Explorar peças</a><a class="botao botao--claro" href="#/presentes">Assistente de presentes</a>' })}
</div>`,
    };
  }
  const idsCompartilhaveis = ids.filter((id) => !ctx.ehLocal(id));
  const temLocais = idsCompartilhaveis.length < ids.length;
  const link = linkConjunto(ctx.base, idsCompartilhaveis);
  const inativos = conjunto.itens.filter((i) => i.situacao !== SITUACAO.DISPONIVEL).length;

  const disponiveis = conjunto.elegiveis.length;

  return {
    titulo: 'Sua seleção',
    html: `<div class="envoltorio">
  <nav class="trilha" aria-label="Você está em"><a href="#/">Início</a> / Sua seleção</nav>
  <div class="layout-selecao">
    <div>
      <div class="selecao-topo">
        <div>
          <h1 tabindex="-1">Sua seleção</h1>
          <p class="selecao-topo__contagem">${pecas(conjunto.itens.length)}${inativos ? ` · ${disponiveis} ${disponiveis === 1 ? 'disponível' : 'disponíveis'}` : ''}</p>
        </div>
        <button type="button" class="botao botao--texto botao--pequeno" data-acao="limpar-selecao">Limpar</button>
      </div>
      ${inativos ? `<p class="aviso aviso--alerta aviso--compacto" role="status">${inativos === 1 ? 'Uma peça deixou de estar disponível e não entra no total nem na mensagem.' : `${inativos} peças deixaram de estar disponíveis e não entram no total nem na mensagem.`}</p>` : ''}
      <ul class="lista-conjunto lista-conjunto--cartao">${conjunto.itens.map((i) => itemConjunto(i, { removivel: true })).join('')}</ul>
      ${conjunto.podeEnviar ? `<div class="so-movel">${comoFunciona()}</div>` : ''}
      ${blocoCompleta(ctx, ids)}
    </div>
    <aside class="resumo${conjunto.podeEnviar ? ' resumo--desktop' : ''}" aria-labelledby="t-resumo">
      <h2 id="t-resumo">Resumo</h2>
      <div class="total"><span>${pecas(disponiveis)} ${disponiveis === 1 ? 'disponível' : 'disponíveis'}</span>${preco(conjunto.totalCentavos)}</div>
      <div class="acoes">
        ${blocoWhatsapp(ctx, ids, conjunto.podeEnviar, { classe: 'so-desktop' })}
        ${idsCompartilhaveis.length ? botaoPedirPresente('compartilhar-selecao', { classe: `botao--claro${conjunto.podeEnviar ? ' so-desktop' : ''}` }) : ''}
      </div>
      ${idsCompartilhaveis.length ? folhaCompartilharLeve({
        id: 'compartilhar-selecao',
        link,
        subtitulo: 'Mande sua seleção pra quem pode te presentear, com uma frase pronta e o link das peças.',
        aviso: temLocais ? '<p class="aviso">Peças criadas na simulação de cadastro ficam fora do link, porque só existem neste navegador.</p>' : '',
      }) : ''}
      ${conjunto.podeEnviar ? comoFunciona() : ''}
      ${resultadoWhatsapp}
    </aside>
  </div>
</div>
${conjunto.podeEnviar ? `<div class="barra-total so-movel">
  <div class="barra-total__valor"><span>Total · ${pecas(disponiveis)}</span>${preco(conjunto.totalCentavos)}</div>
  <div class="barra-total__acoes">
    ${idsCompartilhaveis.length ? botaoPedirPresente('compartilhar-selecao', { curto: true }) : ''}
    <button type="button" class="botao" data-acao="whatsapp" data-ids="${esc(ids.join('.'))}"><svg class="icone-mini" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.2 19.8 5.4 16A8 8 0 1 1 8 18.6z"/></svg><span>Comprar</span><span class="visualmente-oculto"> pelo WhatsApp</span></button>
  </div>
</div>` : ''}
${conjunto.podeEnviar ? folhaComoFunciona(ctx) : ''}`,
  };
}

export function renderConjunto(ctx, rota) {
  const ids = lerIdsDoConjunto(rota.segmentos.slice(1).join('/'));
  const conjunto = resolverConjunto(ids, ctx.produtos);
  if (!conjunto.itens.length) {
    return {
      titulo: 'Conjunto não encontrado',
      html: `<div class="envoltorio generica"><h1 tabindex="-1">Este link de conjunto não tem peças</h1><p>Confira se o endereço foi copiado inteiro ou explore o showroom.</p><div class="acoes" style="justify-content:center"><a class="botao" href="#/pecas">Ver peças</a></div></div>`,
    };
  }
  const sugerido = ctx.conjuntosSugeridos.find((c) => c.ids.join('.') === ids.join('.'));
  const titulo = sugerido ? sugerido.nome : 'Conjunto compartilhado';
  const link = linkConjunto(ctx.base, ids);
  const elegiveisIds = conjunto.elegiveis.map((i) => i.id);

  return {
    titulo,
    html: `<div class="envoltorio">
  <nav class="trilha" aria-label="Você está em"><a href="#/">Início</a> / ${esc(titulo)}</nav>
  <div class="layout-selecao">
    <div>
      <p class="sobrelinha">Conjunto</p>
      <h1 tabindex="-1">${esc(titulo)}</h1>
      <div class="aviso" role="note"><strong>Preços e disponibilidade atuais</strong><p>Os valores e a disponibilidade são os de agora e podem ter mudado desde que o link foi criado.</p></div>
      ${conjunto.possuiIndisponiveis ? `<div class="aviso aviso--alerta" role="status"><strong>${conjunto.itens.length - conjunto.elegiveis.length} de ${conjunto.itens.length} peças não estão disponíveis</strong><p>Elas continuam indicadas na lista, mas não entram no total.</p></div>` : ''}
      <ul class="lista-conjunto lista-conjunto--cartao">${conjunto.itens.map((i) => itemConjunto(i)).join('')}</ul>
    </div>
    <aside class="resumo" aria-labelledby="t-resumo">
      <h2 id="t-resumo">Total das peças disponíveis</h2>
      <div class="total"><span>${conjunto.elegiveis.length} de ${conjunto.itens.length}</span>${preco(conjunto.totalCentavos)}</div>
      <div class="acoes">
        ${conjunto.podeEnviar ? `<button type="button" class="botao botao--claro" data-acao="levar-para-selecao" data-ids="${esc(elegiveisIds.join('.'))}">Levar para minha seleção</button>` : ''}
        ${blocoWhatsapp(ctx, ids, conjunto.podeEnviar)}
        ${botaoPedirPresente('compartilhar-conjunto', { classe: 'botao--texto' })}
      </div>
      ${folhaCompartilharLeve({ id: 'compartilhar-conjunto', link, subtitulo: 'Mande este conjunto pra quem pode te presentear, com uma frase pronta.' })}
      ${conjunto.podeEnviar ? comoFunciona() : ''}
      ${resultadoWhatsapp}
    </aside>
  </div>
</div>
${conjunto.podeEnviar ? folhaComoFunciona(ctx) : ''}`,
  };
}

/** HTML do resultado do envio ao WhatsApp, a partir de prepararContato. */
export function htmlResultadoWhatsapp(resultado) {
  const removidos = resultado.removidos.length
    ? `<div class="aviso aviso--alerta"><strong>Conferimos a disponibilidade antes de enviar</strong><p>${resultado.removidos.length === 1 ? 'Esta peça não está mais disponível e ficou fora da mensagem:' : 'Estas peças não estão mais disponíveis e ficaram fora da mensagem:'}</p><ul>${resultado.removidos.map((r) => `<li>${r.nome ? esc(r.nome) : 'Peça não disponível'}</li>`).join('')}</ul></div>`
    : '';
  if (resultado.motivo === 'sem-pecas') {
    return `${removidos}<div class="aviso aviso--alerta"><strong>Não há peças disponíveis para enviar</strong><p>Escolha outras peças no showroom.</p></div>`;
  }
  const previa = `<div class="campo" style="margin-top:0.8rem"><label for="mensagem-whatsapp">Mensagem preparada (${esc(formatarPreco(resultado.totalCentavos))})</label><textarea id="mensagem-whatsapp" readonly>${esc(resultado.mensagem)}</textarea><button type="button" class="botao botao--pequeno botao--claro" data-acao="copiar" data-alvo="mensagem-whatsapp" style="margin-top:0.5rem">Copiar mensagem</button></div>`;
  if (resultado.motivo === 'sem-numero') {
    return `${removidos}<div class="aviso"><strong>WhatsApp da loja não configurado</strong><p>Esta demonstração não tem um número autorizado, por isso a conversa não foi aberta. Em uma loja real, o botão abre o WhatsApp com a mensagem abaixo para você confirmar o envio.</p></div>${previa}`;
  }
  return `${removidos}<div class="aviso aviso--sucesso"><strong>Abrimos o WhatsApp com a mensagem pronta</strong><p>Você confere e confirma o envio por lá. A loja responde sobre disponibilidade e condições. Se a conversa não abriu, <a href="${esc(resultado.url)}" target="_blank" rel="noopener noreferrer">toque aqui</a>.</p></div>${previa}`;
}
