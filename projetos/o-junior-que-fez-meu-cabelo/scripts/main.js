// Interações da prévia. Regras puras em logica.js; pintura do J em pintura.js.
import * as L from './logica.js';
import { criarPintura } from './pintura.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cena = $('#cena'), palco = $('#palco'), jEl = $('#j'), jArte = $('.j-arte'), jImg = $('#j-img'), canvas = $('#j-cor');
const gota = $('#gota'), gotaCasa = $('.gota-casa'), dica = $('#dica'), outras = $('.outras-cores');
const folha = $('#folha'), titulo = $('#folha-titulo'), anuncio = $('#anuncio'), status = $('#status');
const vibra = (ms = 8) => { try { navigator.vibrate?.(ms); } catch {} };
const avisa = (t) => { anuncio.textContent = ''; requestAnimationFrame(() => (anuncio.textContent = t)); };

// ---------- estado único ----------
let E = L.estadoInicial();
try { E = L.lerGuardado(JSON.parse(sessionStorage.getItem('junior-estado') || 'null')); } catch {}
const memoria = { mensagemEditada: null, desejo: null, compararCom: 'chocolate', comparando: false, passo: 0, vista: 'cuticula' };
function muda(novo) { E = { ...E, ...novo }; try { sessionStorage.setItem('junior-estado', JSON.stringify(L.paraGuardar(E))); } catch {} desenhaContador(); }
function desenhaContador() {
  const n = L.escolhas(E).length, c = $('[data-contador]');
  c.textContent = n; c.hidden = !n;
  $('.barra-escolhas').setAttribute('aria-label', n ? `Minhas escolhas, ${n} guardada${n > 1 ? 's' : ''}` : 'Minhas escolhas');
}

// ---------- pintura do J ----------
let pintura = null;
const pronta = criarPintura(jImg, canvas).then((p) => {
  pintura = p;
  if (p && E.corTeste !== 'chocolate') { canvas.classList.add('ativo'); p.pintar(E.corTeste, 0.72, 0.08, { instantaneo: true }); }
  return p;
}).catch(() => null);
const nomeCor = (id) => L.cor(id).nome;
async function aplicarCor(id, rx, ry) {
  const p = await pronta;
  muda({ corTeste: id });
  desenhaCores();
  if (!p) { jImg.style.filter = id === 'chocolate' ? '' : 'saturate(1.4)'; return; }
  canvas.classList.add('ativo');
  status.textContent = id === 'chocolate' ? 'Cor original' : `Experimentando: ${nomeCor(id)}`;
  await p.pintar(id, rx, ry, { instantaneo: reduzido });
  avisa(id === 'chocolate' ? 'O J voltou ao chocolate original.' : `O J agora está em ${nomeCor(id).toLowerCase()}.`);
}

// ---------- abertura ----------
function terminaAbertura() {
  if (cena.classList.contains('pronta')) return;
  cena.classList.remove('abre', 'revela'); cena.classList.add('pronta');
  try { sessionStorage.setItem('junior-abertura', '1'); } catch {}
  setTimeout(posicionaGota, 1300); // depois que os objetos terminam de entrar
}
function abertura() {
  const vista = document.documentElement.classList.contains('abertura-vista');
  if (reduzido || vista || location.hash) { cena.classList.add('pronta'); posicionaGota(); setTimeout(posicionaGota, 1300); return; }
  cena.classList.add('abre');
  posicionaGota();
  requestAnimationFrame(() => $('.reflexo').classList.add('passa'));
  setTimeout(() => { if (cena.classList.contains('pronta')) return; cena.classList.add('revela'); cena.classList.remove('abre'); }, 1500);
  setTimeout(() => { terminaAbertura(); setTimeout(() => gota.classList.add('pulsa'), 700); }, 2500);
}
// qualquer interação já funciona durante a entrada
['pointerdown', 'keydown'].forEach((ev) => addEventListener(ev, () => { if (!cena.classList.contains('pronta')) terminaAbertura(); }, { capture: true }));

// ---------- gota: posição sob a ponta da pipeta ----------
function posicionaGota() {
  const pip = $('.obj[data-abre="cores"] .obj-arte'), pr = palco.getBoundingClientRect(), r = pip.getBoundingClientRect();
  // ponta medida no recorte da pipeta (0,193 × 0,952)
  const x = r.left + r.width * 0.2 - pr.left, y = r.top + r.height * 0.97 - pr.top + gota.offsetWidth * 0.3;
  palco.style.setProperty('--gx', x + 'px'); palco.style.setProperty('--gy', y + 'px');
}
addEventListener('resize', () => requestAnimationFrame(posicionaGota));
addEventListener('load', posicionaGota);
document.fonts?.ready.then(posicionaGota);
new ResizeObserver(() => requestAnimationFrame(posicionaGota)).observe(palco);

// ---------- gota: arrastar até o J ----------
let arraste = null, ignorarClique = false;
function pontoNoJ(cx, cy) {
  const r = jArte.getBoundingClientRect();
  return { rx: (cx - r.left) / r.width, ry: (cy - r.top) / r.height, dentro: cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom };
}
gota.addEventListener('pointerdown', (e) => {
  if (e.button > 0) return;
  gota.setPointerCapture(e.pointerId);
  arraste = { id: e.pointerId, x0: e.clientX, y0: e.clientY, moveu: false, pintou: false };
});
gota.addEventListener('pointermove', (e) => {
  if (!arraste || e.pointerId !== arraste.id || arraste.pintou) return;
  const dx = e.clientX - arraste.x0, dy = e.clientY - arraste.y0;
  if (!arraste.moveu && Math.hypot(dx, dy) < 6) return;
  arraste.moveu = true; gota.classList.add('arrastando'); dica.classList.add('some');
  gota.style.transform = `translate(${dx}px, ${dy}px)`;
  const p = pontoNoJ(e.clientX, e.clientY), sobre = p.dentro && pintura && pintura.temCabelo(p.rx, p.ry, 14);
  gota.classList.toggle('perto', !!sobre);
  if (sobre) { arraste.pintou = true; absorve(p.rx, p.ry); }
});
function soltar(e) {
  if (!arraste || e.pointerId !== arraste.id) return;
  const a = arraste; arraste = null;
  gota.classList.remove('arrastando', 'perto');
  if (a.moveu) {
    ignorarClique = true; setTimeout(() => (ignorarClique = false), 0);
    if (!a.pintou) volta();
  }
}
gota.addEventListener('pointerup', soltar);
gota.addEventListener('pointercancel', (e) => { if (arraste && e.pointerId === arraste.id) { const a = arraste; arraste = null; gota.classList.remove('arrastando', 'perto'); if (!a.pintou) volta(); } });
function volta() {
  gota.animate([{ transform: gota.style.transform || 'none' }, { transform: 'translate(0,0)' }], { duration: reduzido ? 1 : 420, easing: 'cubic-bezier(.3,1.4,.5,1)' });
  gota.style.transform = '';
}
function absorve(rx, ry) {
  vibra(14);
  gota.classList.add('absorvida');
  const id = E.corTeste === 'magenta' ? 'magenta' : 'magenta';
  aplicarCor(id, rx, ry).then(() => { outras.hidden = false; });
  setTimeout(() => { gota.style.transform = ''; gota.classList.remove('absorvida'); gota.classList.add('renasce'); setTimeout(() => gota.classList.remove('renasce'), 800); }, reduzido ? 50 : 1300);
}
// tocar ou Enter: reproduz o efeito e abre as cores
gota.addEventListener('click', (e) => {
  if (ignorarClique) { e.preventDefault(); return; }
  dica.classList.add('some');
  if (E.corTeste !== 'magenta') aplicarCor('magenta', 0.72, 0.08);
  abrir('cores');
});

// ---------- leve resposta do cabelo ao ponteiro ----------
if (!reduzido && matchMedia('(pointer: fine)').matches) {
  let raf = 0;
  palco.addEventListener('pointermove', (e) => {
    if (raf || document.body.classList.contains('cores-aberta')) return;
    raf = requestAnimationFrame(() => { raf = 0; const r = palco.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      jEl.style.transform = `translate(${nx * 5}px, ${ny * 3}px) rotate(${nx * 0.5}deg)`; });
  });
  palco.addEventListener('pointerleave', () => (jEl.style.transform = ''));
  jEl.style.transition = 'transform .8s cubic-bezier(.2,.7,.1,1)';
}

// ---------- pausa e economia ----------
const botaoPausa = $('[data-pausa]');
let pausadoPelaPessoa = false, foraDeVista = false;
const aplicaPausa = () => cena.classList.toggle('parada', pausadoPelaPessoa || foraDeVista || folha.open || document.hidden);
botaoPausa.addEventListener('click', () => {
  pausadoPelaPessoa = !pausadoPelaPessoa; botaoPausa.setAttribute('aria-pressed', pausadoPelaPessoa);
  $('.pausa-texto').textContent = pausadoPelaPessoa ? 'Retomar movimento' : 'Pausar movimento'; aplicaPausa();
});
document.addEventListener('visibilitychange', aplicaPausa);
new IntersectionObserver(([en]) => { foraDeVista = !en.isIntersecting; aplicaPausa(); }).observe(palco);

// ---------- folha (dialog) e âncoras ----------
let atual = null, origem = null, fechandoPorHistorico = false;
function mostraFerramenta(nome) {
  atual = nome;
  $$('.ferramenta').forEach((s) => (s.hidden = s.dataset.ferramenta !== nome));
  const sec = $(`.ferramenta[data-ferramenta="${nome}"]`);
  titulo.textContent = sec.dataset.titulo;
  folha.classList.toggle('cores', nome === 'cores');
  folha.classList.toggle('livro-aberto', nome === 'junior');
  document.body.classList.toggle('cores-aberta', nome === 'cores');
  desenha[nome]?.();
  $('.folha-corpo').scrollTop = 0;
}
function abrir(nome, { historico = 'push' } = {}) {
  if (!L.ferramentaDoHash(nome)) return;
  terminaAbertura();
  const jaAberta = folha.open;
  if (!jaAberta) origem = document.activeElement;
  const efeito = nome === 'fio' && !jaAberta && !reduzido ? microscopio() : Promise.resolve();
  efeito.then(() => {
    mostraFerramenta(nome);
    if (historico === 'push') { if (jaAberta) history.replaceState({ folha: history.state?.folha ?? true }, '', '#' + nome); else history.pushState({ folha: true }, '', '#' + nome); }
    if (!folha.open) folha.showModal();
    encaixaJ();
    aplicaPausa();
    const foco = $(`.ferramenta[data-ferramenta="${nome}"] [aria-pressed="true"], .ferramenta[data-ferramenta="${nome}"] button, .ferramenta[data-ferramenta="${nome}"] a`);
    if (foco && matchMedia('(pointer: fine)').matches) foco.focus({ preventScroll: true });
  });
}
// com as cores abertas, o J cabe inteiro no espaço livre acima da folha
function encaixaJ() {
  jArte.style.transform = ''; jArte.style.transformOrigin = '';
  if (atual !== 'cores') return;
  const caixa = $('.folha-caixa').getBoundingClientRect(), r = jEl.getBoundingClientRect(), largo = caixa.left > innerWidth * 0.3;
  if (largo) { // computador: folha ao lado, o J vai para a esquerda
    const livre = caixa.left - 24, s = Math.min(1, (innerHeight - 140) / r.height);
    jArte.style.transformOrigin = 'center'; jArte.style.transform = `translate(${(livre / 2) - (r.left + r.width / 2)}px, ${(innerHeight / 2) - (r.top + r.height / 2)}px) scale(${s})`; return;
  }
  const alto = caixa.top - 20, s = Math.min(1, (alto * 0.9) / r.height);
  jArte.style.transformOrigin = 'center';
  jArte.style.transform = `translate(${innerWidth / 2 - (r.left + r.width / 2)}px, ${alto / 2 + 10 - (r.top + r.height / 2)}px) scale(${s})`;
}
addEventListener('resize', () => { if (folha.open) requestAnimationFrame(encaixaJ); });
function microscopio() {
  const l = $('.lente'); l.classList.add('ativa');
  return new Promise((ok) => setTimeout(() => { ok(); setTimeout(() => l.classList.remove('ativa'), 300); }, 650));
}
function fechar() { if (folha.open) folha.close(); }
folha.addEventListener('close', () => {
  document.body.classList.remove('cores-aberta'); jArte.style.transform = ''; jArte.style.transformOrigin = '';
  if (memoria.comparando) { memoria.comparando = false; pintura?.mostrarAtual(); }
  aplicaPausa();
  if (!fechandoPorHistorico && L.ferramentaDoHash(location.hash)) {
    if (history.state?.folha) history.back();
    else history.replaceState(null, '', location.pathname + location.search);
  }
  fechandoPorHistorico = false;
  atual = null;
  (origem && document.contains(origem) ? origem : gota).focus?.({ preventScroll: true });
  origem = null;
});
addEventListener('popstate', () => {
  const n = L.ferramentaDoHash(location.hash);
  if (n) abrir(n, { historico: 'nenhum' });
  else if (folha.open) { fechandoPorHistorico = true; folha.close(); }
});
// tocar fora fecha
folha.addEventListener('click', (e) => { if (e.target === folha) fechar(); });
$('[data-fechar]').addEventListener('click', fechar);
// arrastar a pega para baixo fecha
(() => {
  const pega = $('.folha-pega'), caixa = $('.folha-caixa'); let y0 = null, dy = 0;
  pega.addEventListener('pointerdown', (e) => { y0 = e.clientY; dy = 0; pega.setPointerCapture(e.pointerId); caixa.style.transition = 'none'; });
  pega.addEventListener('pointermove', (e) => { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); caixa.style.transform = `translateY(${dy}px)`; });
  const fim = () => { if (y0 === null) return; y0 = null; caixa.style.transition = ''; caixa.style.transform = ''; if (dy > 90) fechar(); };
  pega.addEventListener('pointerup', fim); pega.addEventListener('pointercancel', fim);
})();
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-abre]'); if (!b) return;
  e.preventDefault(); vibra(); abrir(b.dataset.abre);
});

// ---------- conteúdo de cada ferramenta ----------
const desenha = {};
const chip = (rotulo, pressionado, extra = '') => `<button type="button" class="chip" aria-pressed="${pressionado}" ${extra}>${rotulo}</button>`;
const foto = (id, alt, larguras = [480, 800]) => `<picture><source type="image/avif" srcset="${larguras.map((w) => `assets/images/inspiracoes/insp-${id}-${w}w.avif ${w}w`).join(', ')}" sizes="(max-width: 600px) 80vw, 480px"><img src="assets/images/inspiracoes/insp-${id}-480w.webp" srcset="${larguras.map((w) => `assets/images/inspiracoes/insp-${id}-${w}w.webp ${w}w`).join(', ')}" sizes="(max-width: 600px) 80vw, 480px" width="800" height="1000" alt="${alt}" loading="lazy" decoding="async"></picture>`;

// cores
desenha.cores = () => {
  const box = $('[data-amostras]');
  box.innerHTML = L.CORES.map((c) => `<button type="button" class="amostra" data-cor="${c.id}" aria-pressed="${E.corTeste === c.id}" style="--c:${c.amostra}"><i aria-hidden="true"></i>${c.nome}</button>`).join('');
  $('[data-amostras-comparar]').innerHTML = L.CORES.map((c) => `<button type="button" class="amostra" data-comparar-cor="${c.id}" aria-pressed="${memoria.compararCom === c.id}" style="--c:${c.amostra}"><i aria-hidden="true"></i>${c.nome}</button>`).join('');
  $('[data-comparar]').hidden = !memoria.comparando;
  $('[data-acao="comparar"]').setAttribute('aria-pressed', memoria.comparando);
  desenhaCores();
  if (folha.open) requestAnimationFrame(encaixaJ);
};
function desenhaCores() {
  $$('[data-cor]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.cor === E.corTeste));
  const g = E.corGuardada, t = E.corTeste, el = $('[data-estado-cor]'); if (!el) return;
  if (t === 'chocolate') el.innerHTML = g && g !== 'chocolate' ? `Cor original. Guardada: <b>${nomeCor(g)}</b>.` : 'Cor original do J.';
  else if (g === t) el.innerHTML = `<b>${nomeCor(t)}</b> guardada nas tuas escolhas.`;
  else el.innerHTML = `Experimentando <b>${nomeCor(t)}</b>. Ainda não guardada.`;
  const bg = $('[data-acao="guardar-cor"]'); bg.disabled = t === 'chocolate' || g === t; bg.textContent = g === t && t !== 'chocolate' ? 'Cor guardada' : 'Guardar cor';
  $('[data-acao="original"]').disabled = t === 'chocolate';
}
$('[data-amostras]').addEventListener('click', (e) => { const b = e.target.closest('[data-cor]'); if (!b) return; vibra();
  if (memoria.comparando) { memoria.comparando = false; desenha.cores(); }
  aplicarCor(b.dataset.cor, 0.72, 0.08); });
$('[data-amostras-comparar]').addEventListener('click', (e) => { const b = e.target.closest('[data-comparar-cor]'); if (!b) return; memoria.compararCom = b.dataset.compararCor;
  $$('[data-comparar-cor]').forEach((x) => x.setAttribute('aria-pressed', x === b)); desenhaComparacao(); });
async function desenhaComparacao() {
  const p = await pronta; if (!p) return; canvas.classList.add('ativo');
  p.comparar(memoria.compararCom, E.corTeste, $('[data-divisor]').value / 100);
  status.textContent = `${nomeCor(memoria.compararCom)} | ${nomeCor(E.corTeste)}`;
}
$('[data-divisor]').addEventListener('input', desenhaComparacao);
$('[data-acao="comparar"]').addEventListener('click', async () => {
  memoria.comparando = !memoria.comparando;
  if (memoria.comparando && memoria.compararCom === E.corTeste) memoria.compararCom = E.corTeste === 'chocolate' ? 'magenta' : 'chocolate';
  desenha.cores();
  if (memoria.comparando) desenhaComparacao(); else { (await pronta)?.mostrarAtual(); status.textContent = E.corTeste === 'chocolate' ? '' : `Experimentando: ${nomeCor(E.corTeste)}`; }
});
$('[data-acao="guardar-cor"]').addEventListener('click', () => { muda({ corGuardada: E.corTeste }); desenhaCores(); vibra(12); avisa(`${nomeCor(E.corTeste)} guardada nas tuas escolhas.`); });
$('[data-acao="original"]').addEventListener('click', () => { if (memoria.comparando) { memoria.comparando = false; desenha.cores(); } aplicarCor('chocolate', 0.72, 0.08); });

// cortes e inspirações
function cartaoInspiracao(i, destaque) {
  const g = E.inspiracoes.includes(i.id);
  return `<figure class="insp${destaque ? ' destaque' : ''}" data-insp="${i.id}">
    <button type="button" class="foto" aria-label="Ver de perto: ${i.titulo}" aria-pressed="false">${foto(i.id.replace('camadas', 'camadas'), `Cabelo de costas: ${i.titulo.toLowerCase()} (simulação ilustrativa)`)}<span class="selo-ilustra">Simulação ilustrativa</span></button>
    <h4>${i.titulo}</h4><p>${i.muda}</p>
    <button type="button" class="botao" data-guardar-insp="${i.id}" aria-pressed="${g}">${g ? 'Inspiração guardada' : 'Guardar inspiração'}</button></figure>`;
}
desenha.cortes = () => {
  $('[data-desejos]').innerHTML = L.DESEJOS.map((d) => chip(d.nome, memoria.desejo === d.id, `data-desejo="${d.id}"`)).join('');
  const lista = memoria.desejo ? [...L.INSPIRACOES].sort((a, b) => (b.desejo === memoria.desejo) - (a.desejo === memoria.desejo)) : L.INSPIRACOES;
  $('[data-lista-cortes]').innerHTML = lista.map((i) => cartaoInspiracao(i, memoria.desejo === i.desejo)).join('');
};
desenha.inspiracoes = () => { $('[data-lista-inspiracoes]').innerHTML = L.INSPIRACOES.map((i) => cartaoInspiracao(i, false)).join(''); };
$('[data-desejos]').addEventListener('click', (e) => { const b = e.target.closest('[data-desejo]'); if (!b) return; memoria.desejo = memoria.desejo === b.dataset.desejo ? null : b.dataset.desejo; desenha.cortes(); vibra(); });
folha.addEventListener('click', (e) => {
  const g = e.target.closest('[data-guardar-insp]');
  if (g) { const id = g.dataset.guardarInsp, tem = E.inspiracoes.includes(id);
    muda({ inspiracoes: tem ? E.inspiracoes.filter((x) => x !== id) : [...E.inspiracoes, id] });
    $$(`[data-guardar-insp="${id}"]`).forEach((b) => { b.setAttribute('aria-pressed', !tem); b.textContent = tem ? 'Guardar inspiração' : 'Inspiração guardada'; });
    avisa(tem ? 'Inspiração removida.' : 'Inspiração guardada.'); vibra(12); return; }
  const f = e.target.closest('.foto');
  if (f) { // lupa: amplia no ponto tocado
    const img = $('img', f), r = f.getBoundingClientRect(), lupa = !f.classList.contains('lupa');
    if (lupa) img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100 || 50}% ${((e.clientY - r.top) / r.height) * 100 || 40}%`;
    f.classList.toggle('lupa', lupa); f.setAttribute('aria-pressed', lupa);
  }
});

// microscópio
const VISTAS = {
  cuticula: { px: '56%', py: '42%', texto: 'Por fora, o fio é coberto por escamas finas, sobrepostas como telhas: a cutícula. Quando elas estão fechadas e alinhadas, refletem mais luz e o cabelo parece mais brilhante.' },
  cortex: { px: '62%', py: '30%', texto: 'Embaixo da cutícula fica o córtex, feito de fibras de queratina. É ali que está o pigmento natural, a melanina, e é ali que a coloração age. Por isso a mesma cor pode ficar diferente em cada cabelo.' },
  ponta: { px: '58%', py: '42%', texto: 'Com atrito, calor e química, a cutícula da ponta se desgasta. Sem essa proteção, as fibras de dentro se separam e o fio se abre. Uma ponta aberta não volta a se fechar: é o corte que a remove.' },
};
desenha.fio = () => {
  const v = memoria.vista, d = VISTAS[v];
  $$('[data-vista]').forEach((b) => { const s = b.dataset.vista === v; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1; });
  $('#vista-fio').setAttribute('aria-labelledby', 'aba-' + v);
  $('[data-macro]').innerHTML = `<source type="image/avif" srcset="assets/images/fio/fio-${v}-480w.avif 480w, assets/images/fio/fio-${v}-800w.avif 800w" sizes="(max-width: 600px) 86vw, 360px"><img src="assets/images/fio/fio-${v}-480w.webp" srcset="assets/images/fio/fio-${v}-480w.webp 480w, assets/images/fio/fio-${v}-800w.webp 800w" sizes="(max-width: 600px) 86vw, 360px" width="800" height="800" alt="Ilustração ampliada do fio: ${$(`[data-vista="${v}"]`).textContent.toLowerCase()}" decoding="async">`;
  const p = $('[data-ponto]'); p.style.setProperty('--px', d.px); p.style.setProperty('--py', d.py); p.setAttribute('aria-expanded', 'false');
  $('#explica').hidden = true; $('[data-explica-texto]').textContent = d.texto;
  const q = $('[data-acao="perguntar"]'), tem = E.fio.includes(v); q.setAttribute('aria-pressed', tem); q.textContent = tem ? 'Pergunta guardada' : 'Quero perguntar sobre isso';
};
$('.abas').addEventListener('click', (e) => { const b = e.target.closest('[data-vista]'); if (!b) return; memoria.vista = b.dataset.vista; desenha.fio(); b.focus(); });
$('.abas').addEventListener('keydown', (e) => { const ord = ['cuticula', 'cortex', 'ponta'], i = ord.indexOf(memoria.vista);
  const n = e.key === 'ArrowRight' ? (i + 1) % 3 : e.key === 'ArrowLeft' ? (i + 2) % 3 : e.key === 'Home' ? 0 : e.key === 'End' ? 2 : -1;
  if (n < 0) return; e.preventDefault(); memoria.vista = ord[n]; desenha.fio(); $(`[data-vista="${ord[n]}"]`).focus(); });
$('[data-ponto]').addEventListener('click', (e) => { const ab = e.currentTarget.getAttribute('aria-expanded') !== 'true'; e.currentTarget.setAttribute('aria-expanded', ab); $('#explica').hidden = !ab; vibra(); });
$('[data-acao="perguntar"]').addEventListener('click', (e) => { const v = memoria.vista, tem = E.fio.includes(v);
  muda({ fio: tem ? E.fio.filter((x) => x !== v) : [...E.fio, v] }); e.currentTarget.setAttribute('aria-pressed', !tem); e.currentTarget.textContent = tem ? 'Quero perguntar sobre isso' : 'Pergunta guardada'; avisa(tem ? 'Pergunta removida.' : 'Pergunta guardada para a conversa.'); });

// frasco
let cuidadosRascunho = null;
const mistura = (ids) => { if (!ids.length) return 'transparent'; const c = ids.map((id) => L.CUIDADOS.find((x) => x.id === id).tom);
  return c.length === 1 ? c[0] : `linear-gradient(180deg, ${c.join(', ')})`; };
desenha.cuidados = () => {
  if (!cuidadosRascunho) cuidadosRascunho = [...E.cuidados];
  const cheio = cuidadosRascunho.length >= L.MAX_CUIDADOS;
  $('[data-cuidados]').innerHTML = L.CUIDADOS.map((c) => { const on = cuidadosRascunho.includes(c.id);
    return chip(`<i style="--c:${c.tom}" aria-hidden="true"></i>${c.nome}`, on, `data-cuidado="${c.id}" ${!on && cheio ? 'disabled' : ''}`); }).join('');
  const liq = $('[data-liquido]'); liq.style.setProperty('--liquido', mistura(cuidadosRascunho)); liq.style.setProperty('--lh', `${cuidadosRascunho.length * 15}%`);
  const resumo = L.resumoCuidados(cuidadosRascunho);
  $('[data-resultado-cuidado]').hidden = !resumo; $('[data-resumo-cuidado]').textContent = resumo;
  const igual = cuidadosRascunho.join() === E.cuidados.join(), b = $('[data-acao="guardar-cuidados"]');
  b.disabled = igual; b.textContent = igual && E.cuidados.length ? 'Objetivos guardados' : 'Guardar objetivos';
};
$('[data-cuidados]').addEventListener('click', (e) => { const b = e.target.closest('[data-cuidado]'); if (!b || b.disabled) return;
  const antes = cuidadosRascunho.length; cuidadosRascunho = L.alternarCuidado(cuidadosRascunho, b.dataset.cuidado);
  if (cuidadosRascunho.length > antes && !reduzido) { const g = $('[data-gota-frasco]'); g.style.setProperty('--gota-cor', L.CUIDADOS.find((x) => x.id === b.dataset.cuidado).tom); g.classList.remove('cai'); void g.offsetWidth; g.classList.add('cai'); }
  vibra(); desenha.cuidados(); });
$('[data-acao="guardar-cuidados"]').addEventListener('click', () => { muda({ cuidados: [...cuidadosRascunho] }); desenha.cuidados(); avisa('Objetivos de cuidado guardados.'); vibra(12); });

// livro
desenha.junior = () => paginaLivro(0);
function paginaLivro(n) {
  const l = $('[data-livro]'), largo = matchMedia('(min-width: 900px)').matches, total = largo ? 2 : 3;
  n = Math.max(0, Math.min(total - 1, n)); l.dataset.pagina = largo && n === 1 ? 2 : n;
  $('[data-livro-pos]').textContent = largo ? `${n === 0 ? '1–2' : '2–3'} de 3` : `${n + 1} de 3`;
  $('[data-acao="pagina-anterior"]').disabled = n === 0; $('[data-acao="pagina-seguinte"]').disabled = n === total - 1;
  l.dataset.n = n;
}
$('[data-acao="pagina-anterior"]').addEventListener('click', () => paginaLivro(+$('[data-livro]').dataset.n - 1));
$('[data-acao="pagina-seguinte"]').addEventListener('click', () => paginaLivro(+$('[data-livro]').dataset.n + 1));

// minhas escolhas
function listaEscolhas(alvo) {
  const l = L.escolhas(E);
  alvo.innerHTML = l.map((x) => `<li><span>${x.nome}</span><button type="button" data-remover="${x.tipo}:${x.id}" aria-label="Remover ${x.nome}">Remover</button></li>`).join('');
  return l.length;
}
desenha.escolhas = () => { const n = listaEscolhas($('[data-lista-escolhas]')); $('[data-vazio-escolhas]').hidden = !!n; };
folha.addEventListener('click', (e) => { const b = e.target.closest('[data-remover]'); if (!b) return;
  const [tipo, id] = b.dataset.remover.split(':'); muda(L.remover(E, tipo, id)); if (tipo === 'cuidados') cuidadosRascunho = null;
  avisa('Item removido.'); desenha[atual]?.(); });

// cadeira
const PASSOS = ['resumo', 'mudar', 'preservar', 'contar', 'mensagem'];
desenha.cadeira = () => { if (!PASSOS[memoria.passo]) memoria.passo = 0; passo(L.escolhas(E).length || memoria.passo ? memoria.passo : 1); };
function passo(n) {
  memoria.passo = n; const nome = PASSOS[n];
  $$('[data-passo]').forEach((p) => (p.hidden = p.dataset.passo !== nome));
  $('[data-progresso]').style.width = `${(n / (PASSOS.length - 1)) * 100}%`;
  $('[data-passo-texto]').textContent = nome === 'mensagem' ? 'Mensagem pronta' : nome === 'resumo' ? 'Tuas escolhas' : `Pergunta ${n} de 3 · opcional`;
  const v = $('[data-acao="passo-voltar"]'), s = $('[data-acao="passo-seguir"]');
  v.disabled = n === 0; s.hidden = nome === 'mensagem';
  s.textContent = nome === 'resumo' ? (L.escolhas(E).length ? 'Completar' : 'Começar') : nome === 'contar' ? 'Ver mensagem' : 'Continuar';
  if (nome === 'resumo') { const q = listaEscolhas($('[data-lista-escolhas-cadeira]')); $('[data-vazio-cadeira]').hidden = !!q;
    if (q && !$('[data-pular-mensagem]')) s.insertAdjacentHTML('beforebegin', '<button type="button" class="botao" data-pular-mensagem>Ver mensagem</button>');
    $('[data-pular-mensagem]')?.toggleAttribute('hidden', !q); }
  else $('[data-pular-mensagem]')?.setAttribute('hidden', '');
  if (nome === 'mudar') $('[data-mudar]').innerHTML = L.MUDAR.map((m) => chip(m.nome, E.mudar.includes(m.id), `data-mudar-id="${m.id}"`)).join('');
  if (nome === 'preservar') $('[data-preservar]').innerHTML = L.PRESERVAR.map((m) => chip(m.nome, E.preservar.includes(m.id), `data-preservar-id="${m.id}"`)).join('');
  if (nome === 'contar') { $('[data-texto]').value = E.texto; contagem(); }
  if (nome === 'mensagem') desenhaMensagem();
  $('.folha-corpo').scrollTop = 0;
}
function desenhaMensagem() {
  const t = memoria.mensagemEditada ?? L.montarMensagem(E);
  $('[data-mensagem]').value = t; $('[data-aviso-edicao]').hidden = memoria.mensagemEditada === null; atualizaLink();
}
const atualizaLink = () => { $('[data-whatsapp]').href = L.linkJunior($('[data-mensagem]').value); };
$('[data-mensagem]').addEventListener('input', (e) => { memoria.mensagemEditada = e.target.value; $('[data-aviso-edicao]').hidden = false; atualizaLink(); });
$('[data-acao="refazer"]').addEventListener('click', () => { memoria.mensagemEditada = null; desenhaMensagem(); });
const alterna = (lista, id, exclusivo) => (lista.includes(id) ? lista.filter((x) => x !== id) : exclusivo.includes(id) ? [id] : [...lista.filter((x) => !exclusivo.includes(x)), id]);
$('[data-mudar]').addEventListener('click', (e) => { const b = e.target.closest('[data-mudar-id]'); if (!b) return; muda({ mudar: alterna(E.mudar, b.dataset.mudarId, ['nao-sei']) }); memoria.mensagemEditada = null; passo(memoria.passo); vibra(); });
$('[data-preservar]').addEventListener('click', (e) => { const b = e.target.closest('[data-preservar-id]'); if (!b) return; muda({ preservar: alterna(E.preservar, b.dataset.preservarId, []) }); memoria.mensagemEditada = null; passo(memoria.passo); vibra(); });
const contagem = () => { $('[data-contagem]').textContent = `${$('[data-texto]').value.length} de ${L.LIMITE_TEXTO}`; };
$('[data-texto]').addEventListener('input', (e) => { E = { ...E, texto: e.target.value }; memoria.mensagemEditada = null; contagem(); }); // texto livre fica só na memória
$('[data-acao="passo-seguir"]').addEventListener('click', () => passo(Math.min(PASSOS.length - 1, memoria.passo + 1)));
$('[data-acao="passo-voltar"]').addEventListener('click', () => passo(Math.max(0, memoria.passo - 1)));
folha.addEventListener('click', (e) => { if (e.target.closest('[data-pular-mensagem]')) passo(PASSOS.length - 1); });
$('[data-acao="copiar"]').addEventListener('click', async (e) => {
  const t = $('[data-mensagem]').value, b = e.currentTarget;
  try { await navigator.clipboard.writeText(t); } catch { const a = $('[data-mensagem]'); a.select(); document.execCommand?.('copy'); }
  b.textContent = 'Texto copiado'; avisa('Mensagem copiada.'); setTimeout(() => (b.textContent = 'Copiar texto'), 2200);
});
$('[data-acao="limpar"]').addEventListener('click', () => {
  const cor = E.corTeste; E = { ...L.estadoInicial(), corTeste: cor }; muda({}); memoria.mensagemEditada = null; cuidadosRascunho = null; passo(0); avisa('Escolhas apagadas.');
});
$('[data-acao="voltar-cena"]').addEventListener('click', fechar);

// ---------- seções abaixo do J: entram ao rolar ----------
(() => {
  const itens = $$('.mais .secao > *');
  if (reduzido || !('IntersectionObserver' in window)) return;
  itens.forEach((el) => el.classList.add('revela-rolar'));
  const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('visivel'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
  itens.forEach((el) => io.observe(el));
})();

// ---------- vídeos: a nossa capa até o toque, depois o player do YouTube ali mesmo ----------
// Nada do YouTube carrega antes do toque; o player usa o domínio sem cookies.
document.addEventListener('click', (e) => {
  const a = e.target.closest('.trilho-videos a.video');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const id = new URL(a.href).searchParams.get('v');
  if (!/^[\w-]{11}$/.test(id)) return;
  e.preventDefault();
  const titulo = a.querySelector('.video-titulo').textContent;
  const caixa = document.createElement('div');
  caixa.className = 'video tocando';
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`;
  f.title = `Vídeo do Júnior: ${titulo}`;
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.allowFullscreen = true;
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  caixa.append(f);
  const li = a.parentElement;
  a.replaceWith(caixa);
  const link = document.createElement('a');
  link.className = 'video-fora'; link.href = a.href; link.target = '_blank'; link.rel = 'noopener';
  link.textContent = 'Abrir no YouTube';
  li.append(link);
  f.focus();
});

// ---------- início ----------
desenhaContador();
abertura();
const inicial = L.ferramentaDoHash(location.hash);
if (inicial) { history.replaceState({ folha: false }, '', location.href); abrir(inicial, { historico: 'nenhum' }); }
// expõe para os testes de navegador
window.__junior = { estado: () => E, memoria, pronta };

// Pontes científicas: animam só quando estão na tela.
(() => {
  const pontes = document.querySelectorAll('.ponte');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { pontes.forEach((p) => p.classList.add('ativa')); return; }
  const io = new IntersectionObserver((itens) => itens.forEach((i) => i.target.classList.toggle('ativa', i.isIntersecting)), { threshold: 0.35 });
  pontes.forEach((p) => io.observe(p));
})();
