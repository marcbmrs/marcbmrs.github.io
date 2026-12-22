// Teste de navegador da prévia Missão Contraturno (Chrome sem janela via CDP).
// Uso: com a pasta do projeto servida em http://localhost:8097/, rode
//   node tests/navegador.mjs [pasta-das-capturas]
// O WhatsApp fica bloqueado: nenhuma mensagem é enviada.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = process.env.BASE || 'http://localhost:8097/';
const CAPTURAS = process.argv[2] || null;
if (CAPTURAS) mkdirSync(CAPTURAS, { recursive: true });
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
let falhas = 0, total = 0;
const ok = (cond, nome, extra = '') => { total++; if (cond) console.log('  ok  ' + nome); else { falhas++; console.log('  FALHOU  ' + nome + (extra ? ' → ' + extra : '')); } };

async function abre({ w = 390, h = 844, toque = true, reduzido = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'missao-'));
  const p = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const url = await new Promise((r, x) => { let t = ''; p.stderr.on('data', (d) => { t += d; const m = t.match(/ws:\/\/\S+/); if (m) r(m[0]); }); p.on('exit', () => x(new Error(t))); });
  const alvo = (await (await fetch(`http://${new URL(url).host}/json`)).json()).find((x) => x.type === 'page');
  const ws = new WebSocket(alvo.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map(), erros = [], ouve = new Map(), externos = [];
  ws.onmessage = (e) => { const m = JSON.parse(e.data);
    if (m.id) { const f = pend.get(m.id); pend.delete(m.id); m.error ? f[1](new Error(JSON.stringify(m.error))) : f[0](m.result); return; }
    if (m.method === 'Runtime.exceptionThrown') erros.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') erros.push(m.params.args.map((a) => a.value || a.description).join(' '));
    if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) erros.push(m.params.response.status + ' ' + m.params.response.url);
    if (m.method === 'Network.requestWillBeSent' && !/^(http:\/\/localhost|data:|blob:)/.test(m.params.request.url)) externos.push(m.params.request.url);
    if (m.method === 'Target.targetCreated' && m.params.targetInfo.type === 'page' && m.params.targetInfo.url !== 'about:blank') externos.push('nova aba: ' + m.params.targetInfo.url);
    ouve.get(m.method)?.(m.params); };
  const c = (method, params = {}) => new Promise((a, b) => { pend.set(++id, [a, b]); ws.send(JSON.stringify({ id, method, params })); });
  await c('Runtime.enable'); await c('Page.enable'); await c('Network.enable');
  await c('Network.setBlockedURLs', { urls: ['*wa.me*', '*whatsapp*', '*instagram.com*', '*youtube.com*', '*amazon.com*'] });
  await c('Target.setDiscoverTargets', { discover: true });
  await c('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: toque });
  if (toque) await c('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  if (reduzido) await c('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  const js = async (expression) => { const r = await c('Runtime.evaluate', { expression: `(async () => { ${expression} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const vai = async (u) => { await c('Page.navigate', { url: 'about:blank' }); await espera(150); const f = new Promise((r) => ouve.set('Page.loadEventFired', r)); await c('Page.navigate', { url: u }); await Promise.race([f, espera(15000)]); await espera(400); await js(`for (let i = 0; i < 70 && document.documentElement.classList.contains('abrindo'); i++) await new Promise((r) => setTimeout(r, 50)); return true;`); };
  const vaiCru = async (u) => { await c('Page.navigate', { url: 'about:blank' }); await espera(150); const f = new Promise((r) => ouve.set('Page.loadEventFired', r)); await c('Page.navigate', { url: u }); await Promise.race([f, espera(15000)]); };
  const centro = (sel) => js(`const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2];`);
  const toca = async (x, y) => { await c('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await espera(40); await c('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await espera(120); };
  const tocaEm = async (sel) => { await js(`document.querySelector(${JSON.stringify(sel)}).scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); await new Promise((r) => setTimeout(r, 120));`); const [x, y] = await centro(sel); await toca(x, y); };
  const arrasta = async (de, para, passos = 14) => {
    await c('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: de[0], y: de[1] }] });
    for (let i = 1; i <= passos; i++) { await c('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: de[0] + (para[0] - de[0]) * i / passos, y: de[1] + (para[1] - de[1]) * i / passos }] }); await espera(16); }
    await c('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await espera(150);
  };
  const tecla = async (key, code = key, keyCode = 0) => { await c('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: keyCode, ...(key === 'Enter' ? { text: '\r' } : {}) }); await c('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: keyCode }); await espera(150); };
  const digita = (text) => c('Input.insertText', { text });
  const tira = async (arq) => { if (!CAPTURAS) return; const r = await c('Page.captureScreenshot', { format: 'jpeg', quality: 88 }); writeFileSync(join(CAPTURAS, arq), Buffer.from(r.data, 'base64')); };
  const fecha = async () => { await Promise.race([c('Browser.close').catch(() => {}), espera(3000)]); try { p.kill(); } catch {} await espera(500); try { rmSync(dir, { recursive: true, force: true }); } catch {} };
  return { c, js, espera, vai, vaiCru, centro, toca, tocaEm, arrasta, tecla, digita, tira, fecha, erros, externos };
}


// ---------- utilidades da página ----------
const PREPARA = `
  window.__festas = 0;
  const a = document.querySelector('#missao-astronauta');
  new MutationObserver(() => { if (a.classList.contains('comemorando')) window.__festas++; }).observe(a, { attributes: true, attributeFilter: ['class'] });
  return true;`;
const QUADRADAS = `
  return [...document.querySelectorAll('.cena img, .missao-astronauta img, .folha-arte img, .mundo-arte img')]
    .filter((i) => i.offsetWidth > 0)
    .map((i) => ({ w: i.offsetWidth, h: i.offsetHeight }))
    .every((r) => Math.abs(r.w - r.h) <= 1);`;
const POUSO_FOLHA = `
  const f = document.querySelector('#folha-foguete'), p = document.querySelector('#folha-poeira');
  const m = f.style.transform.match(/translate\\(([-\\d.]+)px, ([-\\d.]+)px\\)/);
  const s = f.offsetWidth;
  return { animando: f.getAnimations().length, dx: +m[1] + s / 2 - parseFloat(p.style.left), dy: +m[2] + s * 0.92 - parseFloat(p.style.top),
    px: parseFloat(p.style.left), visivel: getComputedStyle(f).display !== 'none', titulo: document.querySelector('#folha-titulo').textContent,
    chegou: document.querySelector('#folha-pouso').classList.contains('chegou') };`;
const congela = (sel, fracao) => `
  const an = document.querySelector(${JSON.stringify(sel)}).getAnimations();
  an.forEach((a) => { a.pause(); a.currentTime = a.effect.getTiming().duration * ${fracao}; });
  document.querySelector('#folha').getAnimations().forEach((a) => a.finish());
  return an.length;`;
const solta = (sel) => `document.querySelector(${JSON.stringify(sel)}).getAnimations().forEach((a) => a.play()); return true;`;

// ---------- 0. abertura ----------
console.log('\nAbertura');
{
  const b = await abre();
  await b.vaiCru(BASE);
  const t0 = Date.now();
  ok(await b.js(`return document.documentElement.classList.contains('abrindo') && getComputedStyle(document.querySelector('#abertura')).display === 'block';`), 'abertura aparece ao entrar pela página inicial');
  await b.js(`for (let i = 0; i < 80 && document.documentElement.classList.contains('abrindo'); i++) await new Promise((r) => setTimeout(r, 50)); return true;`);
  const dur = Date.now() - t0;
  ok(dur <= 3000 && await b.js(`return !document.documentElement.classList.contains('abrindo') && getComputedStyle(document.documentElement).overflow !== 'hidden';`), 'abertura termina em até 3 segundos e libera a página', dur + ' ms');
  await b.vaiCru(BASE); await b.espera(300);
  await b.toca(195, 420); await b.espera(400);
  ok(await b.js(`return !document.documentElement.classList.contains('abrindo');`), 'um toque pula a abertura');
  await b.vaiCru(BASE + '#movimento'); await b.espera(300);
  ok(await b.js(`return !document.documentElement.classList.contains('abrindo') && document.querySelector('#folha').open;`), 'link direto vai sem abertura');
  ok(b.erros.length === 0, 'sem erros', b.erros.join(' | '));
  await b.fecha();
  const r = await abre({ reduzido: true });
  await r.vaiCru(BASE); await r.espera(200);
  ok(await r.js(`return !document.documentElement.classList.contains('abrindo');`), 'movimento reduzido: sem abertura');
  await r.fecha();
}

// ---------- 1. celular: cena do guia ----------
console.log('\nCelular 390×844 (toque)');
{
  const b = await abre();
  await b.vai(BASE);
  await b.js(PREPARA);
  ok(await b.js(QUADRADAS), 'ilustrações da abertura quadradas (sem esticar)');
  ok(await b.js(`const c = document.querySelector('.cena').getBoundingClientRect(), h = document.querySelector('#titulo-missao').getBoundingClientRect(); return c.bottom <= h.top + 4 && document.documentElement.scrollWidth <= innerWidth;`), 'dupla acima do título, sem rolagem lateral');
  ok(await b.js(`return document.body.innerText.includes('Enquanto você trabalha, seu filho descobre um universo de possibilidades.') && document.body.innerText.includes('Contraturno escolar em Viamão para crianças de 4 a 12 anos.') && document.body.innerText.includes('Segunda a sexta, das 7h às 19h.');`), 'textos da abertura');
  await b.tira('01-abertura-390x844.jpg');

  await b.tocaEm('#inicio [data-turno="manha"]');
  await b.espera(1800);
  ok(await b.js(`return document.body.dataset.ceu === 'dourado' && document.querySelector('#titulo-mapa').textContent === 'Vamos explorar a tarde';`), 'escola de manhã: céu dourado e “Vamos explorar a tarde”');
  await b.tira('02-mapa-390x844.jpg');

  await b.tocaEm('[data-abrir="movimento"]');
  ok(await b.js(`return document.querySelector('#folha').open;`), 'folha abre na hora do toque');
  ok(await b.js(`return document.querySelector('#orbita').classList.contains('com-folha') && getComputedStyle(document.querySelector('#foguete-mapa img')).opacity !== '1';`), 'um foguete por vez: o do mapa espera escondido');
  ok(await b.js(congela('#folha-foguete', 0.45)) > 0, 'foguete voando no cabeçalho da folha');
  await b.tira('03-voo-meio-390x844.jpg');
  await b.js(solta('#folha-foguete'));
  await b.espera(900);
  let p = await b.js(POUSO_FOLHA);
  ok(p.animando === 0 && Math.abs(p.dx) < 1 && Math.abs(p.dy) < 1 && p.chegou && p.px < 44, 'pouso de Movimento termina no topo da miniatura', JSON.stringify(p));
  await b.tira('04-pouso-390x844.jpg');

  await b.tocaEm('#f-capoeira');
  await b.tocaEm('#folha-proximo');
  await b.espera(900);
  p = await b.js(POUSO_FOLHA);
  ok(p.titulo === 'Sabores' && p.animando === 0 && Math.abs(p.dx) < 1 && p.px > 44, 'próximo planeta: novo pouso em Sabores', JSON.stringify(p));
  await b.tocaEm('#f-refeicoes');

  // troca rápida: três toques seguidos terminam no planeta certo
  await b.js(`const x = document.querySelector('#folha-proximo'); x.click(); x.click(); x.click(); return true;`);
  await b.espera(1000);
  p = await b.js(POUSO_FOLHA);
  ok(p.titulo === 'Acolhimento' && p.animando === 0 && Math.abs(p.dx) < 1 && Math.abs(p.dy) < 1, 'troca rápida termina em Acolhimento, sem voo pendente', JSON.stringify(p));
  ok(await b.js(`return location.hash === '#acolhimento';`), 'endereço acompanha a troca rápida');

  await b.tocaEm('#folha-missao');
  await b.espera(500);
  ok(await b.js(`return window.__festas === 1 && document.querySelector('#missao-status').textContent === 'Missão cumprida! Agora é só revisar sua mensagem.';`), 'comemoração ao entrar na revisão');
  await b.espera(1300);
  ok(await b.js(`return document.querySelector('#mensagem').value === 'Oi! Procuro contraturno à tarde. Tenho interesse em capoeira e queria saber como funciona o almoço. Podemos combinar uma visita?';`), 'mensagem da cena do guia');
  await b.tira('06-revisao-390x844.jpg');

  // rolar para longe e voltar, trocar mapa/lista, digitar: sem repetir
  await b.js(`scrollTo({ top: 0, behavior: 'instant' }); return true;`); await b.espera(300);
  await b.js(`document.querySelector('[data-vista=lista]').click(); document.querySelector('[data-vista=mapa]').click(); return true;`);
  await b.js(`document.querySelector('#missao').scrollIntoView({ behavior: 'instant' }); return true;`); await b.espera(500);
  await b.js(`document.querySelector('#mensagem').focus(); return true;`);
  await b.js(`const m = document.querySelector('#mensagem'); m.setSelectionRange(m.value.length, m.value.length); return true;`);
  await b.digita(' Somos de Viamão & gostamos de música.');
  await b.espera(200);
  ok(await b.js(`return window.__festas === 1;`), 'rolar, trocar de vista e digitar não repetem a comemoração');

  // trocar turno preserva o texto editado; atualizar pede confirmação
  await b.js(`document.querySelector('[data-ir-turno]').click(); return true;`); await b.espera(500);
  await b.js(`document.querySelector('.opcao-turno[data-turno="tarde"]').click(); return true;`); await b.espera(200);
  ok(await b.js(`return document.querySelector('#mensagem').value.endsWith('Somos de Viamão & gostamos de música.') && !document.querySelector('#aviso-atualizar').hidden;`), 'trocar turno preserva o rascunho e oferece atualizar');
  await b.js(`document.querySelector('#atualizar-mensagem').click(); return true;`); await b.espera(200);
  ok(await b.js(`return document.querySelector('#confirmar').open;`), 'atualizar pede confirmação');
  await b.js(`document.querySelector('#confirmar button[value="sim"]').click(); return true;`); await b.espera(200);
  ok(await b.js(`const m = document.querySelector('#mensagem').value; const u = new URL(document.querySelector('#abrir-whats').href); return m.startsWith('Oi! Procuro contraturno de manhã.') && u.origin + u.pathname === 'https://wa.me/' && u.searchParams.get('text') === m;`), 'link decodificado igual à mensagem, sem número');
  await b.js(`const m = document.querySelector('#mensagem'); m.value = 'Olá & até já, ação 100% #visita'; m.dispatchEvent(new Event('input', { bubbles: true })); return true;`);
  ok(await b.js(`return new URL(document.querySelector('#abrir-whats').href).searchParams.get('text') === 'Olá & até já, ação 100% #visita';`), 'acentos, & e # preservados no link');

  // recomeçar limpa e libera nova comemoração
  await b.js(`const r = document.querySelector('#recomecar'); r.click(); r.click(); return true;`); await b.espera(200);
  ok(await b.js(`return document.querySelectorAll('[data-escolha]').length === 0 && document.querySelector('#missao-status').textContent.startsWith('Quer só conhecer');`), 'recomeçar limpa e acolhe quem só quer conhecer');
  await b.js(`scrollTo({ top: 0, behavior: 'instant' }); const c = document.querySelector('#l-capoeira'); c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); const r2 = document.querySelector('#l-refeicoes'); r2.checked = true; r2.dispatchEvent(new Event('change', { bubbles: true })); return true;`);
  await b.espera(300);
  await b.js(`document.querySelector('#missao').scrollIntoView({ behavior: 'instant' }); return true;`); await b.espera(400);
  ok(await b.js(`return window.__festas === 2;`), 'depois de recomeçar, o mesmo conjunto comemora de novo');

  // fechar e recarregar
  await b.js(`scrollTo({ top: document.querySelector('#planetas').offsetTop, behavior: 'instant' }); return true;`); await b.espera(300);
  await b.tocaEm('[data-abrir="diversao"]'); await b.espera(300);
  await b.tecla('Escape', 'Escape', 27); await b.espera(400);
  const esc = await b.js(`return { aberta: document.querySelector('#folha').open, hash: location.hash, travada: document.documentElement.classList.contains('travada') };`);
  ok(!esc.aberta && esc.hash !== '#diversao' && !esc.travada, 'Esc fecha, volta ao endereço anterior e destrava', JSON.stringify(esc));
  ok(await b.js(`const f = document.querySelector('#foguete-mapa'); const i = f.querySelector('img'); const m = document.querySelector('[data-planeta="diversao"] .mundo-arte').getBoundingClientRect(); const r = f.getBoundingClientRect(); return getComputedStyle(i).opacity === '1' && Math.abs(r.left + r.width / 2 - (m.left + m.width / 2)) < m.width * 0.6 && Math.abs(r.bottom - m.top) < m.height * 0.6;`), 'ao fechar, o foguete do mapa aparece pousado em Diversão');
  await b.vai(BASE);
  ok(await b.js(`return !document.querySelector('#folha').open;`), 'recarregar não reabre a folha');
  ok(b.erros.length === 0, 'sem erros no console', b.erros.join(' | '));
  ok(b.externos.length === 0, 'nada aberto fora da página', b.externos.join(' | '));
  await b.fecha();
}

// ---------- 2. sem turno e sem interesses ----------
console.log('\nSem turno e sem interesses');
{
  const b = await abre();
  await b.vai(BASE);
  await b.tocaEm('#inicio [data-turno="livre"]'); await b.espera(1500);
  ok(await b.js(`return document.body.dataset.ceu === 'noite' && document.querySelector('#titulo-mapa').textContent === 'Explore o contraturno';`), 'céu noturno e “Explore o contraturno”');
  await b.tira('07-mapa-sem-turno-390x844.jpg');
  await b.js(PREPARA);
  await b.js(`document.querySelector('#missao').scrollIntoView({ behavior: 'instant' }); return true;`); await b.espera(500);
  ok(await b.js(`return window.__festas === 0 && document.querySelector('#missao-status').textContent === 'Quer só conhecer o espaço? Tudo bem: a mensagem já pede uma visita.' && document.querySelector('#mensagem').value === 'Oi! Gostaria de conhecer o Espaço Kids Viamão. Podemos combinar uma visita?';`), 'sem interesses: sem festa, acolhimento e mensagem padrão');
  await b.tocaEm('.barra [data-ir-mensagem]'); await b.espera(700);
  ok(await b.js(`return document.activeElement.id === 'abrir-whats';`), 'atalho do WhatsApp leva direto ao botão da mensagem');
  ok(b.erros.length === 0, 'sem erros', b.erros.join(' | '));
  await b.fecha();
}

// ---------- 3. movimento reduzido ----------
console.log('\nMovimento reduzido');
{
  const b = await abre({ reduzido: true });
  await b.vai(BASE);
  await b.js(PREPARA);
  await b.tocaEm('#inicio [data-turno="tarde"]'); await b.espera(400);
  await b.tocaEm('[data-abrir="sabores"]'); await b.espera(60);
  const p = await b.js(POUSO_FOLHA);
  ok(p.animando === 0 && Math.abs(p.dx) < 1 && p.chegou, 'pouso mostrado direto no estado final', JSON.stringify(p));
  ok(await b.js(`return getComputedStyle(document.querySelector('.cena-satelite')).animationName === 'none' && getComputedStyle(document.querySelector('.cena-nebulosa')).animationName === 'none';`), 'céu da abertura parado');
  await b.tocaEm('#f-culinaria');
  await b.tocaEm('#folha-missao'); await b.espera(500);
  ok(await b.js(`return window.__festas === 0 && document.querySelector('#missao-status').classList.contains('cumprida');`), 'confirmação estática, sem salto');
  await b.tira('08-revisao-reduzido-390x844.jpg');
  ok(b.erros.length === 0, 'sem erros', b.erros.join(' | '));
  await b.fecha();
}

// ---------- 4. computador: voo visível ao lado da janela ----------
console.log('\nComputador 1440×900');
{
  const b = await abre({ w: 1440, h: 900, toque: false });
  await b.vai(BASE);
  ok(await b.js(QUADRADAS), 'ilustrações quadradas no computador');
  await b.tira('09-abertura-1440x900.jpg');
  await b.js(`document.querySelector('#inicio [data-turno="tarde"]').click(); return true;`); await b.espera(1800);
  await b.js(`document.querySelector('[data-abrir="sabores"]').click(); return true;`); await b.espera(30);
  ok(await b.js(congela('#foguete-mapa', 0.5)) > 0, 'foguete do mapa em voo');
  ok(await b.js(`return getComputedStyle(document.querySelector('#folha-foguete')).display === 'none';`), 'um foguete por vez: cabeçalho sem foguete');
  await b.tira('10-voo-meio-1440x900.jpg');
  await b.js(solta('#foguete-mapa')); await b.espera(900);
  ok(await b.js(`const f = document.querySelector('#folha').getBoundingClientRect(); const m = document.querySelector('[data-planeta="sabores"] .mundo-arte').getBoundingClientRect(); const r = document.querySelector('#foguete-mapa').getBoundingClientRect(); const livre = (a) => a.right <= f.left || a.left >= f.right || a.bottom <= f.top || a.top >= f.bottom; return livre(m) && livre(r) && document.querySelector('#folha-pouso').classList.contains('chegou');`), 'janela ao lado: planeta e foguete pousado à vista');
  await b.tira('11-pouso-1440x900.jpg');
  await b.js(`document.querySelector('#folha-proximo').click(); return true;`); await b.espera(900);
  ok(await b.js(`const f = document.querySelector('#folha').getBoundingClientRect(); const m = document.querySelector('[data-planeta="conhecimento"] .mundo-arte').getBoundingClientRect(); return m.right <= f.left || m.left >= f.right;`), 'próximo planeta: a janela muda de lado se precisar');
  await b.js(`document.querySelector('#folha').dispatchEvent(new MouseEvent('click', { bubbles: true })); return true;`); await b.espera(400);
  ok(await b.js(`return !document.querySelector('#folha').open && location.hash === '';`), 'toque fora fecha');
  ok(b.erros.length === 0, 'sem erros', b.erros.join(' | '));
  await b.fecha();
}

// ---------- 5. tamanhos ----------
console.log('\nTamanhos');
for (const [w, h] of [[320, 568], [390, 844], [900, 1024], [1440, 900]]) {
  const b = await abre({ w, h, toque: w < 960 });
  await b.vai(BASE);
  const r = await b.js(`
    const t = document.querySelector('.turnos').getBoundingClientRect();
    const bola = document.querySelector('.barra-central-bola').getBoundingClientRect();
    const c = document.querySelector('.cena').getBoundingClientRect(), h1 = document.querySelector('#titulo-missao').getBoundingClientRect();
    return { botoes: t.bottom, barra: bola.top, lateral: document.documentElement.scrollWidth > innerWidth, cenaSobreTexto: c.bottom > h1.top + 4 && innerWidth < 960 };`);
  ok(r.botoes <= r.barra && !r.lateral && !r.cenaSobreTexto, `${w}×${h}: pergunta e botões acima da barra, sem rolagem lateral`, JSON.stringify(r));
  ok(await b.js(QUADRADAS), `${w}×${h}: ilustrações sem esticar`);
  await b.tira(`tamanho-${w}x${h}.jpg`);
  ok(b.erros.length === 0, `${w}×${h}: sem erros`, b.erros.join(' | '));
  await b.fecha();
}

console.log(`\n${total - falhas} de ${total} verificações passaram.`);
process.exit(falhas ? 1 : 0);
