// Simulação de cadastro: demonstra a rotina do lojista. Sem login e sem persistência definitiva.
import { esc, imagemPrincipal } from '../componentes.js';
import { CATEGORIAS, PUBLICACAO, DISPONIBILIDADE, formatarPreco } from '../../dominio/regras.js';
import { ESTILOS, TONALIDADES } from '../../dominio/catalogo.js';
import { OCASIOES, DESTINATARIOS } from '../../dominio/presentes.js';
import { rotaProduto } from '../../dominio/compartilhar.js';

const ROTULO_PUBLICACAO = { rascunho: 'Rascunho', publicado: 'Publicada', oculto: 'Oculta', arquivado: 'Arquivada' };
const ROTULO_DISPONIBILIDADE = { disponivel: 'Disponível', indisponivel: 'Indisponível', vendido: 'Vendida' };

function faixa(ctx) {
  return `<div class="faixa-simulacao" role="note">
  <strong>Simulação de cadastro — demonstração</strong>
  <p>Esta área mostra como o lojista cuidaria das peças. Não há login, e as alterações ficam salvas só neste navegador: não são enviadas a nenhum serviço nem aparecem para outras pessoas. Na versão operacional, o painel terá acesso protegido.</p>
  ${ctx.possuiAlteracoes ? '<p><button type="button" class="botao botao--pequeno botao--claro" data-acao="restaurar" style="margin-top:0.6rem">Restaurar dados fictícios iniciais</button></p>' : ''}
</div>`;
}

/** Ações de estado válidas para a situação atual da peça. */
export function acoesDeEstado(p) {
  const acoes = [];
  if (p.publicacao === PUBLICACAO.PUBLICADO) acoes.push(['ocultar', 'Ocultar'], ['arquivar', 'Arquivar']);
  if (p.publicacao === PUBLICACAO.OCULTO) acoes.push(['arquivar', 'Arquivar']);
  if (p.publicacao === PUBLICACAO.ARQUIVADO) acoes.push(['reativar', 'Reativar como rascunho']);
  if (p.disponibilidade !== DISPONIBILIDADE.VENDIDO) acoes.push(['vendido', 'Marcar vendida']);
  if (p.disponibilidade !== DISPONIBILIDADE.INDISPONIVEL) acoes.push(['indisponivel', 'Marcar indisponível']);
  if (p.disponibilidade !== DISPONIBILIDADE.DISPONIVEL) acoes.push(['disponivel', 'Marcar disponível']);
  return acoes;
}

function botoesEstado(p) {
  return acoesDeEstado(p)
    .map(([op, rotulo]) => `<button type="button" class="botao botao--pequeno botao--claro" data-acao="estado" data-op="${op}" data-id="${esc(p.id)}">${esc(rotulo)}<span class="visualmente-oculto">: ${esc(p.nome || 'peça sem nome')}</span></button>`)
    .join('');
}

function selos(p) {
  return `<span class="selo selo--${esc(p.publicacao)}">${esc(ROTULO_PUBLICACAO[p.publicacao])}</span> <span class="selo selo--${esc(p.disponibilidade)}">${esc(ROTULO_DISPONIBILIDADE[p.disponibilidade])}</span>`;
}

export function renderLista(ctx) {
  const linhas = ctx.produtos.map((p) => {
    const foto = imagemPrincipal(p);
    return `<tr>
  <td>${foto ? `<img src="${esc(foto.src)}" alt="" width="48" height="60">` : ''}</td>
  <td><strong>${esc(p.nome || 'Sem nome')}</strong><br><span class="suave">${p.precoCentavos > 0 ? esc(formatarPreco(p.precoCentavos)) : 'Sem preço'}${ctx.ehLocal(p.id) ? ' · criada nesta simulação' : ''}</span></td>
  <td>${selos(p)}</td>
  <td><div class="acoes"><a class="botao botao--pequeno" href="#/simulacao-cadastro/${esc(p.id)}">${p.publicacao === PUBLICACAO.PUBLICADO ? 'Editar' : 'Editar e publicar'}<span class="visualmente-oculto">: ${esc(p.nome || 'peça sem nome')}</span></a>${botoesEstado(p)}</div></td>
</tr>`;
  }).join('');

  return {
    titulo: 'Simulação de cadastro',
    html: `<div class="simulacao"><div class="envoltorio" style="padding-bottom:3rem">
  ${faixa(ctx)}
  <div class="secao__topo">
    <div><h1 tabindex="-1">Peças da loja</h1><p class="suave" style="margin:0">${ctx.produtos.length} peças, incluindo rascunhos, ocultas e arquivadas.</p></div>
    <a class="botao" href="#/simulacao-cadastro/nova">Incluir nova peça</a>
  </div>
  <div id="retorno-cadastro" aria-live="polite"></div>
  <table class="tabela-cadastro">
    <caption class="visualmente-oculto">Peças cadastradas e seus estados</caption>
    <thead><tr><th scope="col"><span class="visualmente-oculto">Foto</span></th><th scope="col">Peça</th><th scope="col">Estado</th><th scope="col">Ações</th></tr></thead>
    <tbody>${linhas}</tbody>
  </table>
</div></div>`,
  };
}

function marcados(nome, mapa, selecionados) {
  return `<div class="opcoes">${Object.entries(mapa).map(([v, r]) => `<label class="opcao"><input type="checkbox" name="${nome}" value="${esc(v)}"${selecionados.includes(v) ? ' checked' : ''}><span>${esc(r)}</span></label>`).join('')}</div>`;
}

function selecao(id, nome, mapa, valor, vazioRotulo) {
  return `<select id="${id}" name="${nome}"><option value="">${esc(vazioRotulo)}</option>${Object.entries(mapa).map(([v, r]) => `<option value="${esc(v)}"${v === valor ? ' selected' : ''}>${esc(r)}</option>`).join('')}</select>`;
}

export function renderFormulario(ctx, rota) {
  const id = rota.segmentos[1];
  const nova = id === 'nova';
  const p = nova
    ? { id: 'nova', nome: '', descricao: '', precoCentavos: 0, categoria: '', fotos: [], atributos: {}, presente: { ocasioes: [], destinatarios: [] }, interno: {}, publicacao: 'rascunho', disponibilidade: 'disponivel' }
    : ctx.produtos.find((x) => x.id === id);
  if (!p) {
    return { titulo: 'Peça não encontrada', html: `<div class="simulacao"><div class="envoltorio generica"><h1 tabindex="-1">Peça não encontrada</h1><a class="botao" href="#/simulacao-cadastro">Voltar à lista</a></div></div>` };
  }
  const atual = imagemPrincipal(p)?.src ?? '';
  const imagens = [...(p.fotos ?? []).filter((f) => f.principal), ...ctx.imagensExemplo.filter((i) => i.src !== atual)];
  const preco = p.precoCentavos > 0 ? (p.precoCentavos / 100).toFixed(2).replace('.', ',') : '';
  const publicada = p.publicacao === PUBLICACAO.PUBLICADO;
  const podePublicar = [PUBLICACAO.RASCUNHO, PUBLICACAO.OCULTO].includes(p.publicacao);

  return {
    titulo: nova ? 'Nova peça (simulação)' : `Editar ${p.nome} (simulação)`,
    html: `<div class="simulacao"><div class="envoltorio" style="padding-bottom:3rem">
  ${faixa(ctx)}
  <nav class="trilha" aria-label="Você está em"><a href="#/simulacao-cadastro">Simulação de cadastro</a> / ${nova ? 'Nova peça' : esc(p.nome)}</nav>
  <h1 tabindex="-1">${nova ? 'Incluir peça' : 'Editar peça'}</h1>
  ${nova ? '' : `<p>${selos(p)}${publicada ? ` · <a href="${rotaProduto(p.id)}">ver no showroom</a>` : ''}</p>`}
  ${nova ? '' : `<div class="acoes" style="margin-bottom:1.2rem">${botoesEstado(p)}</div>`}
  <div id="retorno-cadastro" aria-live="polite"></div>
  <div id="erros-cadastro" tabindex="-1"></div>
  <form class="formulario" data-form="cadastro" data-id="${esc(p.id)}" novalidate>
    <div class="campo"><label for="c-nome">Nome da peça</label><input id="c-nome" name="nome" type="text" value="${esc(p.nome)}" maxlength="80"></div>
    <div class="campo"><label for="c-descricao">Descrição</label><textarea id="c-descricao" name="descricao" maxlength="600">${esc(p.descricao)}</textarea></div>
    <div class="formulario__duas">
      <div class="campo"><label for="c-preco">Preço (R$)</label><input id="c-preco" name="preco" type="text" inputmode="decimal" placeholder="Ex.: 189,90" value="${esc(preco)}"></div>
      <div class="campo"><label for="c-categoria">Categoria</label>${selecao('c-categoria', 'categoria', Object.fromEntries(Object.entries(CATEGORIAS).map(([k, v]) => [k, v.singular])), p.categoria, 'Escolha')}</div>
      <div class="campo"><label for="c-estilo">Estilo</label>${selecao('c-estilo', 'estilo', ESTILOS, p.atributos?.estilo, 'Não informado')}</div>
      <div class="campo"><label for="c-tonalidade">Tonalidade</label>${selecao('c-tonalidade', 'tonalidade', TONALIDADES, p.atributos?.tonalidade, 'Não informada')}</div>
    </div>
    <fieldset id="c-foto" tabindex="-1">
      <legend>Foto principal</legend>
      <p class="ajuda" style="margin-bottom:0.5rem">Nesta demonstração, escolha uma das imagens de exemplo incluídas no projeto. O envio de fotos próprias faz parte da versão operacional.</p>
      <div class="escolha-imagens">${imagens.map((img, i) => `<label><input type="radio" name="foto" value="${esc(img.src)}"${img.src === atual ? ' checked' : ''}><img src="${esc(img.src)}" alt="" width="96" height="120"><span>${i === 0 && atual ? 'Foto atual' : esc(img.alt.replace('Ilustração de ', ''))}</span></label>`).join('')}</div>
    </fieldset>
    <fieldset><legend>Ocasiões (para o assistente de presentes)</legend>${marcados('ocasioes', OCASIOES, p.presente?.ocasioes ?? [])}</fieldset>
    <fieldset><legend>Indicada para</legend>${marcados('destinatarios', DESTINATARIOS, p.presente?.destinatarios ?? [])}</fieldset>
    <div class="campo"><label for="c-porque">Por que é um bom presente (opcional)</label><textarea id="c-porque" name="porque" rows="2" maxlength="160" aria-describedby="c-porque-ajuda">${esc(p.presente?.porque ?? '')}</textarea><p class="ajuda" id="c-porque-ajuda">Uma frase curta que aparece no assistente de presentes, junto dos motivos da escolha. Na versão operacional, a IA interna poderá sugerir este texto para você revisar e aprovar.</p></div>
    <div class="formulario__duas">
      <div class="campo"><label for="c-referencia">Referência interna (opcional)</label><input id="c-referencia" name="referencia" type="text" value="${esc(p.interno?.referencia ?? '')}" maxlength="40"><p class="ajuda">Não aparece no showroom.</p></div>
      <div class="campo"><label for="c-fornecedor">Fornecedor (opcional, consignação)</label><input id="c-fornecedor" name="fornecedor" type="text" value="${esc(p.interno?.fornecedor ?? '')}" maxlength="60"><p class="ajuda">Não aparece no showroom. Use apenas nomes fictícios nesta demonstração.</p></div>
    </div>
    ${podePublicar ? `<label class="confirmar"><input type="checkbox" name="confirmar" value="1"><span>Confirmo que os dados estão corretos e quero publicar esta peça no showroom.</span></label>` : ''}
    <div class="acoes">
      <button class="botao${podePublicar ? ' botao--claro' : ''}" type="submit" name="intencao" value="salvar">${nova ? 'Salvar como rascunho' : 'Salvar alterações'}</button>
      ${podePublicar ? '<button class="botao" type="submit" name="intencao" value="publicar">Salvar e publicar</button>' : ''}
      <a class="botao botao--texto" href="#/simulacao-cadastro">Voltar à lista</a>
    </div>
  </form>
</div></div>`,
  };
}
