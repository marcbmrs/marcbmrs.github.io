// Assistente de presentes em passos, no formato de app: uma pergunta por tela,
// cartões grandes que avançam sozinhos e um resultado "Separamos para você".
// Cada passo é uma rota (#/presentes?para=&ocasiao=&tipo=&orcamento=&estilo=), então
// voltar, recarregar e compartilhar o link continuam funcionando.
import { esc, preco, imagemPrincipal, cartaoProduto, botaoAdicionar, vazio } from '../componentes.js';
import { DESTINATARIOS, OCASIOES, ORCAMENTOS, escolherPresentes, contarPorOrcamento, descreverCriterios, tiposParaPresente } from '../../dominio/presentes.js';
import { estadoRevelacao } from '../revelar-presente.js';
import { texto } from '../../lojas.js';
import { ESTILOS } from '../../dominio/catalogo.js';
import { formatarPreco, CATEGORIAS } from '../../dominio/regras.js';
import { rotaProduto } from '../../dominio/compartilhar.js';
import { icone } from '../icones.js';

/** Valor usado na URL quando a pessoa responde "tanto faz". */
const QUALQUER = 'qualquer';

const TEXTO_ORCAMENTO = Object.freeze({
  'ate-60': ['Um mimo', 'Lembrança delicada'],
  'ate-150': ['Um presente especial', 'Para fazer sorrir'],
  'ate-250': ['Para marcar o momento', 'Peças que chamam atenção'],
  'ate-400': ['Inesquecível', 'Para guardar por muito tempo'],
  livre: ['Sem limite definido', 'Mostrar todas as faixas'],
});

function hrefPresentes(valores) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(valores)) if (v) p.set(k, v);
  const q = p.toString();
  return `#/presentes${q ? `?${q}` : ''}`;
}

function lerCriterios(p) {
  const valido = (mapa, v) => (v && Object.hasOwn(mapa, v) ? v : '');
  return {
    destinatario: valido(DESTINATARIOS, p.get('para')),
    ocasiao: valido(OCASIOES, p.get('ocasiao')),
    categoria: valido(CATEGORIAS, p.get('tipo')),
    orcamento: ORCAMENTOS.some((o) => o.id === p.get('orcamento')) ? p.get('orcamento') : '',
    estilo: valido(ESTILOS, p.get('estilo')),
  };
}

function barra({ voltar, progresso, rotuloVoltar }) {
  return `<div class="passos-barra">
  <a class="icone-btn" href="${voltar}" aria-label="${esc(rotuloVoltar)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></a>
  <div class="progresso" role="progressbar" aria-label="Progresso do assistente" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progresso}"><span style="width:${progresso}%"></span></div>
  <a class="icone-btn" href="#/" aria-label="Fechar o assistente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></a>
</div>`;
}

/** Topo do resultado: o fluxo acabou, então em vez de "voltar" e progresso, refazer ou fechar. */
function barraFim() {
  return `<div class="passos-barra passos-barra--fim">
  <a class="link-refazer" href="#/presentes"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/></svg>Refazer</a>
  <a class="link-refazer" href="#/">Fechar<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></a>
</div>`;
}

function escolha({ href, icone: iconeHtml = '', titulo, desc = '', faixa = '', classe = '' }) {
  return `<a class="escolha ${classe}" href="${href}">
  ${iconeHtml ? `<span class="escolha__icone">${iconeHtml}</span>` : ''}
  <span class="escolha__texto"><span class="escolha__titulo">${esc(titulo)}</span>${desc ? `<span class="escolha__desc">${esc(desc)}</span>` : ''}${faixa ? `<span class="escolha__faixa">${esc(faixa)}</span>` : ''}</span>
</a>`;
}

function linhaSugestao(r, { rotulo, extra = '' }, ctx) {
  const p = r.produto;
  const foto = imagemPrincipal(p);
  return `<div class="linha-sugestao">
  <a class="linha-sugestao__img" href="${rotaProduto(p.id)}" tabindex="-1" aria-hidden="true">${foto ? `<img src="${esc(foto.src)}" alt="" width="160" height="200" loading="lazy">` : ''}</a>
  <div class="linha-sugestao__corpo">
    <span class="linha-sugestao__rotulo">${esc(rotulo)}</span>
    <a class="linha-sugestao__nome" href="${rotaProduto(p.id)}">${esc(p.nome)}</a>
    <span class="linha-sugestao__preco">${preco(p.precoCentavos)}${extra}</span>
  </div>
  ${botaoAdicionar(p.id, ctx.selecaoIds.includes(p.id), p.nome)}
</div>`;
}

function resultado(ctx, criterios, p) {
  const s = escolherPresentes(ctx.produtos, criterios, { habilitadoNoShowroom: ctx.showroom.recomendacoesHabilitadas });
  const descricao = descreverCriterios(criterios);
  const resumo = [
    // "Para mim" já traz o "para": evita "Para: Para mim".
    DESTINATARIOS[criterios.destinatario] && (criterios.destinatario === 'para-mim' ? 'Para mim' : `Para: ${DESTINATARIOS[criterios.destinatario]}`),
    criterios.ocasiao && OCASIOES[criterios.ocasiao],
    criterios.categoria && CATEGORIAS[criterios.categoria].plural,
    ORCAMENTOS.find((o) => o.id === criterios.orcamento && o.max !== Infinity)?.rotulo,
    criterios.estilo && ESTILOS[criterios.estilo],
  ].filter(Boolean).join(' · ');
  const base = { para: p.get('para'), ocasiao: p.get('ocasiao'), tipo: p.get('tipo'), orcamento: p.get('orcamento') };
  const voltarOrcamento = hrefPresentes({ para: p.get('para'), ocasiao: p.get('ocasiao'), tipo: p.get('tipo') });

  const estilos = `<div class="refinar">
  <p class="refinar__titulo">Prefere um estilo?</p>
  <div class="refinar__opcoes">
    <a class="chip" href="${hrefPresentes({ ...base, ver: '1' })}"${!criterios.estilo ? ' aria-current="true"' : ''}>Qualquer</a>
    ${Object.entries(ESTILOS).map(([k, v]) => `<a class="chip" href="${hrefPresentes({ ...base, estilo: k, ver: '1' })}"${criterios.estilo === k ? ' aria-current="true"' : ''}>${esc(v)}</a>`).join('')}
  </div>
</div>`;

  if (!s.principal) {
    return `<p class="passo__num">${esc(resumo || 'Para: qualquer pessoa')}</p>
<h1 class="passo__titulo" tabindex="-1">Nada disponível com esses critérios agora</h1>
${vazio({
  titulo: 'Vamos ajustar?',
  texto: `Não encontramos peças disponíveis agora${descricao ? ` (${descricao})` : ''}. Nenhuma peça é sugerida fora do orçamento ou sem disponibilidade. Tente outra faixa, outro estilo ou explore as coleções.`,
  acoes: `<a class="botao" href="${voltarOrcamento}">Ajustar orçamento</a>${criterios.categoria ? `<a class="botao botao--claro" href="${hrefPresentes({ ...base, tipo: QUALQUER })}">Ver todos os tipos</a>` : ''}<a class="botao botao--claro" href="#/presentes">Refazer as perguntas</a><a class="botao botao--texto" href="#/">Ver coleções</a>`,
})}
${criterios.estilo ? estilos : ''}`;
  }

  const pr = s.principal.produto;
  const chave = JSON.stringify(criterios);
  const estado = estadoRevelacao(chave);
  const n = s.escolhas.length;
  estado.atual = Math.min(estado.atual, n - 1);
  const todasAbertas = estado.abertas.size >= n;

  const marco = (e, i) => {
    const f = imagemPrincipal(e.produto);
    return `<button type="button" class="revelar__marco${estado.abertas.has(i) ? ' revelar__marco--aberto' : ''}" data-acao="ir-presente" data-indice="${i}"${i === estado.atual ? ' aria-current="true"' : ''}>
    <span class="revelar__marco-caixa" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-1.5-3-5-3.5-5-1.2S10 7 12 7zm0 0c1.5-3 5-3.5 5-1.2S14 7 12 7z"/></svg></span>
    ${f ? `<img class="revelar__marco-foto" src="${esc(f.src)}" alt="" width="64" height="64" loading="lazy">` : ''}
    <span class="revelar__marco-rotulo">${esc(e.rotulo)}</span>
  </button>`;
  };

  const caixa = (e, i) => {
    const prod = e.produto;
    const f = imagemPrincipal(prod);
    const naSel = ctx.selecaoIds.includes(prod.id);
    const ultimo = i === n - 1;
    const proximo = ultimo
      ? `<button type="button" class="botao botao--claro botao--largo" data-acao="revelar-todas">Ver ${n === 1 ? 'a sugestão' : `as ${n}`} lado a lado</button>`
      : `<button type="button" class="botao botao--claro botao--largo" data-acao="ir-presente" data-indice="${i + 1}">Abrir a próxima <span aria-hidden="true">›</span></button>`;
    return `<article class="caixa-presente" data-indice="${i}" data-estado="${estado.abertas.has(i) ? 'aberta' : 'fechada'}"${i === estado.atual ? '' : ' hidden'} aria-label="Sugestão ${i + 1} de ${n}: ${esc(e.rotulo)}">
  <div class="caixa-presente__fechada">
    <p class="caixa-presente__papel"><span>Sugestão ${i + 1} de ${n}</span>${esc(e.rotulo)}</p>
    <button type="button" class="caixa" data-acao="abrir-presente" aria-label="Abrir a sugestão ${i + 1}: ${esc(e.rotulo)}">
      <span class="caixa__sombra"></span>
      <span class="caixa__corpo"></span>
      <span class="caixa__tampa"><span class="caixa__laco"></span></span>
      <span class="caixa__brilhos">${'<i></i>'.repeat(8)}</span>
    </button>
    <p class="caixa-presente__dica">${esc(texto(ctx.showroom, 'dicaAbrir'))}</p>
  </div>
  <div class="caixa-presente__aberta">
    <a class="caixa-presente__img" href="${rotaProduto(prod.id)}" tabindex="-1" aria-hidden="true">
      <span class="sugestao__selo">✦ ${esc(e.rotulo)}</span>
      ${f ? `<img src="${esc(f.src)}" alt="" width="800" height="1000"${i === 0 ? '' : ' loading="lazy"'}>` : ''}
    </a>
    <div class="caixa-presente__corpo">
      <h2 class="caixa-presente__nome" tabindex="-1"><a href="${rotaProduto(prod.id)}">${esc(prod.nome)}</a></h2>
      <p class="sugestao__preco">${preco(prod.precoCentavos)}${e.acimaDoOrcamento ? ' <small class="caixa-presente__acima">acima do seu orçamento</small>' : ''}</p>
      ${e.frase || e.daLoja ? `<div class="porque">
        ${e.frase ? `<p><strong>Por que escolhemos:</strong> ${esc(e.frase.charAt(0).toLowerCase() + e.frase.slice(1))}</p>` : ''}
        ${e.daLoja ? `<p class="porque__loja">“${esc(e.daLoja)}” <span>— ${esc(ctx.showroom.nome ?? 'a loja')}</span></p>` : ''}
      </div>` : ''}
      ${naSel
        ? '<a class="botao botao--largo" href="#/selecao">Na sua seleção · ver conjunto</a>'
        : `<button type="button" class="botao botao--largo" data-acao="adicionar" data-id="${esc(prod.id)}">${esc(texto(ctx.showroom, 'queroPresente'))}<span class="visualmente-oculto">: ${esc(prod.nome)}</span></button>`}
      ${n > 1 ? proximo : ''}
      <a class="botao botao--texto" href="${rotaProduto(prod.id)}">Ver detalhes da peça</a>
    </div>
  </div>
</article>`;
  };

  let h = `<p class="passo__num">Pronto! ${esc(resumo || 'Para: qualquer pessoa')}</p>
<h1 class="passo__titulo" tabindex="-1">${esc(n > 1 ? texto(ctx.showroom, 'resultadoVarios', { n }) : texto(ctx.showroom, 'resultadoUm'))}</h1>
<section class="revelar" data-revelar="${esc(chave)}" aria-label="Sugestões de presente">
  ${n > 1 ? `<div class="revelar__trilha">${s.escolhas.map(marco).join('')}</div>` : ''}
  <div class="revelar__palco">${s.escolhas.map(caixa).join('')}</div>
  ${n > 1 ? `<p class="revelar__pular"${todasAbertas ? ' hidden' : ''}><button type="button" class="link-refazer" data-acao="revelar-todas">Abrir todas de uma vez</button></p>` : ''}
  <div class="revelar__resumo"${todasAbertas && n > 1 ? '' : ' hidden'}>
    <h2 tabindex="-1">${n === 1 ? 'Sua sugestão' : `Suas ${n} sugestões`}</h2>
    ${s.escolhas.map((e) => linhaSugestao(e, { rotulo: e.rotulo, extra: e.acimaDoOrcamento ? ' <small class="caixa-presente__acima">acima do orçamento</small>' : '' }, ctx)).join('')}
  </div>
</section>`;

  if (s.complementos.length) {
    const ids = [pr.id, ...s.complementos.map((c) => c.id)];
    const total = pr.precoCentavos + s.complementos.reduce((a, c) => a + c.precoCentavos, 0);
    h += `<section class="completar" aria-labelledby="t-completar">
  <h2 id="t-completar">Complete o presente</h2>
  <p class="suave">Combinam com a sugestão e, juntas, cabem no orçamento.</p>
  <div class="completar__lista">${s.complementos.map((c) => linhaSugestao({ produto: c }, { rotulo: CATEGORIAS[c.categoria]?.singular ?? 'Complemento' }, ctx)).join('')}</div>
  ${`<button type="button" class="botao botao--claro botao--largo" data-acao="levar-para-selecao" data-ids="${esc(ids.join('.'))}">Levar o presente completo · ${esc(formatarPreco(total))}</button>`}
</section>`;
  }

  h += estilos;

  if (s.outras.length) {
    h += `<details class="outras-ideias">
  <summary>Ver todas as ${s.total} ideias</summary>
  <div class="grade">${s.outras.map((r) => cartaoProduto(r.produto, {
    nivel: 3,
    selo: r.indicadaPara ? 'Indicada' : '',
    acao: botaoAdicionar(r.produto.id, ctx.selecaoIds.includes(r.produto.id), r.produto.nome),
  })).join('')}</div>
</details>`;
  }

  h += `<div class="resultado__acoes"><a class="botao botao--texto" href="#/presentes">Refazer as perguntas</a></div>
<p class="ajuda">Sugerimos só peças disponíveis agora, com o preço atual. Só a sugestão "Para surpreender" pode passar do orçamento, e ela vem marcada. A loja confirma a disponibilidade no WhatsApp.</p>`;
  return h;
}

export function render(ctx, rota) {
  const p = rota.parametros;
  const criterios = lerCriterios(p);
  const temPara = p.has('para');
  const temOcasiao = p.has('ocasiao');
  const temTipo = p.has('tipo');
  const verResultado = p.has('orcamento') || p.get('ver') === '1';
  const ate = (extra = {}) => ({ para: p.get('para'), ocasiao: p.get('ocasiao'), tipo: p.get('tipo'), ...extra });

  let passo;
  let html;
  if (verResultado) {
    passo = 5;
    html = resultado(ctx, criterios, p);
  } else if (temPara && temOcasiao && temTipo) {
    passo = 4;
    const contagem = contarPorOrcamento(ctx.produtos, criterios);
    html = `<p class="passo__num">Última pergunta</p>
<h1 class="passo__titulo" tabindex="-1">${esc(texto(ctx.showroom, 'perguntaOrcamento'))}</h1>
<div class="escolhas">${ORCAMENTOS.map((o, i) => {
      const n = contagem[o.id];
      const [titulo, desc] = TEXTO_ORCAMENTO[o.id] ?? [o.rotulo, ''];
      const faixa = o.max === Infinity ? `${n} ${n === 1 ? 'opção' : 'opções'}` : `${o.rotulo} · ${n ? `${n} ${n === 1 ? 'opção' : 'opções'}` : 'nenhuma peça agora'}`;
      return escolha({ href: hrefPresentes(ate({ orcamento: o.id })), icone: icone(`orcamento-${o.id}`), titulo, desc, faixa, classe: `escolha--orcamento escolha--nivel-${i + 1}${n ? '' : ' escolha--vazia'}` });
    }).join('')}</div>`;
  } else if (temPara && temOcasiao) {
    passo = 3;
    const tipos = tiposParaPresente(ctx.produtos, criterios);
    const total = tipos.reduce((soma, t) => soma + t.quantidade, 0);
    const foto = (prod) => {
      const f = prod && imagemPrincipal(prod);
      return f ? `<span class="escolha__foto"><img src="${esc(f.src)}" alt="" width="96" height="96" loading="lazy"></span>` : '';
    };
    html = `<p class="passo__num">Pergunta 3 de 4</p>
<h1 class="passo__titulo" tabindex="-1">${esc(texto(ctx.showroom, 'perguntaTipo'))}</h1>
<div class="escolhas escolhas--grade escolhas--tipos">
${escolha({ href: hrefPresentes(ate({ tipo: QUALQUER })), icone: icone('para-qualquer'), titulo: 'Tanto faz', desc: 'Mostrar todos os tipos', faixa: `${total} ${total === 1 ? 'opção' : 'opções'}`, classe: 'escolha--tanto-faz' })}
${tipos.map((t) => escolha({ href: hrefPresentes(ate({ tipo: t.categoria })), icone: foto(t.exemplo), titulo: CATEGORIAS[t.categoria].plural, faixa: `${t.quantidade} ${t.quantidade === 1 ? 'opção' : 'opções'}` })).join('')}
</div>`;
  } else if (temPara) {
    passo = 2;
    html = `<p class="passo__num">Pergunta 2 de 4</p>
<h1 class="passo__titulo" tabindex="-1">${esc(texto(ctx.showroom, 'perguntaOcasiao'))}</h1>
<div class="escolhas">${[...Object.entries(OCASIOES), [QUALQUER, 'Outra ocasião']].map(([k, v]) =>
      escolha({ href: hrefPresentes({ para: p.get('para'), ocasiao: k }), icone: icone(`ocasiao-${k}`), titulo: v, classe: 'escolha--linha' })).join('')}</div>`;
  } else {
    passo = 1;
    html = `<div class="assistente-banner">
  <img src="${esc(ctx.showroom.bannerAssistente ?? 'midia/banner/presente-desktop.webp')}" alt="" width="1920" height="1080" fetchpriority="high">
  <div class="assistente-banner__texto">
    <span class="assistente-banner__selo">${esc(texto(ctx.showroom, 'bannerSelo'))}</span>
    <p>${esc(texto(ctx.showroom, 'bannerTexto'))}</p>
  </div>
</div>
<p class="passo__num">Pergunta 1 de 4</p>
<h1 class="passo__titulo" tabindex="-1">${esc(texto(ctx.showroom, 'perguntaPara'))}</h1>
<div class="escolhas escolhas--grade">${[...Object.entries(DESTINATARIOS), [QUALQUER, 'Ainda não sei']].map(([k, v]) =>
      escolha({ href: hrefPresentes({ para: k }), icone: icone(`para-${k}`), titulo: v })).join('')}</div>`;
  }

  const voltar = {
    1: '#/',
    2: '#/presentes',
    3: hrefPresentes({ para: p.get('para') }),
    4: hrefPresentes({ para: p.get('para'), ocasiao: p.get('ocasiao') }),
    5: hrefPresentes(ate()),
  }[passo];
  const progresso = [0, 20, 40, 60, 80, 100][passo];
  const FIM = 5;

  return {
    titulo: passo === FIM ? 'Sugestões de presente' : 'Assistente de presentes',
    // Perguntas em modo foco (sem cabeçalho nem abas no celular); o resultado volta ao app normal.
    html: `<div class="passos" data-passo="${passo}"${passo < FIM ? ' data-modo-foco' : ''}>
  ${passo === FIM ? barraFim() : barra({ voltar, progresso, rotuloVoltar: passo === 1 ? 'Sair do assistente' : 'Voltar à pergunta anterior' })}
  <div class="passo">${html}</div>
</div>`,
  };
}
