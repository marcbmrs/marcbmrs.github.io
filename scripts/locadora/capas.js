/* Capas das fitas: frente, lombada e verso desenhados em canvas.
   Cada capa é um cartaz próprio; os textos vêm do HTML da página. */

export const FRENTE = { w: 640, h: 1096 };
export const LOMBADA = { w: 164, h: 1096 };

const P = "projetos/";
const M = "projetos/modelos-de-sites/assets/images/";
const HOME = "assets/images/";

const MARCA = new Path2D("M43 112V56c0-5.5 6.7-8.2 10.5-4.3L82 80l28.5-28.3C114.3 47.8 121 50.5 121 56v38c0 2.7-1.1 5.2-3 7.1l-25.5 24.9");

export const FONTES = ['400 40px "Anton"', 'italic 900 40px "Exo 2"', '400 40px "Italiana"', '400 40px "Alfa Slab One"', '700 40px "Oleo Script"', 'italic 400 40px "DM Serif Display"', '400 40px "Ultra"', '600 40px "Marcellus"', '800 40px "Manrope"', '600 40px "Inter"', '400 40px "Tilt Neon"'];

const IMAGENS = {
  "ct-imperio": { foto: P + "ct-imperio/assets/images/hero_img-1280w.webp", verso: HOME + "trabalho-ct-imperio-480w.webp" },
  "despachante-vicente": { foto: "assets/images/capa-carro-vicente-768w.webp", verso: HOME + "trabalho-despachante-vicente-480w.webp" },
  "dmb-psicologia": { foto: P + "dmb-psicologia/assets/images/daniela-hero-1156w.webp", selo: P + "dmb-psicologia/assets/images/logo-dmb-transparente-640w.webp", verso: HOME + "trabalho-dmb-psicologia-480w.webp" },
  "renan-reformas": { foto: P + "renan-reformas/assets/images/estrutura-laje-640w.webp", verso: HOME + "trabalho-renan-reformas-480w.webp" },
  "astro-burger": { foto: P + "astro-burger/assets/images/sagitariano/montado.webp", selo: P + "astro-burger/assets/images/logo-astro-burger.webp", verso: HOME + "verso-astro-burger-480w.webp" },
  "sabor-da-vila": { foto: M + "restaurante-hero-800w.webp", verso: "assets/images/verso-restaurante-480w.webp" },
  "barbearia-norte": { foto: M + "barbearia-hero-800w.webp", verso: "assets/images/verso-barbearia-480w.webp" },
  "marcenaria-vale": { foto: M + "marcenaria-hero-800w.webp", verso: "assets/images/verso-marcenaria-480w.webp" },
};

const COR = {
  "ct-imperio": { fundo: "#14120a", tinta: "#F5C431", fonte: '400 {}px "Anton"' },
  "despachante-vicente": { fundo: "#eef4f8", tinta: "#1f4f9c", fonte: 'italic 900 {}px "Exo 2"' },
  "dmb-psicologia": { fundo: "#06301f", tinta: "#e3c58a", fonte: '400 {}px "Italiana"' },
  "renan-reformas": { fundo: "#241309", tinta: "#FFB648", fonte: '400 {}px "Alfa Slab One"' },
  "astro-burger": { fundo: "#1a0509", tinta: "#ffc72c", fonte: '700 {}px "Oleo Script"' },
  "sabor-da-vila": { fundo: "#3a1206", tinta: "#ffe3c2", fonte: 'italic 400 {}px "DM Serif Display"' },
  "barbearia-norte": { fundo: "#121011", tinta: "#f3ece2", fonte: '400 {}px "Ultra"' },
  "marcenaria-vale": { fundo: "#26301f", tinta: "#f6ead6", fonte: '400 {}px "Marcellus"' },
  "sua": { fundo: "#2563EB", tinta: "#ffffff", fonte: '400 {}px "Anton"' },
};

const carregar = (src) => new Promise((ok) => {
  const i = new Image();
  i.onload = () => ok(i);
  i.onerror = () => ok(null);
  i.src = src;
});

export async function carregarImagens(id) {
  const def = IMAGENS[id] || {};
  const pares = await Promise.all(Object.entries(def).map(async ([k, src]) => [k, await carregar(src)]));
  return Object.fromEntries(pares);
}

const tela = ({ w, h }) => {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return c;
};

/* Encaixa a imagem cobrindo a área; fx/fy escolhem o ponto de interesse. */
function cobrir(g, img, x, y, w, h, fx = .5, fy = .5, zoom = 1) {
  if (!img) return;
  const e = Math.max(w / img.naturalWidth, h / img.naturalHeight) * zoom;
  const sw = w / e, sh = h / e;
  g.drawImage(img, (img.naturalWidth - sw) * fx, (img.naturalHeight - sh) * fy, sw, sh, x, y, w, h);
}

function ajustar(g, fonte, texto, larg, max, min = 18) {
  let t = max;
  g.font = fonte.replace("{}", t);
  const m = g.measureText(texto).width;
  if (m > larg) t = Math.max(min, Math.floor(t * larg / m));
  g.font = fonte.replace("{}", t);
  return t;
}

function quebrar(g, texto, larg) {
  const linhas = [];
  let l = "";
  for (const p of texto.split(" ")) {
    const t = l ? l + " " + p : p;
    if (g.measureText(t).width > larg && l) { linhas.push(l); l = p; } else l = t;
  }
  if (l) linhas.push(l);
  return linhas;
}

function degrade(g, y0, y1, cor, a0, a1, w = FRENTE.w) {
  const d = g.createLinearGradient(0, y0, 0, y1);
  const rgb = [1, 3, 5].map((i) => parseInt(cor.slice(i, i + 2), 16)).join(",");
  d.addColorStop(0, `rgba(${rgb},${a0})`);
  d.addColorStop(1, `rgba(${rgb},${a1})`);
  g.fillStyle = d;
  g.fillRect(0, Math.min(y0, y1), w, Math.abs(y1 - y0));
}

function marca(g, x, y, larg, cor, ponto = "#14B8A6") {
  g.save();
  g.translate(x, y);
  g.scale(larg / 116, larg / 116);
  g.translate(-22, -36);
  g.strokeStyle = cor; g.lineWidth = 15; g.lineCap = "round"; g.lineJoin = "round";
  g.stroke(MARCA);
  g.fillStyle = ponto;
  g.beginPath(); g.arc(43, 117, 9, 0, 7); g.fill();
  g.restore();
}

/* Adesivo redondo colado meio torto, como o da locadora do bairro. */
function adesivo(g, x, y, r, linhas, fundo, tinta, giro = -.2) {
  g.save();
  g.translate(x, y); g.rotate(giro);
  g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 12; g.shadowOffsetY = 4;
  g.fillStyle = fundo;
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.shadowColor = "transparent";
  g.strokeStyle = tinta; g.lineWidth = 3;
  g.beginPath(); g.arc(0, 0, r - 8, 0, 7); g.stroke();
  g.fillStyle = tinta; g.textAlign = "center"; g.textBaseline = "middle";
  const maior = Math.max(...linhas.map((l) => { g.font = '800 100px "Manrope"'; return g.measureText(l).width; }));
  const t = Math.min(r * .62, (r * 1.52) / maior * 100);
  g.font = `800 ${t}px "Manrope"`;
  linhas.forEach((l, i) => g.fillText(l, 0, (i - (linhas.length - 1) / 2) * t * 1.02 + 2));
  g.restore();
}

const arte = {
  "ct-imperio"(g, im, d) {
    const { w, h } = FRENTE;
    cobrir(g, im.foto, 0, 330, w, 766, .5, .1);
    degrade(g, 330, 470, "#14120a", 1, 0);
    degrade(g, 860, h, "#14120a", 0, .95);
    g.fillStyle = "#F5C431"; g.fillRect(0, 0, w, 16);
    g.textAlign = "center"; g.textBaseline = "alphabetic";
    ajustar(g, d.fonte, "CT IMPÉRIO", 560, 300);
    g.fillText("CT IMPÉRIO", w / 2, 250);
    g.font = '800 50px "Manrope"'; g.fillStyle = "#fff";
    espacado(g, "FITNESS", w / 2, 330, 22);
    g.font = '800 34px "Manrope"';
    g.fillText("Equipamentos de elite.", w / 2, 1010);
  },
  "despachante-vicente"(g, im, d) {
    const { w, h } = FRENTE;
    g.save();
    g.translate(0, 760); g.transform(1, -.42, 0, 1, 0, 0);
    ["#1f4f9c", "#2b6fc0", "#1e9ed8", "#5cc9ec"].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 62 - 20, w, 48); });
    g.fillStyle = "#1f4f9c"; g.fillRect(0, 240, w, 700);
    g.restore();
    g.save();
    g.beginPath(); g.moveTo(0, 430); g.lineTo(w, 330); g.lineTo(w, 800); g.lineTo(0, 900); g.closePath(); g.clip();
    cobrir(g, im.foto, 0, 330, w, 570, .45, .62, 1.08);
    g.restore();
    g.strokeStyle = "#fff"; g.lineWidth = 12;
    g.beginPath(); g.moveTo(-10, 431); g.lineTo(w + 10, 329); g.moveTo(-10, 901); g.lineTo(w + 10, 799); g.stroke();
    g.fillStyle = "#1e9ed8"; g.textAlign = "left"; g.textBaseline = "alphabetic";
    ajustar(g, d.fonte, "DESPACHANTE", 560, 120); g.fillText("DESPACHANTE", 36, 150);
    g.fillStyle = "#1f4f9c";
    ajustar(g, d.fonte, "VICENTE", 560, 220); g.fillText("VICENTE", 32, 300);
    g.fillStyle = "#fff"; g.font = '800 38px "Manrope"'; g.textAlign = "right";
    g.fillText("A documentação do seu", w - 34, 976); g.fillText("veículo em boas mãos.", w - 34, 1024);
  },
  "dmb-psicologia"(g, im) {
    const { w, h } = FRENTE;
    g.fillStyle = "#dfe1e4"; g.fillRect(0, 0, w, h);
    cobrir(g, im.foto, 0, 0, w, 884, .5, 0);
    degrade(g, 560, 800, "#06301f", 0, 1);
    g.fillStyle = "#06301f"; g.fillRect(0, 799, w, h - 799);
    if (im.selo) g.drawImage(im.selo, 92, 640, 456, 228);
    g.fillStyle = "#e3c58a"; g.textAlign = "center"; g.textBaseline = "alphabetic";
    g.font = '400 62px "Italiana"'; espacado(g, "PSICOLOGIA", w / 2, 930, 9);
    g.fillStyle = "#fff"; g.font = '600 29px "Inter"';
    g.fillText("Para momentos que pedem escuta.", w / 2, 1004);
  },
  "renan-reformas"(g, im, d) {
    const { w, h } = FRENTE;
    cobrir(g, im.foto, 0, 0, w, h, .62, .4);
    degrade(g, 0, 190, "#241309", .55, 0);
    degrade(g, 480, 1000, "#241309", 0, .97);
    g.fillStyle = "#241309"; g.fillRect(0, 999, w, 97);
    g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillStyle = "#FFB648";
    ajustar(g, d.fonte, "RENAN", 568, 230); g.fillText("RENAN", 34, 850);
    g.fillStyle = "#fff";
    ajustar(g, d.fonte, "REFORMAS", 568, 200); g.fillText("REFORMAS", 36, 958);
    g.font = '800 36px "Manrope"'; g.fillStyle = "#FFB648"; g.fillText("Da fundação ao acabamento.", 38, 1024);
  },
  "astro-burger"(g, im) {
    const { w, h } = FRENTE;
    const ceu = g.createRadialGradient(w / 2, 640, 40, w / 2, 640, 620);
    ceu.addColorStop(0, "#7a1420"); ceu.addColorStop(.6, "#3a0a12"); ceu.addColorStop(1, "#1a0509");
    g.fillStyle = ceu; g.fillRect(0, 0, w, h);
    g.fillStyle = "#ffe9c4";
    for (let i = 0, n = 7; i < 70; i++) { n = (n * 73 + 41) % 9973; const x = n % w; n = (n * 73 + 41) % 9973; g.beginPath(); g.arc(x, n % (h - 60), 1.2 + (n % 3) * .8, 0, 7); g.fill(); }
    /* A órbita passa por trás do lanche e volta pela frente. */
    const orbita = (de, ate) => { g.save(); g.translate(w / 2, 690); g.rotate(-.24); g.strokeStyle = "#ffc72c"; g.lineWidth = 15; g.shadowColor = "#ff9a1c"; g.shadowBlur = 26; g.beginPath(); g.ellipse(0, 0, 296, 92, 0, de, ate); g.stroke(); g.restore(); };
    orbita(Math.PI, 2 * Math.PI);
    if (im.foto) { const lw = 500, lh = lw * im.foto.naturalHeight / im.foto.naturalWidth; g.drawImage(im.foto, (w - lw) / 2, 668 - lh / 2, lw, lh); }
    orbita(.06, Math.PI - .06);
    if (im.selo) g.drawImage(im.selo, w / 2 - 180, 26, 360, 360 * im.selo.naturalHeight / im.selo.naturalWidth);
    g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = "#ffe9c4";
    g.font = '800 42px "Manrope"'; g.fillText("Qual é o teu signo?", w / 2, 1010);
  },
  "sabor-da-vila"(g, im, d) {
    const { w, h } = FRENTE;
    cobrir(g, im.foto, 0, 0, w, h, .5, .5);
    degrade(g, 0, 420, "#3a1206", .92, 0);
    degrade(g, 840, h, "#3a1206", 0, .9);
    g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = "#ffe3c2";
    g.font = 'italic 400 170px "DM Serif Display"'; g.fillText("Sabor", w / 2, 190);
    g.font = 'italic 400 128px "DM Serif Display"'; g.fillText("da Vila", w / 2 + 30, 305);
    g.font = '600 34px "Inter"'; g.fillText("A massa sai da nossa mão.", w / 2, 1012);
  },
  "barbearia-norte"(g, im) {
    const { w, h } = FRENTE;
    cobrir(g, im.foto, 0, 0, w, h, .5, .3);
    g.globalCompositeOperation = "multiply"; g.fillStyle = "#c9a3a0"; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "source-over";
    degrade(g, 640, h, "#121011", 0, .96);
    g.save(); g.translate(0, 700); g.rotate(-.06);
    g.fillStyle = "#a8162c"; g.fillRect(-30, 0, 720, 148);
    g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "alphabetic";
    ajustar(g, '400 {}px "Ultra"', "BARBEARIA", 560, 130); g.fillText("BARBEARIA", 322, 104);
    g.restore();
    g.fillStyle = "#f3ece2"; g.textAlign = "center";
    ajustar(g, '400 {}px "Ultra"', "NORTE", 470, 170); g.fillText("NORTE", w / 2, 960);
    g.font = '800 36px "Manrope"'; g.fillText("Na régua. No horário.", w / 2, 1024);
  },
  "marcenaria-vale"(g, im, d) {
    const { w, h } = FRENTE;
    cobrir(g, im.foto, 0, 300, w, 796, .5, .62);
    g.fillStyle = "#26301f"; g.fillRect(0, 0, w, 372);
    g.fillStyle = "#c98a4b"; g.fillRect(0, 372, w, 10);
    g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillStyle = "#f6ead6";
    ajustar(g, d.fonte, "Marcenaria", 560, 150); g.fillText("Marcenaria", 38, 168);
    g.font = '400 168px "Marcellus"'; g.fillText("Vale", 34, 322);
    degrade(g, 900, h, "#26301f", 0, .92);
    g.fillStyle = "#f6ead6"; g.font = '600 34px "Inter"'; g.fillText("Móveis para cada canto da casa.", 38, 1014);
  },
  "sua"(g, im, d, dados) {
    const { w, h } = FRENTE;
    g.fillStyle = "#2563EB"; g.fillRect(0, 0, w, h);
    g.save(); g.translate(w / 2, 1180);
    for (let i = 0; i < 16; i++) {
      g.fillStyle = i % 2 ? "#1d52cc" : "#2f6ff5";
      g.beginPath(); g.moveTo(0, 0);
      g.arc(0, 0, 1400, -Math.PI + (i / 16) * Math.PI, -Math.PI + ((i + 1) / 16) * Math.PI); g.fill();
    }
    g.restore();
    /* Letreiro de cinema */
    g.fillStyle = "#0B1F3A"; g.beginPath(); g.roundRect(34, 250, w - 68, 560, 26); g.fill();
    for (let i = 0; i < 46; i++) {
      const per = 2 * (w - 108) + 2 * 520, q = (i / 46) * per;
      let x, y;
      if (q < w - 108) { x = 54 + q; y = 270; } else if (q < w - 108 + 520) { x = w - 54; y = 270 + q - (w - 108); }
      else if (q < 2 * (w - 108) + 520) { x = w - 54 - (q - (w - 108) - 520); y = 790; } else { x = 54; y = 790 - (q - 2 * (w - 108) - 520); }
      g.fillStyle = i % 2 ? "#fff" : "#5eead4"; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill();
    }
    g.textAlign = "center"; g.textBaseline = "alphabetic";
    g.fillStyle = "#5eead4"; g.font = '800 34px "Manrope"'; g.fillText("Em cartaz", w / 2, 348);
    const nome = (dados.nome || "Seu negócio aqui").toLocaleUpperCase("pt-BR");
    let t = 190, linhas;
    do {
      t -= 6; g.font = d.fonte.replace("{}", t); linhas = quebrar(g, nome, 490);
    } while (t > 44 && (linhas.length * t * 1.12 > 370 || linhas.some((l) => g.measureText(l).width > 490)));
    g.fillStyle = "#fff";
    const alt = t * 1.12, topo = 580 - (linhas.length * alt) / 2 + t * .86;
    linhas.forEach((l, i) => g.fillText(l, w / 2, topo + i * alt));
    marca(g, w / 2 - 62, 92, 124, "#fff", "#5eead4");
    g.fillStyle = "#fff"; g.font = '800 46px "Manrope"';
    g.fillText("Um site para", w / 2, 900); g.fillText("ser escolhido.", w / 2, 956);
  },
};

function espacado(g, texto, x, y, esp) {
  const larg = [...texto].reduce((s, c) => s + g.measureText(c).width + esp, -esp);
  const al = g.textAlign; g.textAlign = "left";
  let px = x - larg / 2;
  for (const c of texto) { g.fillText(c, px, y); px += g.measureText(c).width + esp; }
  g.textAlign = al;
}

export function desenharFrente(id, im, dados, c = tela(FRENTE)) {
  const g = c.getContext("2d"), d = COR[id], { w, h } = FRENTE;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = d.fundo; g.fillRect(0, 0, w, h);
  arte[id](g, im, d, dados);
  if (dados.real) adesivo(g, w - 84, id === "ct-imperio" ? 430 : id === "despachante-vicente" ? 400 : 96, 66, ["NO", "AR"], "#14B8A6", "#06182c", -.16);
  if (dados.conceito) adesivo(g, w - 80, 90, 66, ["CONCEITO"], "#ffc72c", "#2a0a0e", .14);
  g.textAlign = "left"; g.textBaseline = "middle"; g.font = '600 21px "Inter"';
  g.fillStyle = "rgba(0,0,0,.42)"; g.fillRect(0, h - 44, w, 44);
  g.fillStyle = "#fff"; g.fillText(dados.genero, 22, h - 21);
  g.textAlign = "right"; g.fillText("Locadora Marcos Dev", w - 22, h - 21);
  return c;
}

export function desenharLombada(id, dados, c = tela(LOMBADA)) {
  const g = c.getContext("2d"), d = COR[id], { w, h } = LOMBADA;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = d.fundo; g.fillRect(0, 0, w, h);
  g.fillStyle = d.tinta; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 14, w, 14);
  marca(g, w / 2 - 42, 46, 84, d.tinta);
  g.save();
  g.translate(w / 2, 160); g.rotate(Math.PI / 2);
  g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = d.tinta;
  const nome = dados.nome || "Seu negócio";
  ajustar(g, d.fonte, nome, h - 330, 92);
  g.fillText(nome, 0, 4);
  g.restore();
  g.fillStyle = d.tinta; g.font = '800 30px "Manrope"'; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(dados.codigo, w / 2, h - 62);
  return c;
}

export function desenharVerso(id, im, dados, c = tela(FRENTE)) {
  const g = c.getContext("2d"), d = COR[id], { w, h } = FRENTE;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = d.fundo; g.fillRect(0, 0, w, h);
  const claro = id === "despachante-vicente", texto = claro ? "#16304f" : "#fff";
  g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillStyle = d.tinta;
  const nome = dados.nome || "Seu negócio";
  ajustar(g, d.fonte, nome, 560, 76); g.fillText(nome, 40, 100);

  const mx = 40, my = 146, mw = 292, mh = 520;
  g.fillStyle = "#05090f"; g.beginPath(); g.roundRect(mx, my, mw, mh, 34); g.fill();
  g.save(); g.beginPath(); g.roundRect(mx + 11, my + 11, mw - 22, mh - 22, 25); g.clip();
  if (im.verso) cobrir(g, im.verso, mx + 11, my + 11, mw - 22, mh - 22, .5, 0);
  else {
    g.fillStyle = "#fff"; g.fillRect(mx, my, mw, mh);
    g.fillStyle = "#0B1F3A"; g.font = '800 25px "Manrope"'; g.fillText(nome.slice(0, 18), mx + 30, my + 56);
    g.fillStyle = "#2563EB"; g.fillRect(mx + 11, my + 84, mw, 190);
    g.fillStyle = "#dde4ee"; [300, 330, 360].forEach((y, i) => g.fillRect(mx + 30, my + y, i === 2 ? 130 : 220, 14));
    g.fillStyle = "#14B8A6"; g.beginPath(); g.roundRect(mx + 30, my + 410, 232, 56, 14); g.fill();
    g.fillStyle = "#06182c"; g.font = '800 23px "Manrope"'; g.fillText("Conversar agora", mx + 52, my + 446);
  }
  g.restore();

  const tx = 362, tl = 244;
  let y = 176;
  g.fillStyle = d.tinta; g.font = '800 28px "Manrope"'; g.fillText("Sinopse", tx, y); y += 42;
  g.fillStyle = texto; g.font = '600 25px "Inter"';
  for (const l of quebrar(g, dados.sinopse, tl)) { g.fillText(l, tx, y); y += 35; }

  y = 742;
  g.fillStyle = d.tinta; g.fillRect(40, y - 40, w - 80, 3);
  g.font = '800 28px "Manrope"'; g.fillText("Ficha técnica", 40, y + 10); y += 58;
  for (const [a, b] of dados.ficha) {
    g.fillStyle = d.tinta; g.font = '600 25px "Inter"'; g.fillText(a, 40, y);
    g.fillStyle = texto; ajustar(g, '600 {}px "Inter"', b, 394, 25); g.fillText(b, 206, y);
    y += 42;
  }
  /* Código de barras: só enfeite, sem dado real. */
  g.fillStyle = "#fff"; g.fillRect(w - 226, h - 142, 186, 92);
  g.fillStyle = "#111"; let x = w - 214, n = id.length * 7 + 3;
  while (x < w - 56) { n = (n * 31 + 17) % 97; const l = 2 + (n % 4) * 1.5; g.fillRect(x, h - 132, l, 72); x += l + 2 + (n % 3) * 2; }
  marca(g, 40, h - 134, 78, texto);
  g.fillStyle = texto; g.font = '800 26px "Manrope"'; g.fillText("Marcos Dev", 136, h - 92);
  return c;
}
