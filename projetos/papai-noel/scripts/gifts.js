// Fábrica de brinquedos, presente virtual na árvore e a abertura do presente por quem recebe.
import { h, icon, button, openScene, loadCss, toast, burstAt, buzz, reduced, wait, copyText, published } from './ui.js';
import { GIFTS } from './state.js';
import { encode, validate, LIMITS, BOX_COLORS, BOX_NAMES, PATTERNS, PATTERN_NAMES, BOW_COLORS, BOW_NAMES, TAGS, TAG_NAMES } from './codec.js';
import { toyArt, bowArt } from './toys.js';

// Rascunho da sessão. Fica só na memória: nomes e mensagens nunca vão para o estado salvo.
const draft = { gift: 0, box: 0, pattern: 0, bow: 0, tag: 0, from: '', to: '', msg: '', built: false };
const TAG_ICON = { estrela: 'estrela', coracao: 'coracao', floco: 'floco', pinheiro: 'pinheiro' };

// ---------- Caixa 3D: tampa, laterais, fitas, laço e etiqueta são peças independentes ----------
function patternCss(pattern, box) {
  const ink = box === 3 ? 'rgba(185,28,43,.42)' : 'rgba(255,255,255,.34)';
  switch (PATTERNS[pattern]) {
    case 'listras': return `repeating-linear-gradient(135deg,${ink} 0 9px,transparent 9px 24px)`;
    case 'bolinhas': return `radial-gradient(circle,${ink} 0 4px,transparent 5px) 0 0/26px 26px,radial-gradient(circle,${ink} 0 4px,transparent 5px) 13px 13px/26px 26px`;
    case 'xadrez': return `linear-gradient(${ink} 50%,transparent 50%) 0 0/28px 28px,linear-gradient(90deg,${ink} 50%,transparent 50%) 0 0/28px 28px`;
    case 'flocos': {
      const s = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 36 36'><path d='M18 9v18M10.200 13.500l15.600 9M10.200 22.500l15.600-9' stroke='${ink}' stroke-width='2.200' stroke-linecap='round'/></svg>`;
      return `url("data:image/svg+xml,${encodeURIComponent(s)}") 0 0/36px 36px`;
    }
    default: return 'linear-gradient(transparent,transparent)';
  }
}
function giftBox(data, { label } = {}) {
  const face = c => h('i', { class: `f ${c}` });
  const toy = h('div', { class: 'gtoy' }, toyArt(GIFTS[data.gift].id));
  const tag = h('div', { class: 'gtag' }, icon(TAG_ICON[TAGS[data.tag]]), label && h('span', {}, label));
  const lid = h('div', { class: 'glid' }, h('i', { class: 'lt' }), h('i', { class: 'lf' }), h('i', { class: 'lb' }), h('i', { class: 'll' }), h('i', { class: 'lr' }),
    h('div', { class: 'gbow' }, bowArt()), h('div', { class: 'gbow side' }, bowArt()));
  const box = h('div', { class: 'gbox' }, face('back'), face('left'), h('i', { class: 'inside' }), toy, face('right'), h('i', { class: 'f front' }), tag, lid);
  const wrap = h('div', { class: 'gbox-wrap', 'aria-hidden': 'true' }, h('i', { class: 'grays' }), h('i', { class: 'gshadow' }), box);
  const api = {
    el: wrap, box, lid, toy, tag,
    paint(d) {
      wrap.style.setProperty('--paper', BOX_COLORS[d.box]);
      wrap.style.setProperty('--bow', BOW_COLORS[d.bow]);
      wrap.style.setProperty('--pattern', patternCss(d.pattern, d.box));
      toy.replaceChildren(toyArt(GIFTS[d.gift].id));
      tag.replaceChildren(icon(TAG_ICON[TAGS[d.tag]]), label ? h('span', {}, label) : '');
    }
  };
  api.paint(data);
  return api;
}
const describe = d => `Caixa ${BOX_NAMES[d.box].toLowerCase()}, estampa ${PATTERN_NAMES[d.pattern].toLowerCase()}, laço ${BOW_NAMES[d.bow].toLowerCase()}, com ${GIFTS[d.gift].name.toLowerCase()}.`;

// ================= FÁBRICA =================
export async function open(ctx) {
  await loadCss('styles/scenes.css');
  openScene({ id: 'fabrica', theme: 'oficina', title: 'Fábrica de brinquedos', kicker: 'Bancada de montagem', render: (body, api) => chooseToy(ctx, body, api) });
}

function gears() {
  return h('div', { class: 'gears', 'aria-hidden': 'true' }, icon('engrenagem', 'g1'), icon('engrenagem', 'g2'), icon('engrenagem', 'g3'));
}
function steps(n) {
  return h('ol', { class: 'fab-steps', 'aria-label': `Etapa ${n} de 3` }, ...['Presente', 'Embalagem', 'Montagem'].map((t, i) => h('li', { class: i + 1 === n ? 'now' : i + 1 < n ? 'done' : '' }, h('b', {}, i + 1 < n ? icon('check') : String(i + 1)), t)));
}

// Etapa 1: escolher o presente na esteira
function chooseToy(ctx, body, api) {
  const list = h('div', { class: 'toys', role: 'radiogroup', 'aria-label': 'Escolha o presente' }, ...GIFTS.map((g, i) => {
    const b = h('button', { type: 'button', class: 'toy', role: 'radio', 'aria-checked': String(draft.gift === i), style: { '--i': i }, onclick: () => {
      draft.gift = i; buzz(8);
      list.querySelectorAll('.toy').forEach((el, k) => el.setAttribute('aria-checked', String(k === i)));
      burstAt(b, { count: 8, spread: 46 });
      name.textContent = g.name;
    } }, toyArt(g.id), h('span', {}, g.name));
    return b;
  }));
  const name = h('b', {}, GIFTS[draft.gift].name);
  body.append(h('div', { class: 'fab' },
    gears(), steps(1),
    h('p', { class: 'fab-lead' }, 'Os duendes ligaram a esteira. Qual presente vai para a caixa?'),
    list,
    h('div', { class: 'belt', 'aria-hidden': 'true' }),
    h('div', { class: 'fab-bar' }, h('p', {}, 'Escolhido: ', name), button('Embrulhar', { icon: 'presente', onclick: () => api.step((b, a) => wrapToy(ctx, b, a)) }))
  ));
}

// Etapa 2: personalizar a embalagem com a caixa mudando ao vivo
function wrapToy(ctx, body, api) {
  const box = giftBox(draft);
  box.el.classList.add('open-lid', 'peek');
  const live = h('p', { class: 'sr', role: 'status' });
  const group = (title, key, names, swatch) => h('fieldset', { class: 'opt' }, h('legend', {}, title),
    h('div', { class: 'chips' }, ...names.map((n, i) => h('button', {
      type: 'button', class: `chip${swatch ? ' sw' : ''}`, 'aria-pressed': String(draft[key] === i), 'aria-label': swatch ? n : null, title: n,
      style: swatch ? { '--c': swatch[i] } : null,
      onclick: e => {
        draft[key] = i; buzz(8);
        e.currentTarget.parentNode.querySelectorAll('.chip').forEach((el, k) => el.setAttribute('aria-pressed', String(k === i)));
        box.paint(draft);
        box.box.animate([{ transform: 'rotateX(-22deg) rotateY(-34deg) scale(1.06)' }, { transform: 'rotateX(-22deg) rotateY(-34deg) scale(1)' }], { duration: 260, easing: 'ease-out' });
        live.textContent = describe(draft);
      }
    }, swatch ? null : (key === 'tag' ? [icon(TAG_ICON[TAGS[i]]), h('span', {}, n)] : n)))));
  body.append(h('div', { class: 'fab' },
    steps(2),
    h('div', { class: 'bench' }, box.el),
    live,
    group('Cor da caixa', 'box', BOX_NAMES, BOX_COLORS),
    group('Estampa do papel', 'pattern', PATTERN_NAMES),
    group('Cor do laço', 'bow', BOW_NAMES, BOW_COLORS),
    group('Etiqueta', 'tag', TAG_NAMES),
    h('div', { class: 'fab-bar' },
      button('Trocar presente', { kind: 'ghost', onclick: () => api.step((b, a) => chooseToy(ctx, b, a)) }),
      button('Montar', { icon: 'brilho', onclick: () => api.step((b, a) => assemble(ctx, b, a)) }))
  ));
}

// Etapa 3: montagem. O presente entra, a tampa fecha, a fita envolve, o laço e a etiqueta chegam.
async function assemble(ctx, body, api) {
  const box = giftBox(draft);
  const status = h('p', { class: 'fab-status', role: 'status' }, 'Preparando a bancada…');
  const end = h('div', { class: 'fab-end' });
  body.append(h('div', { class: 'fab' }, gears(), steps(3), h('div', { class: 'bench tall' }, box.el), status, end));
  let alive = true;
  api.onCleanup(() => { alive = false; });
  const say = t => { status.textContent = t; };
  if (!reduced()) {
    box.el.classList.add('open-lid', 'no-ribbon', 'no-bow', 'no-tag', 'toy-up');
    await wait(450); if (!alive) return;
    say('O presente entra na caixa…'); box.el.classList.remove('toy-up');
    await wait(800); if (!alive) return;
    say('A tampa fecha…'); box.el.classList.remove('open-lid'); buzz(10);
    await wait(620); if (!alive) return;
    say('A fita envolve a caixa…'); box.el.classList.remove('no-ribbon');
    await wait(620); if (!alive) return;
    say('O laço aparece…'); box.el.classList.remove('no-bow'); buzz(10);
    await wait(520); if (!alive) return;
    say('A etiqueta é colocada…'); box.el.classList.remove('no-tag');
    await wait(520); if (!alive) return;
    box.el.classList.add('hop');
    burstAt(box.box, { count: 30, spread: 150 }); buzz(30);
  }
  const res = ctx.store.addGiftOrder(GIFTS[draft.gift].id);
  draft.built = true;
  say('Presente preparado com sucesso!');
  status.classList.add('done');
  end.append(
    h('p', { class: 'fab-note' }, icon('lista'), res.ok ? `Pedido nº ${res.order.id.toLocaleString('pt-BR')} recebido. Agora é com os duendes.` : 'Pedido recebido. Agora é com os duendes.'),
    h('div', { class: 'actions' },
      button('Escrever uma mensagem', { icon: 'carta', kind: 'wide', onclick: () => openTree(ctx) }),
      button('Enviar para alguém', { icon: 'compartilhar', kind: 'alt wide', onclick: () => openTree(ctx) }),
      button('Montar outro presente', { icon: 'repetir', kind: 'ghost wide', onclick: () => api.step((b, a) => chooseToy(ctx, b, a)) }))
  );
}

// ================= ÁRVORE: PRESENTE VIRTUAL =================
export async function openTree(ctx, { share: ready } = {}) {
  await loadCss('styles/scenes.css');
  ctx.store.visit('arvore');
  openScene({ id: 'arvore', theme: 'arvore', title: 'Presente virtual', kicker: 'Debaixo da árvore', render: (body, api) => (ready ? share(ctx, body, api, ready) : compose(ctx, body, api)) });
}

function compose(ctx, body, api) {
  const box = giftBox(draft);
  const field = (key, label, max, hint) => {
    const input = h('input', { type: 'text', name: key, maxlength: max, value: draft[key], autocomplete: 'off', autocapitalize: 'words', placeholder: hint, 'aria-describedby': `e-${key}`, oninput: e => { draft[key] = e.target.value; } });
    return h('label', { class: 'field' }, h('span', {}, label), input, h('span', { class: 'erro', id: `e-${key}`, role: 'alert' }));
  };
  const count = h('small', {}, `${Array.from(draft.msg).length}/${LIMITS.msg}`);
  const msg = h('textarea', { name: 'msg', maxlength: LIMITS.msg * 2, rows: 4, placeholder: 'Que este Natal seja tão especial quanto você.', 'aria-describedby': 'e-msg', oninput: e => {
    draft.msg = e.target.value; count.textContent = `${Array.from(draft.msg).length}/${LIMITS.msg}`;
    count.classList.toggle('over', Array.from(draft.msg).length > LIMITS.msg);
  } }, draft.msg);
  const form = h('form', { class: 'sheet card-form', novalidate: true, onsubmit: e => {
    e.preventDefault();
    let first = null;
    const fail = (key, text) => { form.querySelector(`#e-${key}`).textContent = text; first = first || form.querySelector(`[name=${key}]`); };
    ['from', 'to', 'msg'].forEach(k => { form.querySelector(`#e-${k}`).textContent = ''; });
    if (!draft.from.trim()) fail('from', 'Diga quem está enviando.');
    if (!draft.to.trim()) fail('to', 'Diga quem vai receber.');
    if (!draft.msg.trim()) fail('msg', 'Escreva um recado para o cartão.');
    else if (Array.from(draft.msg.trim()).length > LIMITS.msg) fail('msg', `O cartão comporta até ${LIMITS.msg} caracteres.`);
    if (first) { first.focus(); return; }
    const data = validate(draft);
    if (!data) { toast('Confira os campos do cartão.', 'erro'); return; }
    Object.assign(draft, data);
    buzz();
    api.step((b, a) => share(ctx, b, a, data));
  } },
    h('h3', {}, 'Escreva o cartão'),
    h('div', { class: 'duo' }, field('from', 'De', LIMITS.name, 'Seu apelido'), field('to', 'Para', LIMITS.name, 'Quem recebe')),
    h('label', { class: 'field' }, h('span', {}, 'Mensagem', count), msg, h('span', { class: 'erro', id: 'e-msg', role: 'alert' })),
    button('Preparar a surpresa', { type: 'submit', kind: 'wide', icon: 'brilho' }),
    h('p', { class: 'note' }, 'A mensagem viaja dentro do próprio link: qualquer pessoa com o link pode ler. Use apelidos e não escreva telefone, endereço ou outros dados pessoais.')
  );
  body.append(h('div', { class: 'tree-scene' },
    h('p', { class: 'tree-lead' }, draft.built ? 'Seu presente está pronto. Falta o cartão.' : 'Mande uma surpresa para alguém abrir no celular.'),
    h('div', { class: 'bench aura' }, box.el),
    h('button', { type: 'button', class: 'linkish', onclick: () => ctx.go('fabrica') }, icon('fabrica'), h('span', {}, `${GIFTS[draft.gift].name} · trocar presente ou embalagem`)),
    form
  ));
}

function giftUrl(data) {
  const url = new URL(location.href);
  url.search = ''; url.hash = `p=${encode(data)}`;
  return url.href;
}
function share(ctx, body, api, data) {
  const url = giftUrl(data);
  const box = giftBox(data, { label: `Para ${data.to}` });
  const text = `${data.to}, deixei uma surpresa de Natal para você na Vila do Papai Noel. Toque para abrir:`;
  const link = h('input', { type: 'text', readonly: true, value: url, 'aria-label': 'Link do presente', onfocus: e => e.target.select() });
  body.append(h('div', { class: 'tree-scene' },
    h('p', { class: 'tree-lead' }, `Surpresa pronta para ${data.to}!`),
    h('div', { class: 'bench aura' }, box.el),
    h('div', { class: 'sheet share' },
      h('h3', {}, 'Envie o link do presente'),
      h('label', { class: 'field' }, h('span', {}, 'Link da surpresa'), link),
      h('div', { class: 'actions' },
        button('Copiar link', { icon: 'copiar', kind: 'wide', onclick: async e => {
          const okCopy = await copyText(url);
          if (!okCopy) { link.focus(); link.select(); }
          toast(okCopy ? 'Link copiado. Agora é só colar na conversa.' : 'Selecionei o link. Copie com o seu teclado.', okCopy ? 'ok' : 'info');
          burstAt(e.currentTarget, { count: 10, spread: 60 });
        } }),
        navigator.share && button('Compartilhar', { icon: 'compartilhar', kind: 'alt wide', onclick: async () => { try { await navigator.share({ title: 'Um presente de Natal para você', text, url }); } catch { /* cancelado */ } } }),
        published && h('a', { class: 'btn alt wide', href: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, target: '_blank', rel: 'noopener' }, icon('whatsapp'), h('span', {}, 'Enviar pelo WhatsApp')),
        button(`Ver como ${data.to} vai receber`, { icon: 'presente', kind: 'ghost wide', onclick: () => openReceived(ctx, data, { preview: true }) }),
        button('Editar o cartão', { kind: 'ghost wide', onclick: () => api.step((b, a) => compose(ctx, b, a)) })),
      !published && h('p', { class: 'note' }, 'Prévia local: este link só abre neste computador. Depois da publicação, ele funciona em qualquer celular e o botão do WhatsApp aparece aqui.'),
      h('p', { class: 'note' }, 'Qualquer pessoa com o link pode ver a mensagem. Nada fica guardado em servidor.')
    )
  ));
}

// ================= RECEBIMENTO =================
export async function openReceived(ctx, raw, { preview = false } = {}) {
  await loadCss('styles/scenes.css');
  const data = validate(raw);
  if (!data) { toast('Este link de presente está incompleto. Que tal criar um novo?', 'erro'); return; }
  openScene({
    id: 'surpresa', theme: 'arvore', title: 'Uma surpresa de Natal', kicker: 'Presente virtual',
    onClose() { if (/^#p=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); },
    render: (body, api) => closed(body, api)
  });

  function closed(body, api) {
    const box = giftBox(data, { label: `Para ${data.to}` });
    box.el.classList.add('waiting');
    const hit = h('button', { type: 'button', class: 'gift-hit', 'aria-label': `Abrir o presente de ${data.from}` }, h('span', { class: 'bench' }, box.el));
    const lead = h('div', { class: 'recv-text' },
      h('p', { class: 'recv-to' }, data.to, ','),
      h('p', { class: 'recv-line' }, h('b', {}, data.from), ' deixou uma surpresa para você.'),
      h('p', { class: 'recv-hint' }, icon('brilho'), 'Toque no presente para abrir.'));
    const stage = h('div', { class: 'recv' }, h('i', { class: 'tree-glow', 'aria-hidden': 'true' }), lead, hit);
    body.append(stage);
    let opened = false;
    hit.addEventListener('click', async () => {
      if (opened) return; opened = true;
      hit.disabled = true;
      await unwrap(box, stage, lead);
      if (hit.isConnected) reveal(body, api, stage);
    });
  }

  // 1. reage ao toque  2. o laço se desfaz  3. a tampa abre  4. raios dourados  5. partículas  6. presente revelado
  async function unwrap(box, stage, lead) {
    if (reduced()) return;
    buzz(15);
    box.el.classList.remove('waiting');
    lead.classList.add('away');
    box.el.classList.add('shake');
    await wait(620);
    box.el.classList.remove('shake');
    box.el.classList.add('no-bow', 'untie');
    await wait(260);
    box.el.classList.add('no-ribbon', 'no-tag');
    await wait(480);
    buzz(25);
    box.el.classList.add('lid-off', 'rays');
    stage.classList.add('lit');
    await wait(360);
    burstAt(box.box, { count: 36, spread: 190 });
    await wait(240);
    box.el.classList.add('toy-out');
    await wait(1050);
    burstAt(box.box, { count: 18, spread: 120 });
    box.el.classList.add('fade');
    await wait(420);
  }

  // 7. a mensagem surge em um cartão especial
  function reveal(body, api, stage) {
    const gift = GIFTS[data.gift];
    stage.replaceWith(h('div', { class: 'recv done' },
      h('i', { class: 'tree-glow', 'aria-hidden': 'true' }),
      h('div', { class: 'recv-toy' }, h('i', { class: 'halo', 'aria-hidden': 'true' }), toyArt(gift.id)),
      h('p', { class: 'recv-gift' }, `Você ganhou: ${gift.name.toLowerCase()}!`),
      h('article', { class: 'sheet letter-card', tabindex: -1 },
        h('p', { class: 'lc-to' }, `Para ${data.to}`),
        h('p', { class: 'lc-msg' }, data.msg),
        h('p', { class: 'lc-from' }, 'Com carinho,'),
        h('p', { class: 'lc-sign' }, data.from)),
      h('div', { class: 'actions' },
        preview
          ? button('Voltar para enviar', { icon: 'compartilhar', kind: 'wide', onclick: () => openTree(ctx, { share: data }) })
          : button('Criar um presente também', { icon: 'presente', kind: 'wide', onclick: () => { api.close(); ctx.go('fabrica'); } }),
        button('Abrir novamente', { icon: 'repetir', kind: 'alt wide', onclick: () => api.step(closed) }),
        !preview && navigator.share && button('Compartilhar a vila', { icon: 'compartilhar', kind: 'ghost wide', onclick: async () => { try { await navigator.share({ title: 'A Vila do Papai Noel', text: 'Explore a vila e descubra a passagem secreta.', url: location.origin + location.pathname }); } catch { /* cancelado */ } } }),
        button('Explorar a vila', { icon: 'pinheiro', kind: 'ghost wide', onclick: () => api.close() })),
      h('p', { class: 'note light' }, 'Presente de faz de conta. A Vila do Papai Noel é uma experiência de Natal criada pela Marcos Dev.')
    ));
    body.scrollTop = 0;
    body.querySelector('.letter-card')?.focus({ preventScroll: true });
  }
}
