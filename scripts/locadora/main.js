import { FONTES, carregarImagens, desenharFrente, desenharLombada, desenharVerso } from "./capas.js";
import { CORES } from "./paleta.js";

const raiz = document.documentElement;
const $ = (s, p = document) => p.querySelector(s);
const WHATS = "https://wa.me/5551980109047?text=";

const artigos = [...document.querySelectorAll(".fita")];
const palco = $("#palco"), pegar = $("#pegar"), virarBt = $("#virar"), canvas = $("#cena"), loja = $("#loja");
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

const limpar = (v) => String(v || "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 26).trim();

function lerFita(a) {
  const q = (s) => $(s, a).textContent.trim(), real = "real" in a.dataset, conceito = "conceito" in a.dataset, sua = a.dataset.id === "sua";
  return {
    id: a.dataset.id, nome: sua ? "" : q("h2"), genero: q(".genero"), sinopse: q(".sinopse"), codigo: a.dataset.codigo, real, conceito,
    ficha: [["Gênero", q(".genero")], ["Situação", real ? "No ar" : conceito ? "Conceito, não é o site oficial" : sua ? "Em breve" : "Demonstração"], ["Endereço", a.dataset.endereco || (sua ? "Você escolhe" : "Empresa fictícia")]],
  };
}

/* Sem 3D ou com falha no carregamento, a lista em HTML continua completa. */
function desistir() { raiz.classList.remove("tresd", "abrindo", "entrou"); }

/* A folha das fontes carrega sem travar a página; as capas precisam dela pronta. */
function folhaDeFontes() {
  const f = $("#fontes");
  if (!f || f.media !== "print") return Promise.resolve();
  return new Promise((ok) => { f.addEventListener("load", ok); f.addEventListener("error", ok); });
}

async function iniciar() {
  const dados = artigos.map(lerFita);
  const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const [{ criarCena }, imagens] = await Promise.all([
    import("./cena.js"),
    Promise.all(dados.map((d) => carregarImagens(d.id))),
    Promise.race([folhaDeFontes().then(() => Promise.all(FONTES.map((f) => document.fonts.load(f, "AÇãé")))), espera(3500)]).catch(() => {}),
  ]);
  dados.forEach((d, i) => { d.im = imagens[i]; d.frente = desenharFrente(d.id, d.im, d); d.lombada = desenharLombada(d.id, d); d.verso = desenharVerso(d.id, d.im, d); });

  const cena = criarCena(canvas, dados, { calmo, cores: CORES });
  const SUA = dados.findIndex((d) => d.id === "sua");
  let atual = 0;

  function medir() {
    const c = canvas.getBoundingClientRect(), p = palco.getBoundingClientRect();
    cena.medir({ W: c.width, H: c.height, palco: { x: p.left - c.left, y: p.top - c.top, w: p.width, h: p.height }, empilhado: getComputedStyle(loja).getPropertyValue("--empilhado").trim() === "1" });
  }

  /* O vídeo de cada site só é baixado quando a fita é virada pela primeira vez. */
  const semVideo = calmo || navigator.connection?.saveData, videos = [];
  let noVerso = false, naTela = true, tocando = null;
  function video(recomecar) {
    const quer = noVerso && naTela && !document.hidden && !semVideo && atual !== SUA;
    if (tocando && (!quer || tocando !== videos[atual])) { tocando.pause(); tocando = null; }
    if (!quer) return;
    let v = videos[atual];
    if (!v) {
      v = videos[atual] = document.createElement("video");
      v.muted = v.loop = v.playsInline = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
      v.src = `assets/media/verso-${dados[atual].id}.mp4`;
      cena.passarVideo(atual, v);
    } else if (recomecar && tocando !== v) v.currentTime = 0;
    tocando = v;
    v.play().catch(() => {}); /* Sem permissão ou sem rede, fica a imagem parada. */
  }

  const rotular = (verso) => { noVerso = verso; video(true); $("span", virarBt).textContent = verso ? "Ver a capa" : "Ver o verso"; $("#fichas").classList.toggle("verso", verso); };
  function mostrar(i) {
    atual = (i + artigos.length) % artigos.length;
    artigos.forEach((a, k) => a.classList.toggle("ativa", k === atual));
    pegar.setAttribute("aria-label", `Virar a fita ${$("h2", artigos[atual]).textContent}`);
    rotular(false);
  }
  const ir = (i) => { mostrar(i); cena.escolher(atual); };

  mostrar(0); medir(); cena.escolher(0);

  $("#ant").addEventListener("click", () => ir(atual - 1));
  $("#prox").addEventListener("click", () => ir(atual + 1));
  virarBt.addEventListener("click", () => rotular(cena.virar()));

  /* Segurar e girar; um toque curto vira a fita */
  let ult = null, andou = 0;
  pegar.addEventListener("pointerdown", (e) => { ult = { x: e.clientX, y: e.clientY }; andou = 0; pegar.setPointerCapture(e.pointerId); cena.segurar(); });
  pegar.addEventListener("pointermove", (e) => {
    if (!ult) return;
    const dx = e.clientX - ult.x, dy = e.clientY - ult.y; andou += Math.abs(dx) + Math.abs(dy);
    cena.arrastar(dx, e.pointerType === "mouse" ? dy : 0); ult = { x: e.clientX, y: e.clientY };
  });
  const largar = () => { if (!ult) return; ult = null; rotular(cena.soltar()); };
  pegar.addEventListener("pointerup", largar); pegar.addEventListener("pointercancel", largar);
  pegar.addEventListener("click", () => { if (andou < 8) rotular(cena.virar()); andou = 0; });
  pegar.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") ir(atual + 1); if (e.key === "ArrowLeft") ir(atual - 1); });

  /* Clicar em outra fita da estante */
  const noCanvas = (e) => { const c = canvas.getBoundingClientRect(); return cena.fitaEm(e.clientX - c.left, e.clientY - c.top); };
  canvas.addEventListener("click", (e) => { const i = noCanvas(e); if (i >= 0 && i !== atual) ir(i); });
  if (matchMedia("(hover: hover)").matches) {
    let pend = false;
    loja.addEventListener("pointermove", (e) => {
      cena.apontar((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
      if (e.target !== canvas || pend) return;
      pend = true; requestAnimationFrame(() => { pend = false; const i = noCanvas(e); canvas.style.cursor = i >= 0 && i !== atual ? "pointer" : ""; });
    });
  }

  /* A fita do visitante */
  const campo = $("#nome"), d = dados[SUA];
  let agenda = 0;
  const imprimir = () => {
    d.nome = limpar(campo.value);
    desenharFrente(d.id, d.im, d, d.frente); desenharLombada(d.id, d, d.lombada); desenharVerso(d.id, d.im, d, d.verso);
    cena.atualizar(SUA);
    $("#sua-nome").textContent = d.nome || "Seu negócio";
    document.dispatchEvent(new CustomEvent("nome-do-negocio", { detail: d.nome }));
    $("#sua-link").href = WHATS + encodeURIComponent(d.nome ? `Oi, Marcos! Fiz a capa da ${d.nome} na sua locadora e quero conversar sobre um site.` : "Oi, Marcos! Quero um site para o meu negócio.");
  };
  campo.addEventListener("input", () => { clearTimeout(agenda); agenda = setTimeout(imprimir, 90); if (atual !== SUA) ir(SUA); });
  $("#sua").addEventListener("submit", (e) => {
    e.preventDefault(); clearTimeout(agenda); imprimir();
    if (!limpar(campo.value)) { campo.focus(); if (atual !== SUA) ir(SUA); return; }
    if (atual !== SUA) ir(SUA);
    campo.blur();
    palco.scrollIntoView({ block: "center", behavior: calmo ? "auto" : "smooth" });
  });

  const refazer = () => medir();
  const obs = new ResizeObserver(refazer); obs.observe(loja); obs.observe(palco);
  addEventListener("orientationchange", refazer);

  /* Só desenha quando a loja está na tela */
  const decidir = () => { cena.ligar(naTela && !document.hidden); video(false); };
  new IntersectionObserver(([e]) => { naTela = e.isIntersecting; decidir(); }).observe(loja);
  document.addEventListener("visibilitychange", decidir);

  const entrar = () => { raiz.classList.remove("abrindo"); raiz.classList.add("entrou"); try { sessionStorage.setItem("locadora-aberta", "1"); } catch {} };
  const abrir = () => { scrollTo(0, 0); raiz.classList.remove("entrou"); raiz.classList.add("abrindo"); medir(); cena.abrir(entrar); };
  $("#pular-abertura").addEventListener("click", () => cena.pular());
  addEventListener("keydown", (e) => { if (e.key === "Escape" && raiz.classList.contains("abrindo")) cena.pular(); });
  $("#rever").addEventListener("click", abrir);

  cena.preparar();
  const abrindo = raiz.classList.contains("abrindo");
  if (abrindo) abrir(); else cena.pronta();
  const aparecer = () => { raiz.classList.add("pronta"); if (!abrindo) entrar(); };
  /* Chegou direto em outra seção: a loja já fica pronta para quando a pessoa subir. */
  if (!abrindo && loja.getBoundingClientRect().bottom <= 0) aparecer(); else cena.aquecer(aparecer);
  decidir();
}

if (raiz.classList.contains("tresd")) iniciar().catch((e) => { console.error(e); desistir(); });
