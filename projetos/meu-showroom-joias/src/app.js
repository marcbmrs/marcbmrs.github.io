// Inicialização, rotas e eventos da demonstração (camada de navegador).
import { COLECOES, CONJUNTOS_SUGERIDOS, IMAGENS_DE_EXEMPLO } from './dados/acervo.js';
import { lojaPorId } from './lojas.js';
import { criarRepositorio, criarSelecao, ehPecaLocal, chavesDaLoja } from './dados/repositorio.js';
import { prepararContato, normalizarNumero, linkConversaGeral } from './dominio/whatsapp.js';
import { buscar } from './dominio/catalogo.js';
import { idsDosCodigos } from './dominio/codigos.js';
import { lerIdsDoConjunto, fraseCompartilhar, linkWhatsappCompartilhar } from './dominio/compartilhar.js';
import { elegivel, rotuloCampo } from './dominio/regras.js';
import { salvarFormulario, aplicarOperacao } from './estado/cadastro.js';
import { escaparHtml as esc } from './dominio/texto.js';
import * as inicio from './ui/paginas/inicio.js';
import * as inicioCora from './ui/paginas/inicio-cora.js';
import * as produtoCora from './ui/paginas/produto-cora.js';
import * as lista from './ui/paginas/lista.js';
import * as produto from './ui/paginas/produto.js';
import * as presentes from './ui/paginas/presentes.js';
import { abrirPresente, irParaPresente, revelarTodos } from './ui/revelar-presente.js';
import * as sobre from './ui/paginas/sobre.js';
import { prepararVoo, voarParaSacola } from './ui/voo-sacola.js';
import { renderSelecao, renderConjunto, htmlResultadoWhatsapp } from './ui/paginas/conjuntos.js';
import { renderLista as cadastroLista, renderFormulario as cadastroFormulario } from './ui/paginas/cadastro.js';

const armazenamento = (() => {
  try {
    const teste = '__teste__';
    window.localStorage.setItem(teste, teste);
    window.localStorage.removeItem(teste);
    return window.localStorage;
  } catch {
    const memoria = new Map();
    return { getItem: (k) => memoria.get(k) ?? null, setItem: (k, v) => memoria.set(k, String(v)), removeItem: (k) => memoria.delete(k) };
  }
})();

// A loja (vitrine) vem da página; o motor e o acervo são os mesmos para todas.
const LOJA = lojaPorId(document.body.dataset.loja);
const CHAVES = chavesDaLoja(LOJA.id);
const repo = criarRepositorio(armazenamento, undefined, { chave: CHAVES.alteracoes });
const selecao = criarSelecao(armazenamento, { chave: CHAVES.selecao });
const conteudo = document.getElementById('conteudo');
const avisos = document.getElementById('avisos');
let config = { whatsapp: null };
let recado = null; // mensagem exibida após a próxima renderização
let navegouInternamente = false;

function base() {
  return `${location.origin}${location.pathname}`;
}

function lerRota() {
  const hash = location.hash.replace(/^#\/?/, '');
  const [caminho, consulta = ''] = hash.split('?');
  const segmentos = caminho.split('/').filter(Boolean);
  return { segmentos, parametros: new URLSearchParams(consulta), nome: segmentos[0] ?? '' };
}

/** Links curtos: #/p/<código> vira a página da peça e #/c/<códigos> a do conjunto. */
function traduzirRotaCurta(rota, produtos) {
  if (rota.nome !== 'p' && rota.nome !== 'c') return rota;
  const codigos = lerIdsDoConjunto(rota.segmentos.slice(1).join('/'));
  const ids = idsDosCodigos(codigos, produtos);
  return rota.nome === 'p'
    ? { ...rota, nome: 'peca', segmentos: ['peca', ids[0] ?? ''] }
    : { ...rota, nome: 'conjunto', segmentos: ['conjunto', ids.join('.')] };
}

function contexto() {
  return {
    produtos: repo.listar(),
    showroom: LOJA,
    colecoes: COLECOES,
    conjuntosSugeridos: CONJUNTOS_SUGERIDOS,
    imagensExemplo: IMAGENS_DE_EXEMPLO,
    selecaoIds: selecao.ler(),
    base: base(),
    whatsappConfigurado: Boolean(normalizarNumero(config.whatsapp ?? '')),
    ehLocal: ehPecaLocal,
    possuiAlteracoes: repo.possuiAlteracoes(),
    caminhoMarca: 'marca/',
  };
}

const ROTAS = {
  '': LOJA.id === 'cora' ? inicioCora.render : inicio.render,
  pecas: lista.render,
  peca: LOJA.id === 'cora' ? produtoCora.render : produto.render,
  presentes: presentes.render,
  selecao: renderSelecao,
  conjunto: renderConjunto,
  sobre: sobre.render,
  'simulacao-cadastro': (ctx, rota) => (rota.segmentos[1] ? cadastroFormulario(ctx, rota) : cadastroLista(ctx)),
};

const MENU = { pecas: 'pecas', peca: 'pecas', presentes: 'presentes', selecao: 'selecao', conjunto: 'selecao', '': 'inicio' };

function atualizarMenu(rota) {
  const ativo = MENU[rota.nome];
  document.querySelectorAll('[data-menu]').forEach((a) => {
    if (a.dataset.menu === ativo) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  document.querySelectorAll('[data-aba]').forEach((a) => {
    if (a.dataset.aba === ativo) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const total = selecao.ler().length;
  for (const id of ['contador-selecao', 'contador-aba']) {
    const contador = document.getElementById(id);
    contador.textContent = String(total);
    contador.hidden = total === 0;
    contador.setAttribute('aria-label', `${total} ${total === 1 ? 'peça' : 'peças'}`);
  }
}

function renderizar({ manterRolagem = false, focar = true } = {}) {
  const ctx = contexto();
  const rota = traduzirRotaCurta(lerRota(), ctx.produtos);
  const fn = ROTAS[rota.nome];
  const pagina = fn
    ? fn(ctx, rota)
    : { titulo: 'Página não encontrada', html: '<div class="envoltorio generica"><h1 tabindex="-1">Página não encontrada</h1><a class="botao" href="#/">Voltar ao início</a></div>' };
  const y = window.scrollY;
  conteudo.innerHTML = pagina.html;
  document.title = `${pagina.titulo} · ${LOJA.nome} (demonstração)`;
  document.body.classList.toggle('modo-simulacao', rota.nome === 'simulacao-cadastro');
  document.body.dataset.rota = rota.nome || 'inicio';
  document.body.classList.toggle('modo-foco', Boolean(conteudo.querySelector('[data-modo-foco]')));
  atualizarMenu(rota);
  document.querySelectorAll('[data-compartilhar-nativo]').forEach((b) => { b.hidden = typeof navigator.share !== 'function'; });
  if (manterRolagem) window.scrollTo(0, y);
  else window.scrollTo(0, 0);
  if (focar && !manterRolagem) conteudo.querySelector('h1')?.focus({ preventScroll: true });
  if (recado) {
    const alvo = document.getElementById('retorno-cadastro');
    if (alvo) alvo.innerHTML = `<div class="aviso aviso--sucesso" role="status"><p>${esc(recado)}</p></div>`;
    else avisar(recado);
    recado = null;
  }
}

function avisar(texto) {
  const item = document.createElement('div');
  item.className = 'avisos__item';
  item.textContent = texto;
  avisos.append(item);
  setTimeout(() => item.remove(), 3200);
}

/** Retorno no próprio botão: dentro de uma folha aberta, o aviso flutuante ficaria por trás dela. */
function confirmarNoBotao(botao, texto) {
  if (!botao || botao.dataset.textoOriginal) return;
  botao.dataset.textoOriginal = botao.innerHTML;
  botao.textContent = `${texto} ✓`;
  setTimeout(() => { botao.innerHTML = botao.dataset.textoOriginal; delete botao.dataset.textoOriginal; }, 1800);
}

async function copiar(idAlvo, botao) {
  const campo = document.getElementById(idAlvo);
  if (!campo) return;
  try {
    await navigator.clipboard.writeText(campo.value);
    const texto = botao?.dataset.copiado ?? 'Copiado';
    if (botao?.closest('dialog[open]')) confirmarNoBotao(botao, texto);
    else avisar(`${texto}.`);
  } catch {
    campo.focus();
    campo.select();
    avisar('Selecionado. Use copiar do seu aparelho.');
  }
}

function enviarWhatsapp(botao) {
  // Revalida com os dados lidos agora (outra aba pode ter alterado o acervo local).
  const ids = lerIdsDoConjunto(botao.dataset.ids);
  const resultado = prepararContato(ids, repo.listar(), { nomeShowroom: LOJA.nome, base: base(), numero: config.whatsapp ?? '' });
  const destino = document.getElementById('resultado-whatsapp');
  if (destino) {
    destino.innerHTML = htmlResultadoWhatsapp(resultado);
    destino.querySelector('.aviso')?.setAttribute('tabindex', '-1');
    destino.querySelector('.aviso')?.focus();
  }
  if (resultado.url) window.open(resultado.url, '_blank', 'noopener,noreferrer');
}

function lerFormulario(form) {
  const dados = new FormData(form);
  return {
    nome: dados.get('nome'),
    descricao: dados.get('descricao'),
    preco: dados.get('preco'),
    categoria: dados.get('categoria'),
    estilo: dados.get('estilo'),
    tonalidade: dados.get('tonalidade'),
    foto: dados.get('foto'),
    ocasioes: dados.getAll('ocasioes'),
    destinatarios: dados.getAll('destinatarios'),
    porque: dados.get('porque'),
    referencia: dados.get('referencia'),
    fornecedor: dados.get('fornecedor'),
  };
}

const CAMPO_DO_ERRO = { nome: 'c-nome', descricao: 'c-descricao', preco: 'c-preco', categoria: 'c-categoria', foto: 'c-foto' };

function mostrarErrosCadastro(form, resultado) {
  form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
  const faltam = resultado.faltam ?? [];
  faltam.forEach((f) => document.getElementById(CAMPO_DO_ERRO[f])?.setAttribute('aria-invalid', 'true'));
  const caixa = document.getElementById('erros-cadastro');
  caixa.innerHTML = `<div class="aviso aviso--alerta" role="alert"><strong>${esc(resultado.erro)}</strong>${faltam.length ? `<ul>${faltam.map((f) => `<li><a href="#${CAMPO_DO_ERRO[f]}" data-acao="ir-para-campo" data-campo="${CAMPO_DO_ERRO[f]}">${esc(rotuloCampo(f))}</a></li>`).join('')}</ul>` : ''}</div>`;
  caixa.focus();
}

document.addEventListener('click', (evento) => {
  const alvo = evento.target.closest('[data-acao]');
  if (!alvo) return;
  const acao = alvo.dataset.acao;
  switch (acao) {
    case 'adicionar': {
      const p = repo.obter(alvo.dataset.id);
      if (!elegivel(p)) {
        avisar('Esta peça não está disponível agora.');
        renderizar({ manterRolagem: true });
        return;
      }
      const voo = prepararVoo(alvo);
      selecao.adicionar(p.id);
      avisar(`${p.nome} foi adicionada à sua seleção.`);
      renderizar({ manterRolagem: true });
      voarParaSacola(voo);
      break;
    }
    case 'abrir-presente':
      abrirPresente(alvo);
      break;
    case 'ir-presente':
      irParaPresente(alvo);
      break;
    case 'revelar-todas':
      revelarTodos(alvo);
      break;
    case 'remover':
      selecao.remover(alvo.dataset.id);
      renderizar({ manterRolagem: true });
      avisar('Peça removida da seleção.');
      break;
    case 'limpar-selecao':
      selecao.limpar();
      renderizar();
      break;
    case 'levar-para-selecao':
      lerIdsDoConjunto(alvo.dataset.ids).forEach((id) => { if (elegivel(repo.obter(id))) selecao.adicionar(id); });
      location.hash = '#/selecao';
      break;
    case 'alternar': {
      const painel = document.getElementById(alvo.dataset.alvo);
      if (!painel) return;
      painel.hidden = !painel.hidden;
      alvo.setAttribute('aria-expanded', String(!painel.hidden));
      if (!painel.hidden) painel.querySelector('input')?.focus();
      break;
    }
    case 'copiar':
      copiar(alvo.dataset.alvo, alvo);
      break;
    case 'compartilhar-nativo': {
      const texto = document.getElementById(alvo.dataset.alvo)?.value;
      navigator.share?.({ text: texto }).catch(() => {});
      break;
    }
    case 'outra-frase': {
      const painel = alvo.closest('.painel-leve');
      if (!painel) return;
      painel.dataset.indice = String(Number(painel.dataset.indice || 0) + 1);
      atualizarFraseCompartilhar(painel);
      break;
    }
    case 'compartilhar-whatsapp': {
      const texto = document.getElementById(alvo.dataset.alvo)?.value ?? '';
      window.open(linkWhatsappCompartilhar(texto), '_blank', 'noopener,noreferrer');
      break;
    }
    case 'whatsapp':
      enviarWhatsapp(alvo);
      break;
    case 'foto': {
      const img = document.getElementById('foto-principal');
      img.src = alvo.dataset.src;
      img.alt = alvo.dataset.alt;
      document.getElementById('legenda-foto').textContent = alvo.dataset.legenda;
      alvo.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === alvo)));
      break;
    }
    case 'ir-para-campo':
      evento.preventDefault();
      document.getElementById(alvo.dataset.campo)?.focus();
      break;
    case 'abrir-folha': {
      const folha = document.getElementById(alvo.dataset.alvo);
      folha?.showModal();
      break;
    }
    case 'fechar-folha':
      alvo.closest('dialog')?.close();
      break;
    case 'limpar-folha': {
      const form = alvo.closest('form');
      form.querySelectorAll('input[type="radio"][value=""]').forEach((r) => { r.checked = true; });
      atualizarContagemFolha(form);
      break;
    }
    case 'voltar':
      if (navegouInternamente && history.length > 1) {
        evento.preventDefault();
        history.back();
      }
      break;
    case 'conversar': {
      const url = linkConversaGeral(config.whatsapp ?? '', LOJA.nome);
      if (url) window.open(url, '_blank', 'noopener,noreferrer');
      else avisar('WhatsApp da loja não configurado nesta demonstração.');
      break;
    }
    case 'estado': {
      const r = aplicarOperacao(repo, alvo.dataset.id, alvo.dataset.op);
      recado = r.ok ? `${r.produto.nome || 'Peça'}: alteração aplicada. Veja o efeito no showroom.` : r.erro;
      renderizar({ manterRolagem: true, focar: false });
      break;
    }
    case 'restaurar':
      if (window.confirm('Restaurar os dados fictícios iniciais? As alterações feitas nesta simulação serão descartadas neste navegador.')) {
        repo.restaurar();
        recado = 'Dados fictícios iniciais restaurados.';
        location.hash = '#/simulacao-cadastro';
        renderizar();
      }
      break;
    default:
  }
});

document.addEventListener('submit', (evento) => {
  const form = evento.target.closest('[data-form]');
  if (!form) return;
  evento.preventDefault();
  if (form.dataset.form === 'filtros') {
    irParaFiltros(form);
  } else if (form.dataset.form === 'filtros-folha') {
    form.closest('dialog')?.close();
    location.hash = destinoFiltros(form);
  } else if (form.dataset.form === 'cadastro') {
    const intencao = evento.submitter?.value === 'publicar' ? 'publicar' : 'salvar';
    const confirmado = new FormData(form).get('confirmar') === '1';
    const r = salvarFormulario(repo, { id: form.dataset.id, valores: lerFormulario(form), intencao, confirmado });
    if (!r.ok) {
      mostrarErrosCadastro(form, r);
      return;
    }
    recado = intencao === 'publicar'
      ? `${r.produto.nome} foi publicada${elegivel(r.produto) ? ' e já aparece no showroom' : ', mas não está disponível; não aparece nas listas'}.`
      : `${r.produto.nome || 'Peça'} foi salva.`;
    location.hash = '#/simulacao-cadastro';
  }
});

function filtrosDoFormulario(form) {
  const dados = new FormData(form);
  return Object.fromEntries(lista.CAMPOS_FILTRO.map((c) => [c, String(dados.get(c) ?? '').trim()]));
}

function destinoFiltros(form) {
  return lista.hrefFiltros(filtrosDoFormulario(form));
}

function atualizarContagemFolha(form) {
  const n = buscar(repo.listar(), filtrosDoFormulario(form), COLECOES).length;
  const botao = form.querySelector('[data-contagem-folha]');
  if (botao) botao.textContent = n ? `Ver ${n} ${n === 1 ? 'peça' : 'peças'}` : 'Nenhuma peça';
}

function irParaFiltros(form) {
  const destino = destinoFiltros(form);
  if (location.hash !== destino) history.replaceState(null, '', destino);
  renderizar({ manterRolagem: true, focar: false });
  document.getElementById(document.activeElement?.id || '')?.focus?.();
}

function atualizarFraseCompartilhar(painel) {
  const destino = painel.querySelector('[data-destino-compartilhar]:checked')?.value;
  const campo = painel.querySelector('textarea');
  campo.value = fraseCompartilhar(destino, painel.dataset.link, Number(painel.dataset.indice || 0), { umaPeca: painel.hasAttribute('data-uma-peca') });
}

document.addEventListener('change', (evento) => {
  if (evento.target.matches('[data-destino-compartilhar]')) {
    const painel = evento.target.closest('.painel-leve');
    painel.dataset.indice = '0';
    atualizarFraseCompartilhar(painel);
    return;
  }
  const folha = evento.target.closest('[data-form="filtros-folha"]');
  if (folha) {
    atualizarContagemFolha(folha);
    return;
  }
  const form = evento.target.closest('[data-form="filtros"]');
  if (form && evento.target.tagName === 'SELECT') {
    const id = evento.target.id;
    irParaFiltros(form);
    document.getElementById(id)?.focus();
  }
});

window.addEventListener('hashchange', () => {
  navegouInternamente = true;
  renderizar();
});

// Folhas (dialog): tocar fora da folha fecha.
document.addEventListener('click', (evento) => {
  if (evento.target instanceof HTMLDialogElement && evento.target.open) evento.target.close();
});
window.addEventListener('storage', (e) => {
  if (e.key === CHAVES.alteracoes || e.key === CHAVES.selecao) renderizar({ manterRolagem: true, focar: false });
});

async function carregarConfig() {
  try {
    const resposta = await fetch('config.local.json', { cache: 'no-store' });
    if (resposta.ok) config = { ...config, ...(await resposta.json()) };
  } catch {
    // Sem configuração local: o WhatsApp fica explicado como não configurado.
  }
}

await carregarConfig();
renderizar({ focar: false });
