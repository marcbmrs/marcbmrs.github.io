import { CASA, OCASIOES, PERIODOS } from './dados.js';
import { limita, dataValida, isoLocal, quando, convidados, mensagem, linkWhats } from './logica.js';

const $ = (id) => document.getElementById(id);
const palco = $('maquete'), painel = $('painel'), frase = $('frase'), tela = $('tela'), reserva = $('reserva');
const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pedido = { ocasiao: 'festa', pessoas: 40, acima: false, cafe: false, periodo: 'noite', data: '' };
const ocasiao = () => OCASIOES.find((o) => o.id === pedido.ocasiao);
const passos = [...painel.querySelectorAll('.passo')];
const telaLarga = matchMedia('(min-width:900px), (orientation:landscape) and (max-height:520px)');
let maq = null, aberto = false, estava = false, passo = 0;

/* ---------- maquete ---------- */
function mede() {
  if (!maq) return;
  const lado = telaLarga.matches;
  let m;
  if (aberto) m = lado ? { direita: painel.offsetWidth + 40, topo: 60 } : { baixo: painel.offsetHeight, topo: 70 };
  else m = lado ? { topo: 40, baixo: Math.min(150, innerHeight * 0.17) } : { baixo: frase.offsetHeight - 50, topo: 76 };
  maq.tamanho(palco.clientWidth, palco.clientHeight, m);
}
function arruma() {
  palco.dataset.luz = pedido.periodo;
  if (!maq) {
    if (!reserva.hidden) reserva.src = `assets/images/${aberto ? `montagem-${pedido.ocasiao}` : 'casa-entrada'}.webp`;
    return;
  }
  maq.luz(pedido.periodo); maq.abre(aberto);
  if (aberto) { maq.monta(ocasiao(), pedido.pessoas); maq.cafe(pedido.cafe); }
  maq.vai(aberto ? (passo === 2 && pedido.cafe ? 'cafe' : 'aberta') : 'entrada', aberto === estava ? 1700 : 3000);
  estava = aberto;
}
const pronta = import('./maquete.js').then(({ criaMaquete }) => {
  maq = criaMaquete(tela, { reduzido, leve: matchMedia('(pointer: coarse)').matches, aoDesenhar: () => palco.classList.add('viva') });
  mede(); arruma();
  const olho = new ResizeObserver(mede); olho.observe(palco); olho.observe(painel);
  new IntersectionObserver(([e]) => maq.visivel(e.isIntersecting)).observe(palco);
}).catch((e) => { // sem WebGL: as imagens prontas fazem o papel da maquete
  console.warn('Maquete indisponível', e);
  maq = null; palco.classList.add('sem3d', 'viva'); reserva.hidden = false; arruma();
});

/* ---------- passos ---------- */
function vaiPara(n, foco = true) {
  passo = n;
  for (const p of passos) p.hidden = +p.dataset.passo !== n;
  $('conta').textContent = n < 4 ? `${n + 1} de 4` : 'Resumo';
  $('barra').style.transform = `scaleX(${(n + 1) / 5})`;
  $('voltar').hidden = n === 0;
  $('seguir').hidden = n === 4; $('seguir').textContent = n === 3 ? 'Ver o resumo' : 'Continuar';
  $('gira').hidden = n !== 0 || !maq;
  if (n === 4) resume();
  painel.scrollTop = 0;
  arruma(); mede();
  if (foco) passos[n].querySelector('legend, h2').focus({ preventScroll: true });
}
function abre() {
  aberto = true; frase.hidden = true; painel.hidden = false; palco.classList.add('aberto'); vaiPara(0);
}
function fecha() {
  aberto = false; painel.hidden = true; frase.hidden = false; $('gira').hidden = true; palco.classList.remove('aberto');
  arruma(); mede(); $('abrir').focus({ preventScroll: true });
}
$('abrir').addEventListener('click', abre);
$('fechar').addEventListener('click', fecha);
$('voltar').addEventListener('click', () => vaiPara(passo - 1));
painel.addEventListener('submit', (e) => {
  e.preventDefault();
  if (passo < 3 || (passo === 3 && confereData())) vaiPara(passo + 1);
});

/* ---------- opções ---------- */
const botoes = (nome, lista, marcado) => lista.map((o) => `<label><input type="radio" name="${nome}" value="${o.id}"${o.id === marcado ? ' checked' : ''}><span>${o.nome}</span></label>`).join('');
// cartões de ocasião: a miniatura mostra o salão já arrumado para aquilo
$('ocasioes').innerHTML = OCASIOES.map((o) => `<label><input type="radio" name="ocasiao" value="${o.id}"${o.id === pedido.ocasiao ? ' checked' : ''}><span><img src="assets/images/cartao-${o.id}.webp" width="480" height="360" alt="">${o.nome}</span></label>`).join('');
$('periodos').innerHTML = botoes('periodo', PERIODOS, pedido.periodo);
function escolhe(id) {
  pedido.ocasiao = id;
  painel.elements.ocasiao.value = id; $('montagem').textContent = `${ocasiao().montagem}.`;
  arruma();
}
painel.addEventListener('change', ({ target: t }) => {
  if (t.name === 'ocasiao') escolhe(t.value);
  if (t.name === 'cafe') { pedido.cafe = t.value === 'sim'; arruma(); }
  if (t.name === 'periodo') { pedido.periodo = t.value; arruma(); }
});

/* ---------- pessoas ---------- */
function pessoas(n, acima = false) {
  pedido.pessoas = limita(n, CASA.capacidade); pedido.acima = acima;
  const faixa = $('pessoas');
  faixa.value = pedido.pessoas; $('acima').checked = acima;
  faixa.style.setProperty('--p', `${((pedido.pessoas - faixa.min) / (faixa.max - faixa.min)) * 100}%`);
  $('total').textContent = acima ? '100+' : pedido.pessoas;
  $('lotacao').textContent = acima ? 'A Casa divulga até 100. O pedido sai perguntando se é possível.' : 'Cada boneco é uma pessoa. A Casa divulga até 100.';
  arruma();
}
$('pessoas').addEventListener('input', (e) => pessoas(e.target.value));
$('menos').addEventListener('click', () => pessoas(pedido.pessoas - 5));
$('mais').addEventListener('click', () => pessoas(pedido.pessoas + 5));
$('acima').addEventListener('change', (e) => pessoas(e.target.checked ? CASA.capacidade : pedido.pessoas, e.target.checked));

/* ---------- data ---------- */
const campo = $('data');
campo.min = isoLocal(new Date());
function confereData() {
  const ruim = campo.validity.badInput || (campo.value !== '' && !dataValida(campo.value, new Date()));
  $('erro').textContent = ruim ? 'Essa data não vale. Escolhe de hoje em diante ou deixa em branco.' : '';
  campo.setAttribute('aria-invalid', ruim); pedido.data = ruim ? '' : campo.value;
  if (ruim) campo.focus();
  return !ruim;
}
campo.addEventListener('input', () => { $('erro').textContent = ''; campo.removeAttribute('aria-invalid'); });

/* ---------- resumo ---------- */
const PRONTO = $('retorno').textContent;
function resume() {
  const linhas = [
    ['Ocasião', ocasiao().nome], ['Convidados', pedido.acima ? 'Mais de 100' : convidados(pedido, CASA.capacidade)],
    ['Coffee break', pedido.cafe ? 'Sim' : 'Não'], ['Quando', quando(pedido)],
  ];
  $('lista').innerHTML = linhas.map(([a, b], n) => `<div><dt>${a}</dt><dd>${b[0].toUpperCase() + b.slice(1)}</dd><dd><button type="button" data-ir="${n}" aria-label="Mudar ${a.toLowerCase()}">Mudar</button></dd></div>`).join('');
  $('mensagem').textContent = mensagem(pedido, ocasiao(), CASA);
  $('retorno').textContent = PRONTO;
}
$('lista').addEventListener('click', (e) => { const n = e.target.dataset.ir; if (n) vaiPara(+n); });
$('copiar').addEventListener('click', async () => {
  const texto = mensagem(pedido, ocasiao(), CASA), link = linkWhats(CASA.whatsapp, texto);
  if (link) { open(link, '_blank', 'noopener'); $('retorno').textContent = 'Abrimos o WhatsApp da Casa. Confere a mensagem e toca em enviar.'; return; }
  try {
    await navigator.clipboard.writeText(texto);
    $('retorno').textContent = 'Pedido copiado. Cola no WhatsApp da Casa.';
  } catch {
    painel.querySelector('details').open = true; getSelection().selectAllChildren($('mensagem'));
    $('retorno').textContent = 'Não consegui copiar sozinho. A mensagem está selecionada aqui embaixo.';
  }
});

/* ---------- girar com o dedo; a página continua rolando na vertical ---------- */
let x0 = null;
tela.addEventListener('pointerdown', (e) => { x0 = e.clientX; tela.setPointerCapture(e.pointerId); });
tela.addEventListener('pointermove', (e) => {
  if (x0 === null || !maq) return;
  maq.gira((x0 - e.clientX) * 0.004); x0 = e.clientX; $('gira').classList.add('visto');
});
for (const t of ['pointerup', 'pointercancel']) tela.addEventListener(t, () => { x0 = null; });

/* ---------- trilho de montagens ---------- */
const sobe = () => { palco.scrollIntoView({ behavior: reduzido ? 'auto' : 'smooth' }); abre(); };
$('trilho').innerHTML = OCASIOES.map((o) => `<button type="button" data-oc="${o.id}"><img src="assets/images/montagem-${o.id}.webp" width="900" height="900" loading="lazy" alt=""><b>${o.nome}</b><span>${o.montagem}</span></button>`).join('');
$('trilho').addEventListener('click', (e) => { const b = e.target.closest('[data-oc]'); if (b) { sobe(); escolhe(b.dataset.oc); } });
$('denovo').addEventListener('click', (e) => { e.preventDefault(); sobe(); });
$('ao-salao').addEventListener('click', (e) => { e.preventDefault(); sobe(); });

escolhe(pedido.ocasiao); pessoas(pedido.pessoas);
// porta de serviço para gerar as imagens da página: só no computador de desenvolvimento
if (location.hostname === 'localhost') window.maquete = () => pronta.then(() => maq);
