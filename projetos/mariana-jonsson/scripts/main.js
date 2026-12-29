'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const atlas = $('#atlas'), contact = $('#contact'), video = $('#video');
function menuOpen(open) {
  $('#mobile').hidden = !open;
  $('#menu').setAttribute('aria-expanded', open);
  $('#menu').setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}
$('#menu').onclick = () => menuOpen($('#mobile').hidden);
document.querySelector('#mobile').addEventListener('click', event => {
  if (event.target.closest('button')) {
    menuOpen(false);
    $('#menu').focus();
  }
},true);
document.addEventListener('click', event => {
  if (!event.target.closest('#menu') && !$('#mobile').hidden) {
    menuOpen(false);
    if (!event.target.closest('a') && !document.querySelector('dialog[open]')) $('#menu').focus();
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !$('#mobile').hidden) {
    menuOpen(false);
    $('#menu').focus();
  }
});
for (const dialog of [atlas,contact,video]) {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    const r = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (!document.querySelector('dialog[open]') && document.activeElement === document.body && $('#menu').offsetParent) $('#menu').focus();
  });
}
const regioes = [
  ['testa', 'Testa', 'O plano mais amplo do rosto. É onde a luz pousa primeiro e onde muitas expressões começam, como a surpresa e a atenção.', 'Quais expressões você reconhece como suas?'],
  ['olhar', 'Olhar', 'Sobrancelhas e pálpebras formam uma única moldura. Pequenas diferenças entre um lado e o outro são comuns e fazem parte da identidade.', 'O que o seu olhar comunica quando você está em repouso?'],
  ['temporas', 'Têmporas', 'A passagem entre a testa e as maçãs do rosto. De frente quase não se nota. No perfil, conduz a linha lateral da face.', 'Gire a escultura. O que muda quando a luz chega de lado?'],
  ['macas', 'Maçãs do rosto', 'O relevo que recebe a luz e cria a sombra logo abaixo. O sorriso muda o seu desenho por completo.', 'O que você mais reconhece em si quando se vê de diferentes ângulos?'],
  ['nariz', 'Nariz', 'O eixo central da face. Dorso, ponta e base conversam com a testa, os lábios e o queixo, principalmente no perfil.', 'Você costuma se ver mais de frente ou de perfil?'],
  ['labios', 'Lábios', 'O arco superior, o volume central e os cantos da boca desenham o contorno. Em movimento, são o centro da fala e do sorriso.', 'O que você gostaria de preservar no seu sorriso?'],
  ['queixo', 'Queixo', 'O ponto que encerra o rosto. Sua projeção participa do equilíbrio do perfil junto com o nariz e os lábios.', 'Observe o perfil. Como as três curvas se relacionam?'],
  ['mandibula', 'Contorno mandibular', 'A linha que liga o queixo à orelha e separa o rosto do pescoço. Postura, luz e ângulo mudam muito a forma como a percebemos.', 'Como o ângulo da foto muda o seu contorno?']
];
const visao = ['', 'Cada rosto tem a sua geografia', 'Arraste para girar a escultura e toque em um ponto para se aproximar. Oito regiões ajudam a olhar o rosto com calma, por inteiro e em detalhe.', 'Por onde você quer começar?'];
let canvas = $('.palco canvas');
const painel = $('.painel'), alca = $('.alca');
const calmo = matchMedia('(prefers-reduced-motion:reduce)'), estreito = matchMedia('(max-width:900px)');
let cena = null, criando = null, atual = null, modo = 'escultura', geracao = 0;

const pinos = [], abas = [];
regioes.forEach(([slug, nome], i) => {
  const aba = document.createElement('button');
  aba.dataset.regiao = slug;
  aba.setAttribute('aria-pressed', 'false');
  aba.append(Object.assign(document.createElement('i'), { textContent: String(i + 1).padStart(2, '0'), ariaHidden: 'true' }), nome);
  aba.onclick = () => escolher(atual === slug ? null : slug);
  $('.regions').append(aba); abas.push(aba);
  const pino = document.createElement('button');
  pino.className = 'ponto'; pino.dataset.regiao = slug;
  pino.setAttribute('aria-label', 'Explorar ' + nome.toLowerCase());
  pino.append(Object.assign(document.createElement('span'), { textContent: nome, ariaHidden: 'true' }));
  pino.onclick = aba.onclick;
  $('.pontos').append(pino); pinos.push(pino);
});

function escreve(slug, animar) {
  const i = regioes.findIndex(r => r[0] === slug), r = i < 0 ? visao : regioes[i];
  $('#indice').textContent = i < 0 ? 'Visão completa' : String(i + 1).padStart(2, '0') + ' de 08';
  $('#area').textContent = r[1]; $('#detail').textContent = r[2]; $('#pergunta').textContent = r[3];
  if (animar && !calmo.matches) for (const [k, el] of [$('.texto'), $('#detail'), $('#pergunta')].entries())
    el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 650, delay: 90 + k * 80, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
}
function escolher(slug, animar = true) {
  atual = slug || null;
  escreve(atual, animar);
  for (const b of [...abas, ...pinos]) b.setAttribute('aria-pressed', b.dataset.regiao === atual);
  atlas.dataset.regiao = atual || '';
  const aba = abas.find(b => b.dataset.regiao === atual), faixa = $('.regions');
  if (estreito.matches) faixa.scrollTo({ left: aba ? aba.offsetLeft - (faixa.clientWidth - aba.offsetWidth) / 2 : 0, behavior: calmo.matches ? 'auto' : 'smooth' });
  margens();
  if (atual) cena?.escolher(atual); else cena?.visaoCompleta();
}
function mudaModo(m) {
  modo = m; atlas.dataset.modo = m;
  all('.modos button').forEach(b => b.setAttribute('aria-pressed', b.dataset.modo === m));
  cena?.modo(m);
}
function recolhe(aberta) {
  painel.dataset.aberto = aberta;
  if (!aberta) painel.scrollTop = 0;
  alca.setAttribute('aria-expanded', aberta);
  alca.lastElementChild.textContent = aberta ? 'Recolher' : 'Ver detalhes';
  $('#leitura').inert = estreito.matches && !aberta;
  margens();
}
// A escultura fica centralizada na area que o painel deixa livre.
function margens() {
  if (!atlas.open) return;
  const a = atlas.getBoundingClientRect(), p = painel.getBoundingClientRect();
  if (estreito.matches) {
    const altura = painel.dataset.aberto === 'true' ? painel.scrollHeight : $('#leitura').offsetTop;
    atlas.style.setProperty('--painel', Math.min(altura, a.height * (a.height < 640 ? .55 : .62)) + 'px');
    cena?.margens({ direita: 0, baixo: Math.min(altura, a.height * (a.height < 640 ? .55 : .62)) + 58, topo: 52 });
  } else cena?.margens({ direita: a.right - p.left - 20, baixo: 40, topo: 24 });
}
function posicionaPinos(pontos) {
  pontos.forEach((p, i) => {
    const el = pinos[i], ativo = regioes[i][0] === atual, v = p.v * (atual && !ativo ? .38 : 1);
    el.style.transform = `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0) translate(-50%,-50%)`;
    el.style.opacity = v.toFixed(2);
    const some = p.v < .15; if (el.inert !== some) el.inert = some;
  });
}
// Um canvas que perdeu o contexto WebGL nao pode ser reutilizado: troca por um novo.
function descarta() {
  cena?.destruir(); cena = null;
  const novo = canvas.cloneNode(false);
  novo.onkeydown = canvas.onkeydown;
  canvas.replaceWith(novo); canvas = novo;
}
function semCena() {
  descarta();
  atlas.dataset.estado = 'alternativa';
  $('.carga span').textContent = 'Versão ilustrada. O 3D não está disponível neste dispositivo.';
}
function prepara() {
  if (cena) { atlas.dataset.estado = 'pronta'; ativa(); return; }
  if (criando) return;
  atlas.dataset.estado = 'carregando';
  $('.carga span').textContent = 'Preparando a escultura';
  criando = (async () => {
    try {
      const teste = document.createElement('canvas').getContext('webgl2');
      if (!teste) throw new Error('sem WebGL2');
      teste.getExtension('WEBGL_lose_context')?.loseContext();
      const { criar } = await import('./escultura.js');
      cena = await criar({ canvas, base: 'assets/model/', reduzido: calmo.matches, aoQuadro: posicionaPinos, aoPerder: semCena });
      atlas.dataset.estado = 'pronta';
      if (atlas.open) ativa();
    } catch { semCena(); } finally { criando = null; }
  })();
}
function ativa() {
  margens(); cena.abrir(); cena.modo(modo); cena.iniciar();
  const g = ++geracao;
  if (atual) { const s = atual; setTimeout(() => { if (g === geracao && atlas.open && atual === s) cena?.escolher(s); }, calmo.matches ? 0 : 1500); }
}
for (const b of all('[data-atlas],[data-zone]')) {
  b.onclick = () => {
    mudaModo('escultura');
    escolher(b.dataset.zone || null, false);
    atlas.showModal();
    recolhe(false);
    prepara();
  };
}
atlas.addEventListener('close', () => { geracao++; cena?.pausar(); });
// Contato por cima ou aba oculta: nada e desenhado.
const respira = () => { if (!cena || !atlas.open) return; if (document.hidden || contact.open || video.open) cena.pausar(); else cena.iniciar(); };
document.addEventListener('visibilitychange', respira);
contact.addEventListener('close', respira);
video.addEventListener('close', respira);
addEventListener('pagehide', e => { if (!e.persisted) cena?.destruir(); });
estreito.addEventListener('change', () => recolhe(painel.dataset.aberto === 'true'));
calmo.addEventListener('change', () => { if (cena) { descarta(); if (atlas.open) prepara(); } });
addEventListener('resize', margens);
document.fonts?.ready.then(margens);
alca.onclick = () => recolhe(painel.dataset.aberto !== 'true');
all('.modos button').forEach(b => { b.onclick = () => mudaModo(b.dataset.modo); });
$('#mais').onclick = () => cena?.zoom(.84);
$('#menos').onclick = () => cena?.zoom(1.19);
$('#reset').onclick = () => { escolher(null); };
canvas.onkeydown = e => {
  const giro = { ArrowRight: [.22, 0], ArrowLeft: [-.22, 0], ArrowUp: [0, -.1], ArrowDown: [0, .1] }[e.key];
  if (giro) cena?.girar(...giro);
  else if (e.key === '+' || e.key === '=') cena?.zoom(.88);
  else if (e.key === '-') cena?.zoom(1.14);
  else if (e.key === '0' || e.key === 'Home') escolher(null);
  else return;
  e.preventDefault();
};
// Videos publicos da profissional. O iframe so existe com a janela aberta: antes do toque nada e pedido
// ao Instagram ou ao YouTube, e fechar remove o player e interrompe o som.
const videos = {
  receio: ['DU_pqa9gTvt', 'Quero fazer, mas tenho receio. Por onde começo?', 'Três dicas para decidir com mais segurança e no seu tempo.'],
  todo: ['DZn-9oEoBFB', 'Preciso tratar o rosto todo?', 'Nem sempre. A Dra. Mariana conta por que olha o conjunto antes de indicar qualquer cuidado.'],
  arquitetura: ['DfDPd4vhbvz', 'O que é arquitetura facial?', 'Estrutura, luz e sombra. Como ela observa o rosto antes de planejar.'],
  reframe: ['DaBpXLDICul', 'O que é o ReFrame Face?', 'O método criado por ela: analisar a face como um todo antes de planejar.'],
  carreira: ['ClEHqODSsFk', 'Como se posicionar na harmonização facial', 'Para quem trabalha na área. Uma conversa sobre carreira, de profissional para profissional.']
};
const sequencia = Object.keys(videos).filter(k => k !== 'carreira');
function mostraVideo(chave) {
  const [id, titulo, resumo] = videos[chave], aula = chave === 'carreira';
  const player = document.createElement('iframe');
  player.title = 'Vídeo: ' + titulo;
  player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  player.allowFullscreen = true;
  player.referrerPolicy = 'strict-origin-when-cross-origin';
  player.src = aula ? `https://www.youtube-nocookie.com/embed/${id}?start=73&rel=0&hl=pt-BR` : `https://www.instagram.com/reel/${id}/embed/`;
  $('.tela').querySelector('iframe')?.remove();
  $('.tela').append(player);
  $('.tela').style.backgroundImage = `linear-gradient(#1b081099,#1b081099),url(assets/images/capa-video-${chave}.webp)`;
  video.dataset.formato = aula ? 'largo' : 'alto';
  $('#video-origem').textContent = aula ? 'Para profissionais' : 'A Dra. Mariana explica';
  $('#video-titulo').textContent = titulo; $('#video-resumo').textContent = resumo;
  $('#video-agendar').textContent = aula ? 'Saber dos cursos' : 'Agendar consulta';
  $('#video-agendar').dataset.route = aula ? 'curso' : 'consulta';
  const seguinte = sequencia[(sequencia.indexOf(chave) + 1) % sequencia.length];
  $('#video-proximo').hidden = aula;
  $('#video-proximo').textContent = 'Próxima: ' + videos[seguinte][1];
  $('#video-proximo').onclick = () => { mostraVideo(seguinte); video.scrollTop = 0; $('#video-titulo').focus({ preventScroll: true }); };
  $('#video-fora').href = aula ? 'https://www.youtube.com/watch?v=' + id : `https://www.instagram.com/reel/${id}/`;
  $('#video-fora').textContent = aula ? 'Abrir no YouTube' : 'Abrir no Instagram';
}
for (const b of all('[data-video]')) b.onclick = () => { mostraVideo(b.dataset.video); video.showModal(); video.scrollTop = 0; respira(); };
video.addEventListener('close', () => $('.tela iframe')?.remove());
// Contato. Com o numero oficial autorizado (somente digitos, 55 + DDD + numero) o botao abre o WhatsApp.
// Vazio, o fluxo apenas simula: nada sai da pagina.
const WHATSAPP = '';
const caminhos = {
  consulta: {
    titulo: 'Agendar com a Dra. Mariana', texto: 'Escolha sua preferência. A equipe confirma o dia e o horário.', pergunta: 'O que você precisa?',
    assuntos: [['Primeira consulta', 'agendar uma primeira consulta'], ['Retorno', 'agendar um retorno'], ['Tirar uma dúvida', 'tirar uma dúvida']]
  },
  curso: {
    titulo: 'Cursos e mentoria', texto: 'Diga o que procura e a equipe responde com as informações.', pergunta: 'Sobre o que quer saber?',
    assuntos: [['Todos os cursos', 'receber informações sobre os cursos'], ['Mentoria', 'saber mais sobre a mentoria'], ['ReFrame Profile', 'saber mais sobre o curso ReFrame Profile'], ['O Backstage', 'saber mais sobre O Backstage'], ['Próximas turmas', 'consultar as próximas turmas']]
  }
};
const semanas = [['Esta semana', 'nesta semana'], ['Próxima semana', 'na próxima semana'], ['Sem pressa', '']];
const turnos = [['Manhã', 'pela manhã'], ['Tarde', 'à tarde'], ['Tanto faz', '']];
const temas = ['Tratamentos', 'Valores', 'Dor e recuperação', 'Resultado natural', 'Outro assunto'];
let publico = 'consulta', listaTemas = temas;
function opcoes(alvo, nome, itens, marcado) {
  $(alvo).replaceChildren(...itens.map(([rotulo], i) => {
    const l = document.createElement('label'), r = document.createElement('input');
    r.type = 'radio'; r.name = nome; r.value = i; r.checked = i === marcado;
    l.append(r, Object.assign(document.createElement('span'), { textContent: rotulo }));
    return l;
  }));
}
const marcado = nome => Number($(`#pedido input[name=${nome}]:checked`).value);
function montaMensagem() {
  const i = marcado('assunto'), duvida = publico === 'consulta' && i === 2, agenda = publico === 'consulta' && !duvida;
  $('#quando').hidden = !agenda; $('#temas-linha').hidden = !duvida;
  if (publico === 'consulta') {
    $('#route-title').textContent = duvida ? 'Tirar uma dúvida' : caminhos.consulta.titulo;
    $('#context').textContent = duvida ? 'Escolha o assunto. A equipe responde pelo WhatsApp.' : caminhos.consulta.texto;
  }
  $('#fim-texto').textContent = agenda ? 'A equipe confirma o dia e o horário por lá.' : duvida ? 'A equipe responde a sua dúvida por lá.' : 'A equipe envia as informações por lá.';
  const regiao = publico === 'consulta' && regioes.find(r => r[0] === atual);
  $('#regiao-linha').hidden = !regiao;
  if (regiao) $('#regiao-texto').textContent = 'Incluir a região que explorei: ' + regiao[1].toLowerCase();
  let m = 'Olá, equipe da Dra. Mariana! Gostaria de ' + caminhos[publico].assuntos[i][1];
  if (agenda) {
    const quando = [semanas[marcado('semana')][1], turnos[marcado('turno')][1]].filter(Boolean).join(', ');
    m += quando ? ', de preferência ' + quando + '.' : '.';
  } else {
    const tema = duvida ? listaTemas[marcado('tema')] : 'Outro assunto';
    m += tema === 'Outro assunto' ? '.' : ' sobre ' + (/^(Botox|Ultraformer)$/.test(tema) ? tema : tema[0].toLowerCase() + tema.slice(1)) + '.';
  }
  if (regiao && $('#regiao-incluir').checked) m += ' Quero conversar sobre a região: ' + regiao[1].toLowerCase() + '.';
  m += agenda ? ' Quais horários estão disponíveis?' : ' Podem me ajudar?';
  $('#message').textContent = m;
}
function mostraPublico(p, assunto = 0) {
  publico = p;
  const c = caminhos[p];
  all('[data-publico]').forEach(b => b.setAttribute('aria-pressed', b.dataset.publico === p));
  $('#route-title').textContent = c.titulo; $('#context').textContent = c.texto; $('#assunto-titulo').textContent = c.pergunta;
  opcoes('#assuntos', 'assunto', c.assuntos, assunto);
  montaMensagem();
}
function etapa(final) {
  $('#pedido').hidden = final; $('#summary').hidden = !final;
  contact.setAttribute('aria-labelledby', final ? 'fim-titulo' : 'route-title');
  contact.scrollTop = 0;
}
for (const b of all('[data-publico]')) b.onclick = () => mostraPublico(b.dataset.publico);
for (const b of all('[data-route]')) b.onclick = () => {
  if (video.open) video.close();
  opcoes('#semanas', 'semana', semanas, 2); opcoes('#turnos', 'turno', turnos, 2);
  $('#regiao-incluir').checked = false;
  // fora da experiencia 3D a regiao vista antes nao interessa
  if (!atlas.open) atual = null;
  const tema = b.dataset.tema;
  listaTemas = tema && !temas.includes(tema) ? [tema, ...temas] : temas;
  opcoes('#temas', 'tema', listaTemas.map(t => [t]), listaTemas.indexOf(tema || 'Outro assunto'));
  mostraPublico(b.dataset.route === 'curso' ? 'curso' : 'consulta', b.dataset.route === 'duvida' ? 2 : Number(b.dataset.assunto || 0));
  etapa(false);
  contact.showModal();
  respira();
  contact.scrollTop = 0;
};
$('#pedido').addEventListener('change', montaMensagem);
$('#pedido').addEventListener('submit', e => {
  e.preventDefault();
  const texto = $('#message').textContent;
  if (/^55\d{10,11}$/.test(WHATSAPP)) { open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(texto), '_blank', 'noopener'); return; }
  $('#copia').textContent = texto;
  etapa(true);
  $('#fim-titulo').focus();
});
$('#editar').onclick = () => { etapa(false); $('#enviar').focus(); };
$('#finish').onclick = () => { contact.close(); if (atlas.open) atlas.close(); };
