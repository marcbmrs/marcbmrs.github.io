// Tela, salvamento e tempo. As regras ficam em engine.js.
(function () {
  const D = RLData, ic = RLIcon, snd = RLSound, { fmt, icon, foeIcon, Renderer } = RLRender, KEY = 'random-legion-v1' /* nome antigo do jogo: nao mudar, guarda o progresso de quem ja joga */, AWAY_MIN = 30;
  const $ = s => document.querySelector(s), panel = $('#panel'), dlg = $('#dialog');
  const seed = () => crypto.getRandomValues(new Uint32Array(1))[0];
  let game = load() || fresh(), acc = 0, last = 0, lastKey = '', saveT = 0, away = null, broken = false;
  const view = new Renderer($('#field')), title = $('#title');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width: 759px)'), low = matchMedia('(max-width: 759px) and (max-height: 740px)'); // celular em pe; low: tela baixa ou navegador com barras
  // Computador: origem, acampamento, batalha e premio tomam a janela inteira, com a cena no fundo. Janelas menores seguem com a tela antiga.
  const desk = matchMedia('(min-width: 1180px) and (min-height: 580px)'), dk = () => desk.matches && ['origin', 'map', 'battle', 'reward'].includes(game.run.phase), inplace = () => phone.matches || dk();

  function fresh() { const meta = RL.newMeta(); return { meta, run: RL.newRun(meta, seed()), started: false, auto: false, paused: false, speed: 1, savedAt: Date.now() }; }
  function load() {
    try { const g = JSON.parse(localStorage.getItem(KEY)); return g && g.meta && g.meta.v === 1 && g.run ? g : null; } catch (e) { return null; }
  }
  function save() {
    if (away) return; // o tempo ausente so vale depois de simulado por inteiro
    game.savedAt = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(game)); broken = false; } catch (e) { broken = true; }
  }

  // ---------- pecas visuais ----------
  const num = v => (Math.abs(v) >= 1 ? Math.round(v * 100) : Math.round(v * 1000) / 10).toString().replace('.', ',');
  const FEM = ['comum', 'incomum', 'rara', 'épica', 'lendária', 'mítica'];
  // Nome curto e grupo de cada bonus somado.
  const STATS = [
    ['Ataque', 'atk', { dmg: 'Dano', aspd: 'Velocidade', crit: 'Chance de crítico', critd: 'Dano crítico', splash: 'Explosão', execute: 'Execução', boss: 'Contra chefes' }],
    ['Defesa', 'def', { hp: 'Vida', armor: 'Armadura', dodge: 'Esquiva', shield: 'Escudo inicial', regen: 'Cura por segundo', leech: 'Roubo de vida', revive: 'Reviver', thorns: 'Dano devolvido' }],
    ['Fortuna', 'luk', { gold: 'Ouro', luck: 'Sorte', recruit: 'Recrutar inimigo', clones: 'Clones', cap: 'Vagas extras', scout: 'Escolher inimigo' }],
    ['Inimigos mais fracos', 'foe', { slow: 'Lentidão', weak: 'Vida retirada' }],
  ];
  const RANK = ['Inativa', 'Bronze', 'Prata', 'Ouro', 'Prisma'];
  // Acima disto o motor ignora o excesso.
  const LIMIT = { armor: 0.7, dodge: 0.6, execute: 0.35, revive: 1, crit: 0.97, splash: 1, slow: 0.6, weak: 0.6, recruit: 0.5 };
  const maxed = (k, v) => LIMIT[k] && v >= LIMIT[k];
  const tone = {}; for (const [, c, o] of STATS) for (const k in o) tone[k] = c;
  const toneOf = k => tone[k] || (['greed', 'chaos', 'solo', 'mix', 'rank'].includes(k) ? 'atk' : 'spec');
  const isPct = k => D.MODS[k][0] === '%';
  const val = (k, v) => (v < 0 ? '−' : k === 'execute' ? '' : '+') + (isPct(k) ? num(Math.abs(v)) + '%' : Math.max(1, Math.round(Math.abs(v))));
  // Bonus so de algumas tropas: f_ e_ faccao, r_ papel, j_ n_ p_ funcao. EMB: emblema, conta como tropa a mais.
  const SOME = /^[frjnpe]_/, EMB = /^[ne]_/;
  const nameOf = k => 'fe'.includes(k[0]) ? D.FACTIONS[k.slice(2)].name : k[0] === 'r' ? ({ r_tank: 'Guardiões', r_melee: 'Duelistas e Assassinos', r_ranged: 'Atiradores', r_special: 'Devastadores e Curandeiros' })[k] : D.JOBS[k.slice(2)].many;
  const whose = k => k[0] === 'e' ? `da facção ${nameOf(k)}` : `dos ${nameOf(k)}`;
  const hits = (k, id) => k.slice(2) === ({ f: facKey(id), e: facKey(id), r: D.UNITS[id].role })[k[0]] || 'jnp'.includes(k[0]) && k.slice(2) === D.UNITS[id].job;
  function modText(k, v) {
    if (k === 'execute') return 'de vida ou menos: executa o inimigo';
    if (k === 'clones') return Math.round(v) === 1 ? 'clone no início da luta' : 'clones no início da luta';
    if (k === 'cap') return Math.round(v) === 1 ? 'vaga no exército' : 'vagas no exército';
    if (k === 'scout') return 'inimigos a mais para ver e escolher antes de cada luta';
    if (EMB.test(k)) return Math.round(v) === 1 ? `tropa a mais na conta ${whose(k)}` : `tropas a mais na conta ${whose(k)}`;
    return D.MODS[k].slice(2);
  }
  // Frase curta para as tres cartas lado a lado no celular; a completa fica onde ha espaco.
  const SHORT = { dmg: 'dano', hp: 'vida', aspd: 'velocidade de ataque', crit: 'chance de crítico', critd: 'dano crítico', armor: 'menos dano sofrido', dodge: 'esquiva', leech: 'roubo de vida', regen: 'cura por segundo', gold: 'ouro', splash: 'chance de explosão', revive: 'chance de reviver', thorns: 'dano devolvido', luck: 'sorte', boss: 'dano em chefes', recruit: 'chance de recrutar inimigo', execute: 'de vida ou menos: inimigo morre', chaos: 'dano por facção', shield: 'vida em escudo', slow: 'inimigo mais lento', weak: 'vida tirada do inimigo', greed: 'dano a cada 100 de ouro', solo: 'dano por vaga livre', scout: 'inimigos para escolher', mix: 'dano e vida por função diferente', rank: 'dano e vida por nível de função', r_tank: 'dano e vida: Guardiões', r_melee: 'dano e vida: Duelistas e Assassinos', r_ranged: 'dano e vida: Atiradores', r_special: 'dano e vida: Devastadores e Curandeiros' };
  for (const j in D.JOBS) Object.assign(SHORT, { ['j_' + j]: 'dano e vida: ' + D.JOBS[j].many, ['p_' + j]: 'efeito da função: ' + D.JOBS[j].many, ['n_' + j]: 'na conta dos ' + D.JOBS[j].many });
  for (const f in D.FACTIONS) SHORT['e_' + f] = 'na conta: ' + D.FACTIONS[f].name;
  const fxLi = (icn, cls, big, text) => { const s = SHORT[icn]; return `<li class="${cls}"><span class="fi">${ic(icn)}</span><span><b>${big}</b> ${s ? `<span class="lg">${text}</span><span class="sm">${s}</span>` : text}</span></li>`; };
  const fx = (mods, q, extra) => { const l = Object.keys(mods).map(k => fxLi(k, mods[k] < 0 ? 'neg' : 't-' + toneOf(k), val(k, mods[k] * (q || 1)), modText(k, mods[k] * (q || 1)))).concat(extra || []); return l.length ? `<ul class="fx">${l.join('')}</ul>` : ''; };
  const pips = n => `<span class="pips" style="color:${D.STAR_COLORS[n - 1]}" role="img" aria-label="${n} estrela${n > 1 ? 's' : ''}">${ic.line('glory').repeat(n)}</span>`;
  const btn = (act, html, cls, off, arg) => `<button class="${cls || ''}" data-act="${act}" data-i="${arg == null ? '' : arg}" ${off ? 'disabled' : ''}>${html}</button>`;
  const coin = n => `<span class="price">${ic('gold')}${n}</span>`;
  const roleOf = id => D.JOBS[D.UNITS[id].job].name, facKey = id => D.UNITS[id].faction, facOf = id => D.FACTIONS[facKey(id)].name;
  // Insignias sobre o personagem: faccao em cima a esquerda, funcao embaixo a direita.
  const marks = id => `<span class="mk mf f-${facKey(id)}" title="${facOf(id)}">${ic('f_' + facKey(id))}</span><span class="mk mj" title="${roleOf(id)}">${ic('j_' + D.UNITS[id].job)}</span>`;
  const face = (id, star) => `<span class="face f-${facKey(id)}"><img src="${icon(id)}" alt="">${marks(id)}${star ? pips(star) : ''}</span>`;
  const role = id => `<span class="role">${ic('j_' + D.UNITS[id].job)}${roleOf(id)}</span>`;
  // Forma diz o que e: origem = escudo, bencao = circulo, reliquia = losango. Cor diz a raridade.
  const medal = (type, x) => type === 'origin' ? `<span class="medal origin"><img src="assets/origins/${x.id}.webp" alt=""></span>` : `<span class="medal ${type}"><img src="assets/icons/${type[0]}_${x.id}.webp" alt=""></span>`;
  const dictOf = t => t === 'relic' ? RL.REL : t === 'origin' ? RL.ORI : RL.BLESS;
  const convertFx = x => x.convert ? [fxLi('f_' + x.convert, 't-spec', 'Metade', `das outras tropas vira ${D.FACTIONS[x.convert].name}`)] : [];

  // Barra de sinergia com um trecho por nivel; 'plus' mostra o que uma escolha acrescentaria.
  function tierBar(n, plus) {
    let lo = 0;
    return `<span class="tiers" aria-hidden="true">${RL.TIERS.map((t, j) => { const p = v => Math.max(0, Math.min(1, (v - lo) / (t - lo))) * 100, h = `<span class="k${j + 1} ${n >= t ? 'full' : ''}"><i style="width:${p(n + (plus || 0))}%" class="plus"></i><i style="width:${p(n)}%"></i><b>${t}</b></span>`; lo = t; return h; }).join('')}</span>`;
  }
  const affected = mods => { const k = Object.keys(mods).filter(x => SOME.test(x)); if (!k.length) return -1; return game.run.army.filter(u => k.some(x => hits(x, u.id))).length; };
  const twins = (id, star) => RL.twins(game.run, id, star);

  // Quantas tropas da faccao lutariam juntas depois da escolha (fundir tres em uma diminui a conta).
  function synAfter(id, star, n) {
    const run = game.run, f = facKey(id), t = Object.assign({}, run, { army: run.army.slice(), bench: RL.benchOf(run).slice(), seenNew: run.seenNew.slice() }), swap = RL.crowd(run, id, star, n);
    if (swap) t.metaMods = Object.assign({}, run.metaMods, { cap: 99 });
    for (let i = 0; i < n; i++) RL.addUnit(t, id, star);
    const own = RL.factionStrength(t)[f] || 0, out = swap ? Math.max(0, t.army.length - Math.max(run.army.length, RL.capOf(run))) : 0;
    return own - Math.max(0, out - run.army.filter(u => facKey(u.id) !== f).length);
  }
  const tropas = n => `${n} tropa${n === 1 ? '' : 's'}`;
  const bondText = (f, t) => RL.BOND[t] ? `<span class="nb">${ic('dmg')}<b>+${Math.round(RL.BOND[t] * 100)}%</b> de dano e vida só para ${D.FACTIONS[f].name}</span>` : '';
  function rewardCard(o, i) {
    if (o.type === 'unit') {
      const f = facKey(o.id), n = RL.factionStrength(game.run)[f] || 0, to = synAfter(o.id, o.star, o.n), a = RL.tierOf(n), b = RL.tierOf(to);
      return `<button class="card" ${pickAttr(i)} data-act="choose" data-i="${i}"><span class="band f-${f}">${face(o.id, o.star)}<span><small>${joins(o.id, o.star, o.n) ? 'Melhora tropa' : o.n > 1 ? `+${o.n} tropas` : '+1 tropa'}</small><b>${D.UNITS[o.id].name}</b></span></span>
        <span class="inner">${role(o.id)}${outcome(o.id, o.star, o.n)}<span class="syn-pre f-${f}">${ic('f_' + f)}<span><span class="lg">${facOf(o.id)}: tropas</span><span class="sm">Tropas</span> ${n} → <b>${to}</b>${tierBar(n, Math.max(0, to - n))}</span></span>${b > a ? `<span class="tag"><span class="lg">Sinergia sobe para</span><span class="sm">Sinergia</span> ${RANK[b]}</span>` : b < a ? `<span class="tag bad"><span class="lg">Sinergia cai para</span><span class="sm">Cai para</span> ${RANK[b]}</span>` : ''}</span></button>`;
    }
    const x = dictOf(o.type)[o.id], hit = x.convert ? -1 : affected(x.mods); // o portal ja diz o que transforma
    return `<button class="card" ${pickAttr(i)} data-act="choose" data-i="${i}"><span class="band r${o.r}">${medal(o.type, x)}<span><small>${o.type === 'relic' ? 'Relíquia' : 'Bênção'} ${FEM[o.r]}</small><b>${x.name}</b></span></span><span class="inner">${fx(x.mods, o.q, convertFx(x))}${hit >= 0 ? `<span class="tag ${hit ? '' : 'off'}">${hit ? `<span class="lg">Afeta ${hit} de ${game.run.army.length} tropas suas</span><span class="sm">${hit} de ${game.run.army.length} tropas</span>` : '<span class="lg">Nenhuma tropa sua usa isso ainda</span><span class="sm">Nenhuma tropa usa</span>'}</span>` : ''}</span></button>`;
  }
  // No celular, tocar numa carta so marca; o botao do meio confirma.
  let picked = -1, pickKey = '';
  const pickAttr = i => phone.matches ? `aria-pressed="${picked === i}"` : '';
  const autoBtn = wide => `<button class="pauto" data-act="auto" aria-pressed="${!!game.auto}" aria-label="Automático">${pic('auto')}${wide ? 'Automático' : ''}</button>`;
  const cardsHtml = () => `${phone.matches ? '' : autoNote()}<div class="cards trio">${game.run.options.map(rewardCard).join('')}</div>${phone.matches ? mineHtml() : `<div class="row deals">${rollBtn('Trocar prêmios', 'Mostra outros três')}</div>`}`;
  // Celular: o exercito numa linha so, para conferir antes de escolher o premio. Tocar abre a aba inteira.
  const mineHtml = () => `<button class="mine1" data-act="tab" data-i="army" aria-label="Ver exército: ${game.run.army.length} de ${RL.capOf(game.run)} tropas"><b>${game.run.army.length}/${RL.capOf(game.run)}</b><span>${groupsOf(game.run).slice(0, 7).map(u => `<i>${face(u.id, u.star)}${u.n > 1 ? `<em>${u.n}×</em>` : ''}</i>`).join('')}</span></button>`;
  const modal = html => phone.matches ? `<div class="pmodal">${game.auto ? autoBtn() : ''}${html}</div>` : html;
  // Premio no computador: carta deitada, com a tecla a vista. data-hit diz quais tropas acendem ao passar o mouse.
  const TEAM = k => ['atk', 'def'].includes(toneOf(k)) || ['chaos', 'solo', 'greed', 'mix', 'rank'].includes(k);
  const deskCap = (i, cls, fig, small, name, body, foot, hit, act, off) => `<button class="dc ${cls}" data-act="${act || 'choose'}" data-i="${i}" data-key="${i + 1}" data-hit="${hit}" ${off ? 'disabled' : ''}><kbd aria-hidden="true">${i + 1}</kbd><span class="dfig">${fig}</span><span class="dtext"><small>${small}</small><b>${name}</b>${body}</span>${foot}</button>`;
  function deskCard(o, i, shop) { // shop: a tropa esta a venda no acampamento
    const run = game.run, cap = (cls, fig, small, name, body, foot, hit) => deskCap(i, cls, fig, small, name, body, `<span class="dfoot">${foot}</span>`, hit);
    if (shop) { // a venda: so desenho, estrelas, nome e preco
      const poor = !o.sold && run.gold < o.price;
      return deskCap(i, `f-${facKey(o.id)} dsale r${costOf(o.id) - 1} ${o.sold ? 'sold' : poor ? 'poor' : ''}`, face(o.id, o.star), o.sold ? 'Contratada' : '', D.UNITS[o.id].name, '', `<span class="dfoot dpay">${o.sold ? ic('check') : `<span class="dprice">${ic('gold')}${o.price}${poor ? `<span class="sr">, ${lacks(o.price)}</span>` : ''}</span>`}</span>`, o.sold ? '' : `f_${facKey(o.id)} u_${o.id}|${o.star}`, 'buy', o.sold || poor);
    }
    if (o.type === 'unit') {
      const f = facKey(o.id), n = RL.factionStrength(run)[f] || 0, to = synAfter(o.id, o.star, o.n), a = RL.tierOf(n), b = RL.tierOf(to), have = twins(o.id, o.star), top = o.star >= RL.MAX_STAR, up = joins(o.id, o.star, o.n), out = RL.crowd(run, o.id, o.star, o.n);
      return cap(`f-${f} dunit`, face(o.id, o.star), `${up ? 'Melhora' : o.n > 1 ? `+${o.n} tropas` : '+1 tropa'}, ${roleOf(o.id)}`, D.UNITS[o.id].name,
        `<span class="dl">${ic('f_' + f)}${facOf(o.id)} ${n} → <b>${to}</b>${a === b ? '' : `<i class="${b < a ? 'neg' : 'pos'}">${b > a ? 'sobe para' : 'cai para'} ${RANK[b].toLowerCase()}</i>`}</span><span class="dl">${up ? `+${Math.round((RL.STAR - 1) * 100)}% ataque e vida` : out ? 'Escolha quem sai' : RL.isFull(run) ? 'Vai para o banco' : 'Entra na luta'}</span>`,
        up ? `Vira ${stars(o.star + 1)}` : top ? 'Nível máximo' : `${have + o.n} de 3 para ${stars(o.star + 1)}`, `f_${f} u_${o.id}|${o.star}`);
    }
    const x = dictOf(o.type)[o.id], keys = Object.keys(x.mods), some = keys.filter(k => /^[fr]_/.test(k)), all = keys.some(k => !some.includes(k) && TEAM(k)), n = run.army.length, hit = x.convert ? -1 : all ? n : some.length ? affected(x.mods) : -1;
    return cap(`r${o.r}`, medal(o.type, x), `${o.type === 'relic' ? 'Relíquia' : 'Bênção'} ${FEM[o.r]}`, x.name, fx(x.mods, o.q, convertFx(x)), hit > 0 ? `Vale para ${hit} de ${n} tropas` : hit ? 'Vale para a partida toda' : 'Nenhuma tropa sua usa ainda', x.convert ? '' : all ? 'all' : some.join(' '));
  }
  function deskPrize() {
    const run = game.run, l = run.last, c = RL.rerollCost(run), f = run.freeRolls;
    const head = run.prep ? `${pic('subir')}<h2>Monte seu exército<small>Prêmio ${run.prepAll - run.prep + 1} de ${run.prepAll}, antes da batalha ${run.wave}</small></h2>` : `<img class="wban" src="assets/ui/vitoria.webp" alt="Vitória!"><h2>Escolha 1 prêmio</h2><div class="got"><span>${pic('ouro')}+${l.gold}<span class="sr"> de ouro</span></span>${l.drops.map(id => `<span>${medal('relic', RL.REL[id])}${RL.REL[id].name}</span>`).join('')}${l.recruits.map(id => `<span>${face(id)}${D.UNITS[id].name} entrou</span>`).join('')}</div>`;
    return `<section class="dwin"><header>${head}${game.paused ? btn('pause', 'Continuar', 'main') : ''}${autoBtn(true)}</header><div class="dcs">${run.options.map((o, i) => deskCard(o, i)).join('')}</div><div class="dft"><button data-act="reroll" data-i="" data-key="t" ${run.gold < c ? 'disabled' : ''}>${pic('trocar')}<b>Trocar os três</b><kbd aria-hidden="true">T</kbd><span>${c ? pay(c) : f > 1 ? f + ' grátis' : 'Grátis'}</span></button><button data-act="pass" data-i="" data-key="p"><b>Passar sem prêmio</b><kbd aria-hidden="true">P</kbd></button></div></section>`;
  }
  // Acampamento: contratar, trocar e lutar. Com batedores, Lutar mostra os inimigos no lugar das tropas a venda.
  let scouting = false;
  function deskCamp() {
    const run = game.run, many = run.options.length > 1, boss = run.options[0].boss, q = RL.rerollCost(run), f = run.freeRolls;
    const top = (img, t, sub) => `<header>${pic(img)}<h2>${t}<small>${sub}</small></h2>${oddsHtml()}${game.paused ? btn('pause', 'Continuar', 'main') : ''}${autoBtn(true)}</header>`;
    if (many && scouting) return `<section class="dwin">${top(boss ? 'chefe' : 'lutar', boss ? 'Qual chefe você encara?' : 'Quem você ataca?', 'Seus batedores acharam três')}<div class="dcs">${run.options.map(deskFoe).join('')}</div><div class="dft"><button data-act="scout" data-i="" data-key="v"><b>Voltar ao acampamento</b><kbd aria-hidden="true">V</kbd></button></div></section>`;
    return `<section class="dwin">${top('tropa', 'Acampamento', 'Prepare o exército para a próxima luta')}<div class="dcs">${run.shop.map((s, i) => deskCard(Object.assign({ n: 1 }, s), i, true)).join('')}</div><div class="dft dcamp">${RL.xpNeed(run) ? `<button data-act="xp" data-i="" data-key="r" ${run.gold < RL.XP_COST ? 'disabled' : ''}>${pic('melhoria')}<b>Comprar experiência<small>${xpBar(run)}</small></b><kbd aria-hidden="true">R</kbd><span>${coin(RL.XP_COST)}</span></button>` : ''}<button data-act="reroll" data-i="" data-key="t" ${run.gold < q ? 'disabled' : ''}>${pic('trocar')}<b>Trocar tropas<small>Mostra outras três</small></b><kbd aria-hidden="true">T</kbd><span>${q ? coin(q) : f > 1 ? f + ' grátis' : 'Grátis'}</span></button><button class="dgo ${boss ? 'boss' : ''}" data-act="${many ? 'scout' : 'choose'}" data-i="${many ? '' : 0}" data-key="l">${pic(boss ? 'chefe' : 'lutar')}<b>${boss ? 'Enfrentar o chefe' : 'Lutar'}</b><kbd aria-hidden="true">L</kbd></button></div></section>`;
  }
  function deskFoe(o, i) {
    const E = D.ENEMIES[o.kind], mine = RL.armyPower(game.run), p = RL.foePower(game.run, o), r = mine / p, c = r > 1.35 ? 'ok' : r > 0.95 ? 'mid' : 'bad';
    return deskCap(i, `dfoe e-${o.kind}`, `<img src="${foeIcon(o.kind, o.boss ? 'boss' : 'tank')}" alt="">`, `${o.boss ? 'Chefe, ' : ''}${E.name}`, o.place, `<span class="dl">${E.trait}</span><span class="dl">${o.boss ? 'Relíquia garantida' : `${['Prêmio menor', 'Prêmio', 'Prêmio maior'][o.danger]}: ${E.reward.toLowerCase()}`}</span>`, `<span class="dfoot odds ${c}"><b>${c === 'ok' ? 'Você é favorito' : c === 'mid' ? 'Luta parelha' : 'Muito arriscado'}</b><small>${fmt(mine)} contra ${fmt(p)}</small></span>`, '');
  }
  // Ao passar o mouse (ou o teclado) num premio, acende no exercito quem tem a ver com ele.
  let lit = '';
  function light(hit) {
    lit = hit || ''; const keys = lit.split(' ').filter(Boolean);
    for (const e of document.querySelectorAll('#army .fu[data-k]')) {
      const [id] = e.dataset.k.split('|'), bench = e.dataset.act === 'pseat', on = keys.includes('u_' + e.dataset.k) || !bench && (lit === 'all' || keys.some(k => SOME.test(k) && hits(k, id)));
      e.classList.toggle('lit', on); e.classList.toggle('dim', !!keys.length && !on && !bench);
    }
  }
  const hitOf = t => { const c = t && t.closest && t.closest('.dc'); return c ? c.dataset.hit : ''; };
  for (const [on, off] of [['pointerover', 'pointerout'], ['focusin', 'focusout']]) { panel.addEventListener(on, e => { if (dk()) light(hitOf(e.target)); }); panel.addEventListener(off, e => { if (dk()) light(hitOf(e.relatedTarget)); }); }
  const autoNote = () => game.auto ? '<p class="note">Automático ligado: a escolha sai em instantes, seguindo o seu estilo.</p>' : '';
  const pic = n => `<img class="pic" src="assets/ui/${n}.webp" alt="">`;
  const lacks = c => { const n = c - game.run.gold; return `falta${n > 1 ? 'm' : ''} ${n}`; };
  const pay = c => game.run.gold < c ? `<span class="lack">${ic('gold')}${c}<span class="sr">, ${lacks(c)}</span></span>` : coin(c);
  // Chance de cada custo aparecer na loja, na cor do custo. Muda com o nivel do exercito.
  const oddsHtml = () => `<div class="odds2" aria-label="Chance de cada custo na loja">${RL.oddsOf(game.run).map((p, i) => p ? `<span class="r${i}"><i>${i + 1}</i>${p}%</span>` : '').join('')}</div>`;
  const costOf = id => D.UNITS[id].cost;
  // Experiencia: barra ate o proximo nivel. Cada nivel abre uma vaga na luta.
  const xpBar = run => `<span class="xpb" role="img" aria-label="Nível ${RL.levelOf(run)}, ${run.xp || 0} de ${RL.xpNeed(run)} de experiência"><i style="width:${(run.xp || 0) / RL.xpNeed(run) * 100}%"></i><u>${run.xp || 0}/${RL.xpNeed(run)}</u></span>`;
  const xpBtn = name => RL.xpNeed(game.run) ? dealBtn('xp', 'melhoria', name, xpBar(game.run), RL.XP_COST) : '';
  const rollBtn = (what, sub) => { const c = RL.rerollCost(game.run), f = game.run.freeRolls; return dealBtn('reroll', 'trocar', what, c || f < 2 ? sub : `${sub} (${f} grátis)`, c); };
  // Setinha dourada que sobe: so aparece em melhoria que ja da para comprar.
  const SETA = '<span class="seta" aria-hidden="true"><svg viewBox="0 0 24 26"><path d="M12 2 22 13H16V24H8V13H2Z"/></svg></span>';
  // Botao do acampamento: quadro com o desenho, o que faz e o preco numa faixa dourada, como nas cartas de tropa.
  const dealBtn = (act, img, name, sub, c) => btn(act, `<span class="dpic">${pic(img)}</span><span class="dtx"><b>${name}</b><small>${sub}</small></span><span class="dbuy">${c ? pay(c) : 'Grátis'}</span>`, `deal d-${act} ${game.run.gold < c ? 'poor' : ''}`, game.run.gold < c);
  // Diz o que a tropa faz pelo exercito: entra mais uma, ou junta com duas iguais e melhora.
  const stars = n => `<span class="stars" style="color:${D.STAR_COLORS[n - 1]}" role="img" aria-label="${n} estrela${n > 1 ? 's' : ''}">${ic.line('glory').repeat(n)}</span>`;
  const joins = (id, star, n) => star < RL.MAX_STAR && twins(id, star) + n >= 3;
  // Cada estrela multiplica o ataque e a vida da tropa pelo mesmo valor.
  const gain = () => { const v = Math.round((RL.STAR - 1) * 100); return low.matches ? `<span class="gain"><span><b>+${v}%</b> ataque e vida</span></span>` : `<span class="gain"><span>${ic('dmg')}<b>+${v}%</b> ataque</span><span>${ic('hp')}<b>+${v}%</b> vida</span></span>`; };
  function outcome(id, star, n) {
    const have = twins(id, star), top = star >= RL.MAX_STAR;
    if (joins(id, star, n)) return `<span class="out up"><b>${stars(star)}<i>vira</i>${stars(star + 1)}</b>${gain()}<small>junta com ${have === 1 ? 'a sua' : have ? `suas ${have}` : 'as outras'}</small></span>`;
    const out = RL.crowd(game.run, id, star, n);
    const slot = j => `<i class="${j < have ? 'has' : j < have + n ? 'add' : ''}">${j < have + n ? `<img src="${icon(id)}" alt="">` : ''}</i>`;
    return `<span class="out"><span class="slots f-${facKey(id)}" aria-hidden="true">${top ? '' : slot(0) + slot(1) + slot(2)}</span><small>${out ? 'você escolhe quem sai' : RL.isFull(game.run) ? `${phone.matches && !top ? '' : 'vai para o banco'}${top ? '' : `<br>${have + n} de 3 para ${stars(star + 1)}`}` : top ? 'nível máximo' : `${have + n} de 3 para ${stars(star + 1)}`}</small></span>`;
  }
  function hireCard(s, i) {
    const poor = !s.sold && game.run.gold < s.price; // so desenho, estrelas, nome e preco
    return btn('buy', `<span class="pic-f">${face(s.id, s.star)}</span><b class="nm">${D.UNITS[s.id].name}</b><span class="buy">${s.sold ? `${ic('check')}<span class="sr">Contratada</span>` : `${ic('gold')}${s.price}${poor ? `<span class="sr">, ${lacks(s.price)}</span>` : ''}`}</span>`, `hire r${costOf(s.id) - 1} ${s.sold ? 'sold' : ''} ${poor ? 'poor' : ''}`, s.sold || poor, i);
  }
  // Banco de reserva. A seta verde avisa que a tropa guardada deixaria o exercito mais forte.
  const withArmy = army => RL.armyPower(Object.assign({}, game.run, { army }));
  function bestField(u) {
    const run = game.run, now = RL.armyPower(run); if (!RL.isFull(run)) return withArmy(run.army.concat(u)) - now;
    return Math.max(...groupsOf(run).map(g => withArmy(without(run.army, [g]).concat(u)) - now));
  }
  const benchSlots = () => { const b = RL.benchOf(game.run); return Array.from({ length: RL.BENCH }, (_, i) => b[i] ? `<i class="has f-${facKey(b[i].id)}"><img src="${icon(b[i].id)}" alt="">${stars(b[i].star)}${bestField(b[i]) > 0 ? '<u></u>' : ''}</i>` : '<i></i>').join(''); };
  const benchBtn = () => `<button class="bbtn" data-act="bench" aria-label="Banco de reserva: ${RL.benchOf(game.run).length} de ${RL.BENCH} vagas">${pic('banco')}<b>Banco</b><span class="bslots">${benchSlots()}</span></button>`;
  const groupsOf = run => { const g = {}; for (const u of run.army) { const k = u.id + '|' + u.star; g[k] = (g[k] || 0) + 1; } return Object.keys(g).map(k => { const [id, star] = k.split('|'); return { id, star: +star, n: g[k] }; }).sort((a, b) => b.star - a.star || b.n - a.n); };

  // Comeco adiantado: o recorde libera batalhas de partida mais altas.
  const fromOf = () => RL.startsOf(game.meta).includes(game.meta.from) ? game.meta.from : 1;
  function startHtml() {
    const l = RL.startsOf(game.meta), at = fromOf(), next = l[l.length - 1] + 5, need = Math.ceil((next - 1) * 2.5);
    const goal = `Chegue à batalha ${need} para poder começar na ${next}.`;
    if (l.length < 2) return `<p class="note">${goal}</p>`;
    return `<h3 id="sth">Começar em qual batalha?</h3><div class="starts" role="group" aria-labelledby="sth">${l.slice(-5).map(w => btn('from', w, '', false, w).replace('<button', `<button aria-pressed="${w === at}"`)).join('')}</div><p class="sinfo">${at > 1 ? `Monte o exército com <b>${RL.skipPicks(at)} prêmios</b> e <b>${RL.skipGold(at)} de ouro</b>. A glória conta a partir da ${at}.` : goal}</p>`;
  }
  // Roleta do comeco: as insignias passam, freiam e param no beneficio da partida. Um toque pula.
  const SPIN = 3.4, STOP = 30; let reel = null;
  function reelHtml(run) {
    if (!reel || reel.seed !== run.seed) { const l = D.ORIGINS.filter(o => o.id !== run.origin); let last = null; reel = { seed: run.seed, t: 0, at: -1, l: Array.from({ length: STOP + 5 }, (_, i) => i === STOP ? RL.ORI[run.origin] : last = l.filter(o => o !== last)[Math.floor(Math.random() * (l.length - 1))]) }; }
    return `<section class="reel"><h2>Sorteando seu benefício</h2><div class="rwin" aria-hidden="true"><div class="rstrip">${reel.l.map(o => `<span class="r${o.r}">${medal('origin', o)}</span>`).join('')}</div><i></i></div><b class="rname" aria-hidden="true">&nbsp;</b>
      <h3>Seus três personagens</h3><div class="line">${run.army.map(u => `<span>${face(u.id, u.star)}<b>${D.UNITS[u.id].name}</b></span>`).join('')}</div>${phone.matches ? '' : btn('spin', 'Pular')}</section>`;
  }
  function spin(dt) {
    const run = game.run; if (calm.matches) return spun();
    const s = panel.querySelector('.rstrip'); if (!s || !reel || reel.seed !== run.seed) return;
    reel.t += dt; const p = Math.min(1, reel.t / SPIN), x = 2 + (STOP - 2) * (1 - Math.pow(1 - p, 3.2)), at = Math.round(x);
    s.style.transform = `translateX(${-(x + 0.5) * s.firstElementChild.offsetWidth}px)`;
    if (at !== reel.at) { reel.at = at; panel.querySelector('.rname').textContent = reel.l[at].name; snd.play('toque'); }
    if (reel.t > SPIN + 0.45) spun();
  }
  function spun() { const r = game.run; r.spun = true; reel = null; snd.play(RL.ORI[r.origin].r > 1 ? 'premioRaro' : 'premio'); draw(true); panel.firstElementChild.classList.add('won1'); }
  // O papel de cada tipo de tropa na formacao.
  const JOBS = [['tank', 'Segura a luta', 'Linha de frente'], ['melee', 'Bate de perto', ''], ['special', 'Magia em grupo', 'Fundo'], ['ranged', 'Mira o mais forte', '']];
  function panelHtml() {
    const run = game.run;
    if (run.phase === 'origin') {
      const o = RL.ORI[run.origin], extra = [];
      if (o.gold) extra.push(fxLi('gold', 't-luk', '+' + o.gold, 'de ouro no começo'));
      if (o.relics) extra.push(fxLi('luck', 't-luk', '+' + o.relics, o.relics > 1 ? 'relíquias no começo' : 'relíquia no começo'));
      if (o.stars) extra.push(fxLi('glory', 't-luk', o.stars.filter(s => s > 1).length + ' de 3', 'personagens já com 2 estrelas'));
      if (!run.spun) return reelHtml(run);
      if (dk()) return `<section class="dwin dori r${o.r}"><header>${medal('origin', o)}<h2><small>Seu benefício nesta partida: ${D.RARITIES[o.r].name.toLowerCase()}</small>${o.name}<em>${o.text}</em></h2>${game.paused ? btn('pause', 'Continuar', 'main') : ''}${autoBtn(true)}</header>
        <div class="dob"><div><h3>O que ela dá</h3>${fx(o.mods, 1, extra) || '<p class="note">Nenhum bônus: a força está nas tropas.</p>'}</div><div class="dst">${startHtml()}</div></div>
        <div class="dft"><button class="dgo" data-act="choose" data-i="0" data-key="l">${pic('lutar')}<b>Marchar${fromOf() > 1 ? ` para a batalha ${fromOf()}` : ''}</b><kbd aria-hidden="true">L</kbd></button></div></section>`;
      return `<section class="hero"><div class="band r${o.r}">${medal('origin', o)}<span><small>Seu benefício nesta partida: ${D.RARITIES[o.r].name.toLowerCase()}</small><h2>${o.name}</h2><em>${o.text}</em></span></div>
        <div class="inner">${fx(o.mods, 1, extra)}<h3>Suas primeiras tropas</h3><div class="line">${groupsOf(run).map(u => `<span>${face(u.id, u.star)}<b>${u.n > 1 ? u.n + '× ' : ''}${D.UNITS[u.id].name}</b></span>`).join('')}</div>${startHtml()}${phone.matches ? '' : btn('choose', `Marchar${fromOf() > 1 ? ` para a batalha ${fromOf()}` : ''}`, 'main', false, 0)}</div></section>${phone.matches ? `<div class="row deals">${autoBtn(true)}</div>` : autoNote()}`;
    }
    if (run.phase === 'map') {
      if (dk()) return deskCamp();
      const mine = RL.armyPower(run), full = run.army.length >= RL.capOf(run);
      const one = run.options.length === 1, boss = run.options[0].boss;
      // Sem batedores o inimigo e surpresa: so aparece quando a luta comeca.
      const foes = one ? '' : `<div class="cards">${run.options.map((o, i) => {
        const E = D.ENEMIES[o.kind], p = RL.foePower(run, o), r = mine / p, c = r > 1.35 ? 'ok' : r > 0.95 ? 'mid' : 'bad';
        const body = `<span class="band e-${o.kind}"><span class="emblem">${ic('e_' + o.kind)}</span><span><small>${o.boss ? 'Chefe, ' : ''}${E.name}</small><b>${o.place}</b></span><img class="foe" src="${foeIcon(o.kind, o.boss ? 'melee' : 'tank')}" alt=""></span>
          <span class="inner"><span class="kv"><small>Como luta</small>${E.trait}</span><span class="kv"><small>Prêmio</small><b>${E.reward}</b></span>
          <span class="odds ${c}"><span><b>${c === 'ok' ? 'Você é favorito' : c === 'mid' ? 'Luta parelha' : 'Muito arriscado'}</b><small>${o.boss ? 'Relíquia garantida' : ['Prêmio menor', 'Prêmio normal', 'Prêmio maior'][o.danger]}</small></span><span class="duel"><i style="width:${Math.max(6, Math.min(94, mine / (mine + p) * 100))}%"></i></span><span><small>Você ${fmt(mine)}</small><small>Eles ${fmt(p)}</small></span></span></span>`;
        return `<button class="card" ${pickAttr(i)} data-act="choose" data-i="${i}">${body}</button>`;
      }).join('')}</div>`;
      if (phone.matches) return `${one ? '' : `<h2>${boss ? 'Qual chefe você encara?' : 'Quem você ataca?'}</h2>${foes}`}${formHtml(true)}${oddsHtml()}<div class="hires">${run.shop.map(hireCard).join('')}</div><div class="row deals">${xpBtn('Nível')}${rollBtn('Trocar', 'Outras três')}${autoBtn()}</div>`;
      const camp = `<section class="camp"><div class="chead"><h2>Acampamento</h2>${benchBtn()}</div>
        <div class="hires">${run.shop.map(hireCard).join('')}</div>
        <div class="row deals">${xpBtn('Comprar experiência')}${rollBtn('Trocar tropas', 'Mostra outras três')}</div></section>`;
      return one ? `${autoNote()}${camp}<div class="go">${btn('choose', `${pic(boss ? 'chefe' : 'lutar')}<span><b>${boss ? 'Enfrentar o chefe' : 'Lutar'}</b><small>Batalha ${run.wave}</small></span>`, `main fight ${boss ? 'boss' : ''}`, false, 0)}</div>`
        : `<h2>${boss ? 'Chefe à frente. Qual você encara?' : 'Seus batedores acharam três. Quem você ataca?'}</h2>${autoNote()}${foes}${camp}`;
    }
    if (run.phase === 'reward') {
      if (dk()) return deskPrize();
      if (run.prep) return modal(`<div class="rhead">${pic('subir')}<div class="won"><b>Monte seu exército</b><h2>Prêmio ${run.prepAll - run.prep + 1} de ${run.prepAll}, antes da batalha ${run.wave}</h2></div></div>${cardsHtml()}`);
      const l = run.last;
      return modal(`<div class="rhead"><div class="won"><img class="wban" src="assets/ui/vitoria.webp" alt="Vitória!"><h2>Escolha 1 prêmio</h2></div><div class="got"><span>${pic('ouro')}+${l.gold}<span class="sr"> de ouro</span></span>${l.drops.map(id => `<span>${medal('relic', RL.REL[id])}${RL.REL[id].name}</span>`).join('')}${l.recruits.map(id => `<span>${face(id)}${D.UNITS[id].name} entrou</span>`).join('')}</div></div>${cardsHtml()}`);
    }
    if (run.phase === 'battle') {
      const o = run.battle.opt, E = D.ENEMIES[o.kind];
      if (phone.matches || dk()) return `<div class="arena"><small>${o.boss ? 'Chefe' : 'Batalha'} ${run.wave}</small><div class="tug"><span class="m">${ic('sword')}<b id="n0"></b></span><div><i id="tugi"></i><em id="tuge"></em></div><span class="t"><b id="n1"></b>${ic('e_' + o.kind)}</span></div>${o.boss ? `<div class="bossbar"><b>${o.place}</b><div class="bar foe"><i id="bossb"></i></div></div>` : ''}<p id="fury"></p>${dk() ? `<div class="teams">${['m', 't'].map(k => `<div class="${k}">${LINES.map(([r, n]) => `<span data-r="${r}" title="${n}">${ic('r_' + r)}<b></b></span>`).join('')}</div>`).join('')}</div>` : ''}</div>`;
      return `<div class="versus"><div class="mine"><span>${ic('sword')}Sua legião</span><b id="n0"></b><div class="bar"><i id="b0"></i></div></div><div class="theirs"><span>${ic('e_' + o.kind)}${o.place}</span><b id="n1"></b><div class="bar foe"><i id="b1"></i></div></div></div><div class="ranks">${JOBS.map(([k, job, spot], i) => `${i % 2 ? '' : `<small>${spot}</small>`}<div class="rank" data-r="${k}"><b class="m"></b>${ic('r_' + k)}<span><b>${D.ROLES[k].name}</b><small>${job}</small></span><b class="t"></b></div>`).join('')}</div><p class="note" id="fury">${E.name}: ${E.trait.toLowerCase()}.</p>`;
    }
    return ''; // fim de partida: a tela inteira vira endHtml()
  }
  // O que a gloria ja paga, e quanto falta para a compra mais barata.
  function shopping() {
    const m = game.meta, costs = Object.keys(D.FACTIONS).filter(f => D.FACTIONS[f].lock && !m.factions.includes(f)).map(f => D.FACTIONS[f].lock).concat(Object.keys(D.UPGRADES).filter(id => RL.level(m, id) < D.UPGRADES[id].max).map(id => RL.upgradeCost(m, id)));
    return { n: costs.filter(c => m.glory >= c).length, lack: costs.length ? Math.max(0, Math.min(...costs) - m.glory) : 0, all: !costs.length };
  }
  // Fim de partida: toma a tela e deixa duas escolhas.
  function endHtml() {
    const run = game.run, found = run.newFound || 0, S = shopping(), li = (k, n, t) => `<li>${ic(k)}<b>${n}</b><small>${t}</small></li>`;
    return `<div class="fin"><img class="fimg" src="assets/ui/fim.webp" width="900" height="532" alt=""><h2 id="endt"><span class="sr">Fim da partida. </span>Sua legião caiu na batalha <b>${run.wave}</b></h2>
      <p class="frec ${run.record ? 'new' : ''}">${run.record ? 'Novo recorde!' : `Seu recorde: batalha ${game.meta.best}`}</p>
      <div class="fgain">${ic('glory')}<span><b>+${run.glory}</b> de glória</span><small>Você tem ${fmt(game.meta.glory)}</small></div>
      <ul class="fst">${li('dmg', run.kills, 'inimigos')}${li('boss', run.bosses, run.bosses === 1 ? 'chefe' : 'chefes')}${li('slow', Math.max(1, Math.round(run.time / 60)) + ' min', 'de marcha')}${found ? li('luck', found, found === 1 ? 'descoberta' : 'descobertas') : ''}</ul>
      <h3>E agora?</h3><div class="fopts">
        <button class="fo again2" data-act="restart">${pic('rolagem')}<b>Começar de novo</b><small>${RL.startsOf(game.meta).length > 1 ? 'Um novo exército. Você escolhe a batalha de partida' : 'Um novo exército sorteado, desde a batalha 1'}</small></button>
        <button class="fo spend" data-act="glory">${S.n ? `<i class="new">${S.n} para comprar</i>` : ''}${pic('trofeu')}${S.n ? SETA : ''}<b>Gastar glória</b><small>${S.all ? 'Você já liberou tudo' : S.n ? 'Fique mais forte antes de tentar outra vez' : `Falta${S.lack > 1 ? 'm' : ''} ${S.lack} de glória para a próxima compra`}</small></button></div>
      <button class="fmenu" data-act="menu">Voltar ao menu</button></div>`;
  }

  // Cada faccao e um estandarte: brasao, nivel, bonus ativo, proximo bonus e as tropas dela.
  const traitText = (f, k) => Object.entries(D.FACTIONS[f].trait).map(([m, v]) => `<span class="nb">${ic(m)}<b>${val(m, v * k)}</b> ${modText(m, v * k)}</span>`).join('');
  // Exercito visto como na luta: o fundo a esquerda, a frente a direita, do lado do inimigo. Com o banco embaixo, a troca e feita ali mesmo.
  const LINES = [['ranged', 'Atirador'], ['special', 'Magia'], ['melee', 'Lutador'], ['tank', 'Guardião']]; // placar da batalha
  const ZONES = [['Fundo', [5, 4]], ['Meio', [3, 2]], ['Frente', [1, 0]]];
  let undo = null; // exercito e banco de antes da ultima troca
  function formHtml(swap) {
    const run = game.run, b = RL.benchOf(run), can = swap && RL.canMove(run), full = RL.isFull(run), u = can && hand && hand.bench != null ? b[hand.bench] : null, man = can && hand && hand.army, power = RL.armyPower(run);
    const at = RL.layout(run.army), who_ = p => at.indexOf(p), over = at.filter(p => p >= RL.COLS * RL.LANES), dp = {}; let best = null;
    if (u && full) for (const g of groupsOf(run)) { const k = g.id + '|' + g.star; if (!same(g, u)) { dp[k] = withArmy(without(run.army, [g]).concat({ id: u.id, star: u.star })) - power; if (dp[k] > 0 && (best == null || dp[k] > dp[best])) best = k; } }
    const cell = p => { const x = run.army[who_(p)]; if (!x) return `<button class="fu void3 ${man || u && !full ? 'aim' : ''}" data-act="pman" data-i="${p}" ${can && (man || u && !full) ? '' : 'disabled'} aria-label="Lugar livre"></button>`;
      const k = x.id + '|' + x.star, d = dp[k], name = D.UNITS[x.id].name;
      return `<button class="fu f-${facKey(x.id)} ${man && hand.p === p ? 'sel' : ''} ${best === k ? 'best' : ''}" data-act="pman" data-i="${p}" data-k="${k}" ${can ? '' : 'disabled'} aria-label="${name}, ${x.star} estrela${x.star > 1 ? 's' : ''}${d ? `, ${d > 0 ? 'ganha' : 'perde'} ${fmt(Math.abs(d))} de força` : ''}"><img src="${icon(x.id)}" alt="">${marks(x.id)}${stars(x.star)}${d ? `<em class="${d < 0 ? 'neg' : ''}">${d > 0 ? '+' : '−'}${fmt(Math.abs(d))}</em>` : ''}</button>`; };
    const m = man && man.split('|'), who = u ? D.UNITS[u.id].name : m ? D.UNITS[m[0]].name : '';
    const say = u ? full ? `<span class="fq"><b>${who}</b> entra no lugar de quem?</span>` : `<span class="fq"><b>${who}</b>: toque no lugar</span>` : m ? `<span class="fq"><b>${who}</b>: toque no lugar novo</span>` : `<b>Nível ${RL.levelOf(run)}: ${run.army.length}/${RL.capOf(run)} tropas</b>${can && RL.placed(run.army) ? `<button class="tidy" data-act="tidy" data-i="">Arrumar sozinho</button>` : `<span>frente ${ARROW} inimigo</span>`}`;
    const side = u ? `${full ? '' : btn('penter', 'Lutar', 'main')}${btn('dismiss', `Vender +${RL.sellPrice(u)}`, '', false, hand.bench)}` : man && run.army.length > 1 ? btn('sell', `Vender +${handPrice()}`) : undo && can ? btn('undo', 'Desfazer') : '';
    return `<section class="form"><p class="fsay ${who ? 'on' : ''}" role="status">${say}</p><div class="fgrid" style="--c:6;--r:${RL.LANES}">${ZONES.map(([n, cs], i) => `<div class="fcol" style="--k:2"><h4><span>${n}</span></h4><div>${[0, 1, 2].map(l => cs.map(c => cell(c * RL.LANES + l)).join('')).join('')}${i ? '' : over.map(cell).join('')}</div></div>`).join('')}</div>
      ${swap ? `<div class="fbench"><b>Banco</b>${Array.from({ length: RL.BENCH }, (_, i) => { const x = b[i]; return `<button class="fu ${x ? 'f-' + facKey(x.id) : 'void2'} ${u && hand.bench === i ? 'sel' : ''} ${man && (x ? full : run.army.length > 1) ? 'aim' : ''}" data-act="pseat" data-i="${i}" ${x ? `data-k="${x.id}|${x.star}"` : ''} ${can && (x || man) ? '' : 'disabled'} aria-label="${x ? `${D.UNITS[x.id].name}, no banco` : 'Vaga no banco'}">${x ? `<img src="${icon(x.id)}" alt="">${marks(x.id)}${stars(x.star)}` : 'Vaga'}</button>`; }).join('')}<span class="fside">${side}</span></div>` : ''}</section>`;
  }
  const ARROW = '<svg viewBox="0 0 10 10" width="10" height="10" aria-label="para o lado do"><path d="M1 0 9 5 1 10Z" fill="currentColor"/></svg>';
  function move(fn) { const r = game.run, was = JSON.stringify([r.army, RL.benchOf(r)]); fn(r); hand = null; const now = JSON.stringify([r.army, RL.benchOf(r)]); undo = was === now ? null : { was, now }; }
  function pseat(i) {
    const run = game.run, x = RL.benchOf(run)[i], man = hand && hand.army && hand.army.split('|');
    if (man && (!x || RL.isFull(run))) { const o = { id: man[0], star: +man[1], at: RL.layout(run.army).indexOf(hand.p) }; move(r => x ? RL.field(r, i, o) : RL.store(r, o)); }
    else hand = !x || hand && hand.bench === i ? null : { bench: i };
  }
  // Toque na grade: escolhe a tropa; com uma na mao, leva para o lugar tocado (ou troca com quem esta la).
  function pman(s) {
    const run = game.run, p = +s, i = RL.layout(run.army).indexOf(p), x = run.army[i];
    if (hand && hand.bench != null) {
      const n = hand.bench;
      if (x && RL.isFull(run)) return move(r => RL.field(r, n, { at: i }));
      if (!x && !RL.isFull(run)) return move(r => { if (RL.field(r, n)) RL.put(r, r.army.length - 1, p); });
    } else if (hand && hand.p != null) { const from = hand.p; if (from === p) { hand = null; return; } return move(r => RL.put(r, RL.layout(r.army).indexOf(from), p)); }
    hand = x ? { army: x.id + '|' + x.star, p } : null;
  }
  function facsHtml() {
    const run = game.run, fs = RL.factionStrength(run), all = groupsOf(run);
    return `<p class="note">Três tropas iguais viram uma mais forte. Com 2, 4, 6 ou 8 da mesma facção, todas ganham bônus.</p>
      ${Object.keys(fs).sort((a, b) => fs[b] - fs[a]).map(f => {
        const t = RL.tierOf(fs[f]), nx = RL.TIERS[t];
        return `<section class="fac f-${f} k${t} ${t ? 'on' : ''}"><header><span class="emblem">${ic('f_' + f)}</span><span><b>${D.FACTIONS[f].name}</b><small>${tropas(fs[f])}</small></span><span class="lv">${t ? ic.line('glory') : ''}${RANK[t]}</span></header>${tierBar(fs[f])}
          <div class="trait">${t ? `<div class="now"><small>Bônus ativo</small>${traitText(f, t)}${bondText(f, t)}</div>` : ''}${nx ? `<div class="next"><small>${t ? 'Para chegar a ' + RANK[t + 1] : 'Para ativar'}: falta${nx - fs[f] > 1 ? 'm' : ''} ${tropas(nx - fs[f])}</small>${traitText(f, t + 1)}${bondText(f, t + 1)}</div>` : ''}</div>
          <div class="troops">${all.filter(u => facKey(u.id) === f).map(u => `<div>${face(u.id, u.star)}<b>${u.n > 1 ? u.n + '× ' : ''}${D.UNITS[u.id].name}</b>${role(u.id)}${u.star < RL.MAX_STAR ? `<span class="fuse" role="img" aria-label="${u.n} de 3 para fundir">${[0, 1, 2].map(i => `<i class="${i < u.n ? 'on' : ''}"></i>`).join('')}</span>` : ''}</div>`).join('')}</div></section>`;
      }).join('')}<h3>Funções</h3><p class="note">Com 3, 5 ou 7 tropas da mesma função, de qualquer facção, o trabalho delas fica mais forte.</p><div class="jobs2">${jobsOf().map(x => `<section class="k${x.t}"><header>${ic('j_' + x.j)}<b>${D.JOBS[x.j].name}</b><span>${x.nx ? `${x.n}/${x.nx}` : x.n}</span><i>${RANK[x.t]}</i></header>${jobText(x.j, x.t)}${x.nx ? `<small>${RANK[x.t + 1]} com ${x.nx}:</small>${jobText(x.j, x.t + 1)}` : ''}</section>`).join('')}</div>`;
  }
  function armyHtml() {
    if (phone.matches) return `${formHtml(true)}${facsHtml()}`;
    if (dk()) return `${formHtml(true)}${medsHtml()}`;
    const run = game.run, fs = RL.factionStrength(run), cap = RL.capOf(run);
    const men = run.army.slice().sort((a, b) => fs[facKey(b.id)] - fs[facKey(a.id)] || (facKey(a.id) < facKey(b.id) ? -1 : facKey(a.id) > facKey(b.id) ? 1 : b.star - a.star || (a.id < b.id ? -1 : 1))), b = RL.benchOf(run);
    return `<section class="board"><div class="head"><h2>Seu exército <i>${run.army.length}/${cap}</i></h2><span class="power">${ic('sword')}<b>${fmt(RL.armyPower(run))}</b> de força</span></div>
      <div class="men" style="--n:${Math.ceil(cap / 2)}">${Array.from({ length: cap }, (_, i) => men[i] ? `<button class="man f-${facKey(men[i].id)}" data-act="lift" data-i="${men[i].id}|${men[i].star}" title="${D.UNITS[men[i].id].name}" aria-label="${D.UNITS[men[i].id].name}, ${men[i].star} estrela${men[i].star > 1 ? 's' : ''}"><img src="${icon(men[i].id)}" alt="">${marks(men[i].id)}${stars(men[i].star)}</button>` : '<i class="man free" aria-hidden="true"></i>').join('')}</div>
      <button class="rest" data-act="bench" aria-label="Banco de reserva: ${b.length} de ${RL.BENCH} vagas"><span class="rhd"><b>Banco de reserva</b><i>${b.length}/${RL.BENCH}</i></span><span class="seats">${Array.from({ length: RL.BENCH }, (_, i) => b[i] ? `<span class="seat">${bestField(b[i]) > 0 ? `<em class="gup">+${fmt(bestField(b[i]))}</em>` : ''}<img src="${icon(b[i].id)}" alt="${D.UNITS[b[i].id].name}">${marks(b[i].id)}${stars(b[i].star)}</span>` : '<span class="seat"><span class="void">Vaga</span></span>').join('')}</span><img class="wood" src="assets/ui/tabua.webp" alt=""></button></section>
      ${facsHtml()}`;
  }
  function merged(list) { const o = {}; for (const x of list) { const y = o[x.id] || (o[x.id] = { id: x.id, q: 0, n: 0 }); y.q += x.q; y.n++; } return Object.values(o); }
  function bonusHtml() {
    const run = game.run, m = RL.mods(run), O = RL.ORI[run.origin], live = k => Math.abs(m[k] || 0) > 0.004;
    const tile = (k, label) => `<button class="stat t-${toneOf(k)} ${m[k] < 0 ? 'neg' : ''}" data-act="stat" data-i="${k}">${ic(k)}<b>${val(k, maxed(k, m[k]) ? LIMIT[k] : m[k])}</b><small>${label}</small>${maxed(k, m[k]) ? '<em>no máximo</em>' : ''}</button>`;
    const sec = STATS.map(([name, c, o]) => { const l = Object.keys(o).filter(live); return l.length ? `<h3 class="t-${c}">${name}</h3><div class="stats">${l.map(k => tile(k, o[k])).join('')}</div>` : ''; }).join('');
    const spec = Object.keys(m).filter(k => SOME.test(k) && live(k));
    const item = (type, x, q, n) => `<li>${medal(type, x)}<div><b>${x.name}${n > 1 ? ` <i>×${n}</i>` : ''}</b><small>${type === 'origin' ? D.RARITIES[x.r].name : FEM[x.r][0].toUpperCase() + FEM[x.r].slice(1)}</small>${fx(x.mods, q) || `<p>${x.text || ''}</p>`}</div></li>`;
    const list = (t, type, arr, map, empty) => `<h3>${t} <i>${arr.length}</i></h3>${arr.length ? `<ul class="items">${merged(arr).map(x => item(type, map[x.id], x.q, x.n)).join('')}</ul>` : `<p class="note">${empty}</p>`}`;
    return `<div class="head"><h2>Seus bônus somados</h2></div><p class="note">Toque em um bônus para ver de onde ele vem.</p>${sec}${spec.length ? `<h3 class="t-spec">Só para algumas tropas</h3><div class="stats">${spec.map(k => tile(k, nameOf(k) + (EMB.test(k) ? ': emblema' : k[0] === 'p' ? ': efeito' : ''))).join('')}</div>` : ''}${sec || spec.length ? '' : '<p class="note">Nenhum ainda. Bênçãos, relíquias e sinergias aparecem aqui.</p>'}
      <h3>Origem</h3><ul class="items">${item('origin', O, 1, 1)}</ul>${list('Bênçãos', 'blessing', run.blessings, RL.BLESS, 'Você ainda não recebeu nenhuma. Cultistas dão as melhores.')}${list('Relíquias', 'relic', run.relics, RL.REL, 'Nenhuma ainda. Monstros e chefes costumam deixar.')}`;
  }
  function statWin(k) {
    const label = STATS.map(s => s[2][k]).find(Boolean) || (SOME.test(k) ? nameOf(k) : 'Funções');
    const NAMES = { train: ['Treino no acampamento', 'train'], upgrade: ['Melhorias permanentes', 'glory'], chaos: ['Facções diferentes no exército', 'chaos'], greed: ['Ouro guardado', 'greed'], solo: ['Vagas livres no exército', 'solo'], mix: ['Funções diferentes no exército', 'mix'], rank: ['Níveis de função ativos', 'rank'] };
    const KIND = { origin: 'Origem', blessing: 'Bênção', relic: 'Relíquia', synergy: 'Sinergia', train: 'Acampamento', upgrade: 'Glória', derived: 'Muda junto com o exército' };
    const rows = RL.sources(game.run).filter(x => x.mods[k]).sort((a, b) => b.mods[k] - a.mods[k]).map(x => {
      const it = ['origin', 'blessing', 'relic'].includes(x.type) ? dictOf(x.type)[x.id] : null;
      const pic = it ? medal(x.type, it) : x.type === 'synergy' ? `<span class="emblem f-${x.id}">${ic('f_' + x.id)}</span>` : `<span class="emblem">${ic(NAMES[x.id][1])}</span>`;
      return `<li>${pic}<div><b>${it ? it.name : x.type === 'synergy' ? D.FACTIONS[x.id].name : NAMES[x.id][0]}</b><small>${KIND[x.type]}</small></div><strong>${val(k, x.mods[k])}</strong></li>`;
    }).join('');
    open(label, `<div class="total t-${toneOf(k)}">${ic(k)}<b>${val(k, maxed(k, RL.mods(game.run)[k]) ? LIMIT[k] : RL.mods(game.run)[k])}</b><span>${/^[frj]_/.test(k) ? 'de dano e vida' : modText(k, RL.mods(game.run)[k])}</span></div>${maxed(k, RL.mods(game.run)[k]) ? '<p class="note">Este bônus já está no máximo: somar mais não muda nada.</p>' : ''}<h3>De onde vem</h3><ul class="items from">${rows}</ul>`);
  }
  // Computador: uma medalha por faccao; o bonus aparece ao passar o mouse, e o clique abre a janela completa.
  function medsHtml() {
    const fs = RL.factionStrength(game.run), l = Object.keys(fs).sort((a, b) => fs[b] - fs[a]), few = l.length > 4 ? l.slice(0, 3) : l;
    return `<div class="meds">${few.map(f => `<button data-act="syn" data-f="${f}">${pill(f, fs)}</button>`).join('')}${l.length > 4 ? `<button data-act="syn" class="more" aria-label="Ver todas as sinergias">+${l.length - 3}</button>` : ''}</div><div class="meds jobs">${jobsOf().map(x => `<button data-act="syn" data-j="${x.j}">${jobPill(x)}</button>`).join('')}</div>`;
  }
  const tip = $('#tip');
  function showTip(t) {
    const b = t && t.closest && t.closest('.meds [data-f], .meds [data-j]'), f = b && b.dataset.f, x = b && b.dataset.j && jobsOf().find(y => y.j === b.dataset.j); tip.hidden = !f && !x; if (tip.hidden) return;
    if (x) { tip.innerHTML = `<b class="tt">${ic('j_' + x.j)}${D.JOBS[x.j].name}${x.t ? `, ${RANK[x.t].toLowerCase()}` : ''}</b>${jobText(x.j, x.t)}${x.nx ? `<small>Com mais ${tropas(x.nx - x.n)}, ${RANK[x.t + 1].toLowerCase()}:</small>${jobText(x.j, x.t + 1)}` : ''}`; return; }
    const n = RL.factionStrength(game.run)[f], k = RL.tierOf(n), nx = RL.TIERS[k];
    tip.innerHTML = `<b class="tt">${ic('f_' + f)}${D.FACTIONS[f].name}${k ? `, ${RANK[k].toLowerCase()}` : ''}</b>${k ? traitText(f, k) + bondText(f, k) : ''}${nx ? `<small>Com mais ${tropas(nx - n)}, ${RANK[k + 1].toLowerCase()}:</small>${traitText(f, k + 1)}${bondText(f, k + 1)}` : ''}`;
  }
  for (const [on, off] of [['pointerover', 'pointerout'], ['focusin', 'focusout']]) { $('#army').addEventListener(on, e => showTip(e.target)); $('#army').addEventListener(off, e => showTip(e.relatedTarget)); }
  // Funcoes do exercito, com a mesma medalha das faccoes: 3, 5 e 7 tropas dao bronze, prata e ouro.
  const jobsOf = () => { const c = RL.jobCount(game.run); return Object.keys(c).sort((a, b) => RL.jobTier(c[b]) - RL.jobTier(c[a]) || c[b] - c[a]).map(j => ({ j, n: c[j], t: RL.jobTier(c[j]), nx: RL.JOB_TIERS[RL.jobTier(c[j])] })); };
  const jobText = (j, t) => `<span class="nb">${ic('j_' + j)}${(x => x[0].toUpperCase() + x.slice(1))(D.JOBS[j].text(Math.round(D.JOBS[j].n[t] * 100)))}</span>`;
  const jobPill = x => `<span class="pill k${x.t}" title="${D.JOBS[x.j].name}">${ic('j_' + x.j)}<b>${x.nx ? `${x.n}/${x.nx}` : x.n}</b><i aria-hidden="true">${'<u></u>'.repeat(x.t)}</i><span class="sr">${D.JOBS[x.j].name}: ${RANK[x.t]}.</span></span>`;
  const pill = (f, fs) => { const n = fs[f], t = RL.tierOf(n), nx = RL.TIERS[t]; return `<span class="pill k${t}" title="${D.FACTIONS[f].name}">${ic('f_' + f)}<b>${nx ? `${n}/${nx}` : n}</b><i aria-hidden="true">${'<u></u>'.repeat(t)}</i><span class="sr">${D.FACTIONS[f].name}: ${RANK[t]}.</span></span>`; };
  function stripHtml() {
    const fs = RL.factionStrength(game.run), l = Object.keys(fs).sort((a, b) => fs[b] - fs[a]);
    const js = jobsOf().slice(0, 2), m = l.length > 3 ? 2 : 3;
    return `<button data-act="syn" aria-label="Sinergias: ver bônus de cada facção e função">${l.slice(0, m).map(f => pill(f, fs)).join('')}${js.map(jobPill).join('')}${l.length > m ? `<span class="more">+${l.length - m}</span>` : ''}</button>`;
  }
  function draw(force) {
    const r = game.run, key = [r.seed, r.phase, r.spun, r.wave, r.gold, r.rolls, r.freeRolls, r.lvl, r.xp, r.army.length, RL.benchOf(r).length, r.blessings.length, r.relics.length, r.prep, game.meta.from, game.auto, r.shop.map(s => s.sold)].join();
    if (r.phase === 'over' && !r.banked) { r.record = r.wave > game.meta.best; r.newFound = r.seenNew.filter(k => !game.meta.seen[k]).length; RL.bank(game); save(); }
    const pk = [r.seed, r.phase, r.wave, r.rolls, r.freeRolls, r.prep].join(); if (pk !== pickKey) { if (pickKey) { picked = -1; undo = null; scouting = false; if (!dlg.open) hand = null; } pickKey = pk; }
    if (undo && undo.now !== JSON.stringify([r.army, RL.benchOf(r)])) undo = null; // o automatico mexeu no exercito depois da troca
    drawGo(); drawCtl();
    $('#gold').textContent = fmt(r.gold); $('#glory').textContent = fmt(game.meta.glory);
    $('#auto').setAttribute('aria-pressed', game.auto); $('#speed').textContent = game.speed + '×';
    $('#pause').textContent = game.paused ? 'Continuar' : 'Pausar'; $('#pause').setAttribute('aria-pressed', game.paused); $('#veil').hidden = !game.paused; $('#warn').hidden = !broken;
    if (force || key !== lastKey) {
      lastKey = key; const f = document.activeElement, at = f && panel.contains(f) && f.dataset.act ? `[data-act="${f.dataset.act}"][data-i="${f.dataset.i}"]` : '';
      document.body.dataset.phase = r.phase; document.body.classList.toggle('dk', dk()); tip.hidden = true;
      const p = (r.wave - 1) % 5; $('#wave').innerHTML = p === 4 ? `<small>Chefe</small> ${r.wave}` : `<small>Batalha</small> ${r.wave}`; $('.track').classList.toggle('boss', p === 4);
      $('#steps').innerHTML = [0, 1, 2, 3].map(i => `<span class="${i === p ? 'now' : ''}">${pic(i < p ? 'vencida' : i === p ? 'atual' : 'futura')}</span>`).join('') + `<span class="chief ${p === 4 ? 'now' : ''}" title="Chefe">${pic('caveira')}</span>`;
      $('#narmy').textContent = `${r.army.length}/${RL.capOf(r)}`; $('#nbonus').textContent = 1 + r.blessings.length + r.relics.length;
      const end = $('#end'), over = r.phase === 'over'; if (over) end.innerHTML = endHtml(); if (end.hidden === over) { end.hidden = !over; end.scrollTop = 0; document.body.classList.toggle('ended', over); }
      panel.innerHTML = panelHtml(); $('#strip').innerHTML = stripHtml(); $('#menuup').innerHTML = shopping().n ? SETA : ''; $('#army').innerHTML = armyHtml(); $('#bonus').innerHTML = bonusHtml(); save(); place();
      if (at && panel.querySelector(at)) panel.querySelector(at).focus({ preventScroll: true });
      if (dk()) light(hitOf(panel.querySelector('.dc:hover, .dc:focus-visible')));
    }
    if (r.phase === 'battle') {
      const b = r.battle;
      if ($('#tugi')) {
        const life = [0, 1].map(s => { const l = b.units.filter(u => u.side === s); $('#n' + s).textContent = l.filter(u => u.hp > 0).length; return l.reduce((a, u) => a + u.hp, 0) / l.reduce((a, u) => a + u.max, 0); });
        const w = 100 * life[0] / (life[0] + life[1] || 1) + '%', boss = $('#bossb') && b.units.find(u => u.boss); $('#tugi').style.width = $('#tuge').style.left = w;
        if (boss) $('#bossb').style.transform = `scaleX(${Math.max(0, boss.hp / boss.max)})`;
        if ($('.teams')) $('.teams').classList.toggle('done', !!b.end); // abre espaco para o banner
        document.querySelectorAll('.teams [data-r]').forEach(e => { const side = +e.parentNode.classList.contains('t'), n = b.units.filter(u => u.side === side && u.hp > 0 && u.role === e.dataset.r).length, x = e.lastElementChild; if (x.textContent !== '' + n) { x.textContent = n; e.classList.toggle('zero', !n); } });
      } else for (const s of [0, 1]) { const l = b.units.filter(u => u.side === s), hp = l.reduce((a, u) => a + u.hp, 0), mx = l.reduce((a, u) => a + u.max, 0); $('#b' + s).style.transform = `scaleX(${hp / mx})`; $('#n' + s).textContent = `${l.filter(u => u.hp > 0).length} de pé`; document.querySelectorAll('.rank').forEach(e => { const n = l.filter(u => u.hp > 0 && u.role === e.dataset.r).length, x = e.querySelector(s ? '.t' : '.m'); if (x.textContent !== '' + n) { x.textContent = n; x.classList.toggle('zero', !n); } }); }
      if (b.t > RL.FURY_AT) $('#fury').textContent = 'Fúria! O dano de todos cresce até alguém cair.';
    }
  }
  // Diz ao desenho da cena onde sobra espaco livre entre a barra de cima, o painel e a janela de premios.
  function place() {
    const w = dk() && $('.dwin'), war = dk() && $('.arena');
    if (war) { view.area = { war: true, top: war.getBoundingClientRect().bottom, floor: $('.controls').getBoundingClientRect().top }; return; }
    if (!w) { view.area = null; return; }
    view.area = { top: $('.hud').getBoundingClientRect().bottom, floor: w.getBoundingClientRect().top, right: $('#side').getBoundingClientRect().left };
  }
  addEventListener('resize', place);
  // Botao do meio, no celular: um so, que muda conforme a hora.
  let goKey = '';
  function drawGo() {
    const r = game.run, many = r.phase === 'map' && r.options.length > 1, boss = (r.wave - 1) % 5 === 4, back = document.body.dataset.tab !== 'play';
    const [img, name, off] = back ? ['subir', 'Voltar'] : r.phase === 'battle' ? ['', game.paused ? 'Continuar' : 'Pausar'] : r.phase === 'reward' ? ['cofre', 'Escolher', picked < 0] : r.phase === 'origin' ? r.spun ? ['lutar', 'Marchar'] : ['', 'Pular'] : [boss ? 'chefe' : 'lutar', boss ? 'Chefe' : 'Lutar', many && picked < 0];
    const key = [img, name, !!off, r.wave].join(); if (key === goKey) return; goKey = key;
    const g = $('#go'); g.innerHTML = `${img ? pic(img) : ''}<span>${name}</span>`; g.disabled = !!off; g.classList.toggle('boss', !back && name === 'Chefe'); g.classList.toggle('back', back); g.classList.toggle('long', !!img && name.length > 6); g.removeAttribute('aria-pressed');
  }
  // Botoes ao lado do meio, no celular: ritmo durante a luta, trocar ou passar no premio.
  let ctlKey = '';
  function drawCtl() {
    const r = game.run, play = document.body.dataset.tab === 'play', on = !play ? '' : r.phase === 'battle' && !game.paused ? 'luta' : r.phase === 'reward' ? 'premio' : '', c = RL.rerollCost(r);
    document.body.classList.toggle('paused', !!game.paused);
    const key = [on, game.auto, game.speed, c, r.freeRolls, r.gold < c].join(); if (key === ctlKey) return; ctlKey = key;
    document.body.dataset.ctl = on; if (!on) return;
    const put = (id, act, html, off, press) => { const b = $(id); b.dataset.act = act; b.innerHTML = html; b.disabled = !!off; if (press == null) b.removeAttribute('aria-pressed'); else b.setAttribute('aria-pressed', press); };
    if (on === 'luta') { put('#ctl0', 'auto', `${pic('auto')}<span>Auto</span>`, false, !!game.auto); put('#ctl1', 'speed', `<b class="big"><span class="sr">Velocidade </span>${game.speed}×</b>`); }
    else { put('#ctl0', 'reroll', `${pic('trocar')}<span>Trocar<i>${c ? pay(c) : r.freeRolls > 1 ? r.freeRolls + ' grátis' : 'grátis'}</i></span>`, r.gold < c); put('#ctl1', 'pass', '<span>Passar<i>sem prêmio</i></span>'); }
  }
  // Os exercitos entram em cena com o nome do inimigo; o chefe ganha uma entrada maior.
  let hold = 0, holdAll = 1, introOf = '';
  function enter() {
    const r = game.run, b = r.battle, k = r.seed + ',' + r.wave; if (r.phase !== 'battle') { introOf = ''; return; }
    if (introOf === k) return; introOf = k; if (!inplace() || b.t > 0.3) return;
    const o = b.opt; hold = holdAll = (o.boss ? 2 : 1) / (calm.matches ? 2 : 1);
    $('#intro').innerHTML = `<div class="${o.boss ? 'boss' : ''}">${o.boss ? `<img src="${foeIcon(o.kind, 'boss')}" alt="">` : ''}<small>${o.boss ? 'Chefe' : 'Você enfrenta'}</small><b>${o.place}</b></div>`;
  }
  function setTab(t) {
    document.body.dataset.tab = t;
    const wide = matchMedia('(min-width: 760px)').matches;
    document.querySelectorAll('#tabs [data-act=tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.i === t || (wide && t === 'play' && b.dataset.i === 'army')));
    goKey = ''; drawGo(); drawCtl();
  }

  // ---------- tela inicial ----------
  // Uma cena so, o letreiro, um botao dourado e o resto discreto. A cena e o desenho t_capa_*.webp.
  function menuHtml() {
    const m = game.meta, r = game.run, on = game.started !== false && r.phase !== 'over', p = (r.wave - 1) % 5, pick = r.phase === 'origin';
    const news = Object.keys(D.FACTIONS).some(f => D.FACTIONS[f].lock && !m.factions.includes(f) && m.glory >= D.FACTIONS[f].lock) || Object.keys(D.UPGRADES).some(id => RL.level(m, id) < D.UPGRADES[id].max && m.glory >= RL.upgradeCost(m, id));
    const loud = snd.on('fx') || (snd.on('music') && snd.hasMusic());
    const army = on && !pick ? r.army.slice(0, 9) : [];
    const say = !on ? (m.runs ? 'Monte outra legião' : 'Monte sua legião') : pick ? 'Escolha seu começo' : `Batalha ${r.wave} · ${p === 4 ? 'chefe agora' : `chefe em ${4 - p}`}`;
    return `${army.length ? `<div class="squad" role="img" aria-label="Seu exército: ${army.length} tropas">${army.map(u => `<span class="f-${facKey(u.id)}"><img src="${icon(u.id)}" alt=""></span>`).join('')}</div>` : ''}
      ${btn(on ? 'continue' : 'newgame', `<b>${on ? 'Continuar' : 'Jogar'}</b><small>${say}</small>`, 'go')}
      ${m.runs || on && !pick ? `<div class="under">${m.runs ? `<span>${pic('trofeu')}Recorde: batalha ${m.best}</span>` : ''}${on && !pick ? btn('newgame', 'Nova partida', 'again') : ''}</div>` : ''}
      <nav class="dock">${btn('glory', `${ic('glory')}<span>Glória <b>${fmt(m.glory)}</b></span>${news ? `${SETA}<span class="sr">, dá para comprar</span>` : ''}`)}${btn('album', `${pic('album')}<span>Álbum</span>`)}${btn('help', `${pic('ajuda')}<span>Ajuda</span>`)}</nav>
      <div class="corner">${installed() ? '<i></i>' : '<button class="inst1" data-act="install" aria-label="Instalar o jogo" title="Instalar o jogo"><img src="assets/icons/icon-64.png" alt=""><span>Instalar o jogo</span></button>'}<button data-act="sound" aria-label="Som: ${loud ? 'ligado' : 'mudo'}" title="Som">${pic(loud ? 'trompa' : 'trompaoff')}</button></div>`;
  }
  // Redesenha o menu sem perder o botao que estava em foco no teclado.
  function redoMenu() {
    if (title.hidden) return;
    const act = $('#menu').contains(document.activeElement) && document.activeElement.dataset.act;
    $('#menu').innerHTML = menuHtml(); if (act) { const b = $(`#menu [data-act=${act}]`); if (b) b.focus(); }
  }
  let leaving = 0;
  function showTitle(on) {
    clearTimeout(leaving); title.classList.remove('bye');
    const was = !title.hidden; $('.hud').inert = $('main').inert = on; document.body.classList.toggle('titled', on);
    if (on) { title.hidden = false; $('#menu').innerHTML = menuHtml(); if (!was) { title.classList.remove('enter'); void title.offsetWidth; } title.classList.add('enter'); setTimeout(() => title.classList.remove('enter'), 1000); return; }
    scrollTo({ top: 0 });
    if (calm.matches || !was) title.hidden = true; else { title.classList.add('bye'); leaving = setTimeout(() => { title.hidden = true; title.classList.remove('bye'); }, 220); }
  }

  // ---------- janelas ----------
  function open(title, html) {
    dlg.innerHTML = `<header><h2>${title}</h2>${btn('close', 'Fechar')}</header><div class="body">${html}</div>`;
    if (!dlg.open) dlg.showModal();
  }
  // Gloria: duas abas, com cartoes que mostram quanto falta para comprar.
  let gloryTab = 'army';
  const GLORY_ART = { ouro: 'cofre', sorte: 'presagio', treino: 'quartel', vagas: 'vagas', rerolar: 'rolagem', proibidas: 'proibidas' };
  function gloryWin(tab) {
    const m = game.meta; if (tab) gloryTab = tab;
    const cost = c => m.glory >= c ? `<span class="gbuy">${ic('glory')}${c}</span>` : `<span class="gbuy no"><i style="width:${m.glory / c * 100}%"></i><span>Faltam ${c - m.glory}${ic('glory')}</span></span>`;
    const facs = Object.keys(D.FACTIONS).filter(f => D.FACTIONS[f].lock), ups = Object.keys(D.UPGRADES), can = l => l.filter(Boolean).length;
    const nA = can(facs.map(f => !m.factions.includes(f) && m.glory >= D.FACTIONS[f].lock)), isJob = id => !!D.UPGRADES[id].job, nU = j => can(ups.map(id => isJob(id) === j && RL.level(m, id) < D.UPGRADES[id].max && m.glory >= RL.upgradeCost(m, id)));
    const tabs = [['army', 'Exércitos', nA], ['up', 'Melhorias', nU(false)], ['job', 'Funções', nU(true)]].map(([k, n, c]) => `<button data-act="gtab" data-i="${k}" aria-pressed="${gloryTab === k}">${n}${c ? `<i>${c}</i>` : ''}</button>`).join('');
    const cards = gloryTab === 'army' ? facs.map(f => { const F = D.FACTIONS[f], has = m.factions.includes(f);
      return btn('unlock', `<span class="gsquad">${['ranged', 'tank', 'melee'].map(k => `<img src="${icon(f + '_' + k)}" alt="">`).join('')}</span><b class="gn">${ic('f_' + f)}${F.name}</b>${fx(F.trait)}${has ? '<span class="gbuy ok">Liberado</span>' : cost(F.lock)}`, `gcard f-${f}${has ? ' has' : ''}`, has || m.glory < F.lock, f); }).join('')
      : ups.filter(id => isJob(id) === (gloryTab === 'job')).map(id => { const U = D.UPGRADES[id], l = RL.level(m, id), mx = l >= U.max;
        return btn('upgrade', `${GLORY_ART[id] ? pic(GLORY_ART[id]) : `<img class="pic" src="assets/icons/g_${id}.webp" alt="">`}${!mx && m.glory >= RL.upgradeCost(m, id) ? SETA : ''}<b class="gn">${U.name}</b><small>${U.text}</small><span class="fuse" role="img" aria-label="Nível ${l} de ${U.max}">${Array.from({ length: U.max }, (_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</span>${mx ? '<span class="gbuy ok">Completo</span>' : cost(RL.upgradeCost(m, id))}`, `gcard g-${id}${mx ? ' has' : ''}`, mx || m.glory < RL.upgradeCost(m, id), id); }).join('');
    open('Glória', `<div class="glory"><div class="gtop">${pic('trofeu')}<span><small>Sua glória</small><b>${ic('glory')}${fmt(m.glory)}</b></span></div><nav class="gtabs">${tabs}</nav><p>${gloryTab === 'army' ? 'Exércitos novos que passam a aparecer nas partidas. O bônus sobe a cada nível de sinergia.' : 'Ficam com você para sempre e valem a partir da próxima partida.'}</p><div class="gcards">${cards}</div></div>`);
  }

  // ---------- instalar ----------
  let installer = null; // pedido de instalacao que o navegador entrega (Chrome, Edge)
  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; });
  addEventListener('appinstalled', () => { installer = null; dlg.close(); redoMenu(); });
  matchMedia('(display-mode: standalone)').addEventListener('change', redoMenu);
  function install() {
    if (installer) { const e = installer; installer = null; e.prompt(); return; }
    const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    const steps = ios ? ['Abra esta página no <b>Safari</b>.', 'Toque no botão <b>Compartilhar</b> (quadrado com seta para cima).', 'Escolha <b>Adicionar à Tela de Início</b>.']
      : /Android/.test(ua) ? ['Abra esta página no <b>Chrome</b>.', 'Toque nos <b>três pontinhos</b>, no canto de cima.', 'Escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.']
      : ['Abra esta página no <b>Chrome</b> ou no <b>Edge</b>.', 'Clique no ícone de <b>instalar</b>, no fim da barra de endereço.', 'Confirme em <b>Instalar</b>.'];
    open('Instalar o jogo', `<div class="inst"><img src="assets/icons/icon-192.png" alt=""><p>O jogo fica na tela inicial e abre em tela cheia, como um aplicativo.</p></div><ol class="steps3">${steps.map(t => `<li><span>${t}</span></li>`).join('')}</ol>${ios ? '<p class="note">No iPhone, o jogo instalado começa do zero: o progresso do Safari não passa para ele.</p>' : ''}`);
  }
  // ---------- album e ajuda: cabecalho e abas fixos, so o miolo rola ----------
  const bar = n => `<i class="cbar" aria-hidden="true"><i style="width:${n * 100}%"></i></i>`;
  const catTop = (name, art) => { const h = dlg.querySelector('header'); h.querySelector('h2').innerHTML = pic(art) + name; const b = h.querySelector('button'); b.setAttribute('aria-label', 'Fechar'); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5 19 19M19 5 5 19"/></svg>'; };
  const KIND = { u: ['Tropas', 'exercito'], b: ['Bênçãos', 'blessing'], r: ['Relíquias', 'relic'], o: ['Origens', 'origin'] };
  const LIST = { u: Object.values(D.UNITS), b: D.BLESSINGS, r: D.RELICS, o: D.ORIGINS };
  let albTab = 'u', albPick = {}, albTop = {};
  const found = (k, x) => !!(game.meta.seen[k + ':' + x.id] || game.started !== false && game.run.seenNew.includes(k + ':' + x.id));
  const packOf = x => x.pack === 1 ? 'proibidas' : Object.keys(D.UPGRADES).find(id => D.UPGRADES[id].pack === x.pack);
  const shut = (k, x) => k === 'u' ? !!D.FACTIONS[x.faction].lock && !game.meta.factions.includes(x.faction) : !!x.pack && !RL.level(game.meta, packOf(x));
  const LOCK = '<svg class="lock" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="3"/><rect x="4" y="10.5" width="16" height="11" rx="2.5" fill="currentColor"/></svg>';
  const blank = (k, x) => `<span class="medal ${KIND[k][1]} r${x.r}"><span>${ic('unknown')}</span></span>`;
  const art = (k, x) => k === 'u' ? `<img src="${icon(x.id)}" alt="" loading="lazy" decoding="async">` : found(k, x) ? medal(KIND[k][1], x).replace('<img ', '<img loading="lazy" decoding="async" ') : blank(k, x);
  function albCard(k, x) {
    const has = found(k, x), lk = !has && shut(k, x), name = has ? x.name : 'Ainda não encontrada';
    return `<button class="ct ${k === 'u' ? 'cu f-' + x.faction : 'cm'} r${k === 'u' ? x.cost - 1 : x.r}${has ? '' : ' no'}" data-act="aitem" data-i="${x.id}" aria-pressed="${albPick[albTab] === x.id}" aria-label="${name}${lk ? ', libere na Glória' : ''}" title="${name}">${art(k, x)}${lk ? LOCK : ''}<b>${has ? x.name : '???'}</b></button>`;
  }
  function groups(k) {
    const l = LIST[k];
    if (k === 'u') return Object.keys(D.FACTIONS).map(f => [ic('f_' + f) + D.FACTIONS[f].name, l.filter(x => x.faction === f)]);
    if (k === 'b') return D.RARITIES.map((r, n) => [`<i class="dot r${n}"></i>${r.name}`, l.filter(x => x.r === n)]);
    if (k === 'r') return [...Object.keys(D.ENEMIES), 'chefe'].map(s => [(s === 'chefe' ? pic('chefe') : ic('e_' + s)) + (s === 'chefe' ? 'Chefes' : D.ENEMIES[s].name), l.filter(x => x.src === s)]);
    return [['Como a partida começa', l]];
  }
  function detail(k, x) {
    const has = found(k, x), lk = shut(k, x), r = D.RARITIES[k === 'u' ? x.cost - 1 : x.r];
    const how = lk ? 'Libere na Glória.' : k === 'u' ? (x.faction === 'renegado' ? 'Surge quando um inimigo muda de lado.' : 'Compre no acampamento.') : k === 'b' ? 'Pode vir como prêmio de batalha.' : k === 'r' ? `Costuma vir de: ${x.src === 'chefe' ? 'chefes' : D.ENEMIES[x.src].name}.` : 'Sorteada no começo da partida.';
    const extra = []; if (x.gold) extra.push(fxLi('gold', 't-luk', '+' + x.gold, 'de ouro no começo')); if (x.relics) extra.push(fxLi('luck', 't-luk', '+' + x.relics, x.relics > 1 ? 'relíquias no começo' : 'relíquia no começo')); if (x.stars) extra.push(fxLi('glory', 't-luk', x.stars.filter(s => s > 1).length + ' de 3', 'personagens já com 2 estrelas'));
    const info = !has ? `<p>${how}</p>` : k === 'u' ? `<p class="cmeta"><span>${ic('f_' + x.faction)}${facOf(x.id)}</span><span>${ic('j_' + x.job)}${roleOf(x.id)}</span><span>${ic('gold')}Custo ${x.cost}</span></p><p>${jobText(x.job, 0).replace(/<span class="nb">.*?(?=[A-ZÀ-Ú][^<]*<\/span>$)/, '<span>')}.</p>` : `${x.text ? `<p>${x.text}</p>` : ''}${fx(x.mods || {}, 1, k === 'o' ? extra : [])}`;
    return `<div class="cdart ${k === 'u' ? 'f-' + x.faction : ''}${has ? '' : ' no'}">${art(k, x).replace(' loading="lazy"', '')}</div><div class="cdtx r${k === 'u' ? x.cost - 1 : x.r}"><h3>${has ? x.name : 'Ainda não encontrada'}</h3>${k === 'u' ? '' : `<small>${r.name}</small>`}${info}</div>`;
  }
  function albumWin() {
    open('Álbum', ''); catTop('Álbum', 'album'); dlg.querySelector('.body').className = 'body cat alb';
    dlg.querySelector('.cat').innerHTML = `<nav class="ctabs"></nav><div class="cscroll"></div><section class="cdet" aria-live="polite"></section>`; albTop = {}; album(albTab);
  }
  function album(k) {
    const box = dlg.querySelector('.cscroll'); if (box.innerHTML) albTop[albTab] = box.scrollTop; albTab = k;
    dlg.querySelector('.ctabs').innerHTML = Object.keys(KIND).map(q => { const n = LIST[q].filter(x => found(q, x)).length, all = LIST[q].length; return `<button data-act="atab" data-i="${q}" aria-pressed="${q === k}"><b>${KIND[q][0]}</b><small>${n}/${all}</small>${bar(n / all)}</button>`; }).join('');
    if (!albPick[k]) albPick[k] = (LIST[k].find(x => found(k, x)) || LIST[k][0]).id;
    box.innerHTML = groups(k).map(([t, l]) => `<section class="cgroup"><h3>${t}<small>${l.filter(x => found(k, x)).length}/${l.length}</small></h3><div class="cgrid">${l.map(x => albCard(k, x)).join('')}</div></section>`).join('');
    box.scrollTop = albTop[k] || 0; dlg.querySelector('.cdet').innerHTML = detail(k, LIST[k].find(x => x.id === albPick[k])); dlg.querySelector('.ctabs [aria-pressed=true]').focus({ preventScroll: true });
  }
  function albItem(id) {
    albPick[albTab] = id; for (const b of dlg.querySelectorAll('.ct')) b.setAttribute('aria-pressed', b.dataset.i === id);
    const d = dlg.querySelector('.cdet'); d.innerHTML = detail(albTab, LIST[albTab].find(x => x.id === id)); d.scrollTop = 0;
  }
  // Ajuda: um assunto por cartao, sempre com figura. Numeros saem das regras, nao sao escritos a mao.
  let helpTab = 'a';
  const or = l => l.slice(0, -1).join(', ') + ' ou ' + l[l.length - 1];
  const hface = (id, star) => `<span class="face f-${facKey(id)}"><img src="${icon(id)}" alt="">${star ? pips(star) : ''}</span>`;
  const topic = (fig, t, x, cls) => `<article class="${cls || ''}"><div class="hfig">${fig}</div><div><h3>${t}</h3><p>${x}</p></div></article>`;
  const HELP = {
    a: () => [
      topic(pic('lutar'), 'A luta é automática', 'Prepare o exército, assista e escolha um prêmio a cada vitória.'),
      topic(pic('ouro'), 'Gaste o ouro', 'Compre tropas ou experiência. Cada nível abre uma vaga, até nove.'),
      topic(`<span class="hrow">${hface('medieval_ranged')}${hface('medieval_tank')}</span>`, 'Arrume a formação', 'Toque na tropa e depois no lugar. Quem fica na frente segura o inimigo.'),
      topic(`<span class="hrow h3">${hface('fera_melee', 1).repeat(3)}</span><span class="harrow" aria-hidden="true">▼</span>${hface('fera_melee', 2)}`, 'Junte três iguais', 'Elas viram uma só, mais forte e com mais uma estrela. O máximo é três.', 'tall'),
      topic(`<span class="hico">${['medieval', 'arcano', 'fera', 'morto'].map(f => ic('f_' + f)).join('')}</span>`, 'Repita a facção', `Com ${or(RL.TIERS)} tropas da mesma facção, o bônus cresce.`),
      topic(pic('chefe'), 'Chefe a cada 5 batalhas', 'É mais forte, mas o prêmio é raro ou melhor.'),
      topic(pic('trofeu'), 'Perdeu? Ganhe glória', 'A partida acaba, e a glória libera exércitos e melhorias.')].join(''),
    b: () => [
      `<article class="wide"><div><h3>Funções</h3><p>Com ${or(RL.JOB_TIERS)} tropas da mesma função, o efeito dela aumenta.</p><ul class="hlist">${Object.keys(D.JOBS).map(j => `<li>${ic('j_' + j)}<span><b>${D.JOBS[j].name}</b> ${({ guard: 'protege os vizinhos', duel: 'acelera no mesmo alvo', assa: 'pula para o fundo', shot: 'mira no mais forte', blast: 'acerta grupos', heal: 'cura os feridos' })[j]}</span></li>`).join('')}</ul></div></article>`,
      `<article class="wide"><div><h3>Cada inimigo paga diferente</h3><ul class="hlist">${Object.keys(D.ENEMIES).map(e => `<li>${ic('e_' + e)}<span><b>${D.ENEMIES[e].name}</b> ${D.ENEMIES[e].reward.toLowerCase()}</span></li>`).join('')}</ul></div></article>`,
      `<article class="wide"><div><h3>Formas e cores</h3><p>A forma diz o que é. A cor mostra a raridade.</p><div class="hshape"><span>${medal('origin', D.ORIGINS[0])}Origem</span><span>${medal('blessing', D.BLESSINGS[0])}Bênção</span><span>${medal('relic', D.RELICS[0])}Relíquia</span></div><p class="hrar">${D.RARITIES.map((r, n) => `<span><i class="dot r${n}"></i>${r.name}</span>`).join('')}</p></div></article>`,
      topic(pic('banco'), 'Banco de reserva', 'Guarda três tropas. Elas não lutam nem contam na facção, mas contam para juntar três.'),
      topic(ic('clones'), 'Círculo azul no chão', 'É um clone: luta só naquela batalha.'),
      topic(pic('auto'), 'Jogar sozinho', 'Com o Automático ligado, a legião luta e escolhe por você.'),
      topic(pic('fim'), 'Fora do jogo', 'A legião luta por até 8 horas. Partidas inteiras sem você rendem 15% da glória. Pausada, ela espera.'),
      `<div class="hwipe">${btn('wipe', 'Apagar todo o progresso')}</div>`].join('')
  };
  function helpWin() { open('Como jogar', ''); catTop('Como jogar', 'ajuda'); dlg.querySelector('.body').className = 'body cat hlp'; dlg.querySelector('.cat').innerHTML = '<nav class="ctabs"></nav><div class="cscroll"></div>'; help('a'); }
  function help(k) {
    helpTab = k; dlg.querySelector('.ctabs').innerHTML = [['a', 'O básico'], ['b', 'Detalhes']].map(([q, n]) => `<button data-act="htab" data-i="${q}" aria-pressed="${q === k}"><b>${n}</b></button>`).join('');
    const box = dlg.querySelector('.cscroll'); box.innerHTML = `<div class="hgrid">${HELP[k]()}</div>`; box.scrollTop = 0; dlg.querySelector('.ctabs [aria-pressed=true]').focus({ preventScroll: true });
  }
  function soundWin() {
    const row = (k, name) => `<section class="vol" data-k="${k}"><button data-act="mute" data-i="${k}" class="vm"></button><b>${name}</b><output></output><button data-act="vol" data-i="${k}:-10" class="step" aria-label="Diminuir ${name}">−</button><input type="range" min="0" max="100" step="5" data-vol="${k}" aria-label="Volume: ${name}"><button data-act="vol" data-i="${k}:10" class="step" aria-label="Aumentar ${name}">+</button></section>`;
    open('Som', `${snd.hasMusic() ? row('music', 'Música') : ''}${row('fx', 'Efeitos')}<p class="note">Toque no desenho para deixar mudo ou voltar ao volume de antes.</p>`); drawVol();
  }
  const volOf = k => snd.on(k) ? Math.round(snd.cfg[k] * 100) : 0;
  function drawVol() {
    for (const el of dlg.querySelectorAll('.vol')) {
      const k = el.dataset.k, v = volOf(k), b = el.querySelector('.vm'), inp = el.querySelector('input'), name = k === 'music' ? 'Música' : 'Efeitos';
      el.classList.toggle('off', !v); el.querySelector('output').textContent = v ? v + '%' : 'Mudo'; if (+inp.value !== v) inp.value = v; inp.style.setProperty('--v', v + '%');
      b.innerHTML = pic((k === 'music' ? 'alaude' : 'trompa') + (v ? '' : 'off')); b.setAttribute('aria-pressed', !v); b.setAttribute('aria-label', `${name}: ${v ? 'deixar mudo' : 'ligar'}`);
    }
  }
  function volStep(k, d) { snd.set(k, (volOf(k) + d) / 100); drawMutes(); drawVol(); if (k === 'fx') snd.play('aco'); }
  dlg.addEventListener('input', e => { if (e.target.dataset.vol) { snd.set(e.target.dataset.vol, e.target.value / 100); drawMutes(); drawVol(); } });
  dlg.addEventListener('change', e => { if (e.target.dataset.vol === 'fx') snd.play('aco'); redoMenu(); });
  dlg.addEventListener('close', () => { if (!away) redoMenu(); if (game.run.phase === 'over') draw(true); });
  let onYes = null;
  // ---------- banco e troca ----------
  let swap = null; // { act, i, u: tropa que chega, n, outs }: exercito e banco cheios, alguem vai embora
  const handPrice = () => { const [id, star] = hand.army.split('|'); return RL.sellPrice({ id, star: +star }); };
  let hand = null; // banco aberto: tropa tocada, { bench: i } ou { army: 'id|estrela' }
  function swapWin(act, i, u, n) { if (!RL.crowd(game.run, u.id, u.star, n)) return false; swap = { act, i, u, n, outs: [] }; swapDraw(); return true; }
  const without = (army, outs) => { const l = army.slice(); for (const o of outs) { const at = l.findIndex(u => u.id === o.id && u.star === o.star); if (at >= 0) l.splice(at, 1); } return l; };
  const same = (a, b) => a.id === b.id && a.star === b.star;
  function swapPick(k) {
    if (!swap || !dlg.open) return;
    const [id, star, bench] = k.split('|'), run = game.run; swap.outs.push({ id, star: +star, bench: !!bench });
    if (swap.outs.length < RL.crowd(run, swap.u.id, swap.u.star, swap.n)) return swapDraw();
    const s = swap; swap = null; dlg.close(); RL[s.act](game, s.i, false, s.outs);
  }
  // Faccoes que sobem ou caem de nivel se o exercito passar a ser este.
  function changes(army) {
    const now = RL.factionStrength(game.run), fs = RL.factionStrength({ army });
    return [...new Set(Object.keys(now).concat(Object.keys(fs)))].map(f => { const a = RL.tierOf(now[f] || 0), b = RL.tierOf(fs[f] || 0);
      return a === b ? '' : `<span class="chg ${b > a ? 'pos' : 'neg'}">${ic('f_' + f)}${b ? RANK[b] : 'sem bônus'}</span>`; }).join('');
  }
  const pairs = u => { const n = twins(u.id, u.star); return u.star < RL.MAX_STAR ? `<span class="duo" role="img" aria-label="${n} de 3 para subir de estrela">${[0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>` : ''; };
  // Uma tropa em cartao: desenho, copias e, quando ha troca em jogo, o que ela muda.
  const tile = (g, act, arg, o) => `<button class="tile f-${facKey(g.id)} ${o.best ? 'best' : ''} ${o.sel ? 'sel' : ''}" data-act="${act}" data-i="${arg}" ${o.off ? 'disabled' : ''}>${o.best ? '<em class="top">Melhor</em>' : ''}<span class="fig"><img src="${icon(g.id)}" alt="">${marks(g.id)}${g.n > 1 ? `<i class="qt">${g.n}×</i>` : ''}<i class="seal f-${facKey(g.id)}">${ic('f_' + facKey(g.id))}</i></span>${stars(g.star)}<b>${D.UNITS[g.id].name}</b>${pairs(g)}${o.dp == null ? '' : `<span class="dp ${o.dp < 0 ? 'neg' : o.dp ? 'pos' : ''}">${o.dp > 0 ? '+' : ''}${o.dp ? fmt(o.dp) + ' força' : 'não muda'}</span>`}${o.chg || ''}</button>`;
  // Cartoes de quem esta na luta, com o ganho de por u (uma ou mais copias) no lugar de cada um.
  function armyTiles(army, u, act, keepPairs) {
    const power = RL.armyPower(Object.assign({}, game.run, { army })), l = groupsOf({ army }).filter(g => !u || !same(g, u)).map(g => {
      if (!u) return { g, dp: null }; const next = without(army, [g]).concat({ id: u.id, star: u.star }); return { g, dp: withArmy(next) - power, chg: changes(next), pair: twins(g.id, g.star) > 1 && g.star < RL.MAX_STAR }; });
    if (u) l.sort((a, b) => b.dp - a.dp); const best = l.find(x => x.dp > 0 && !(keepPairs && x.pair));
    return l.map(x => tile(x.g, act, x.g.id + '|' + x.g.star, { dp: x.dp, chg: x.chg, best: x === best, sel: hand && hand.army === x.g.id + '|' + x.g.star, off: act === 'man' && !RL.canMove(game.run) })).join('');
  }
  function swapDraw() {
    const run = game.run, { u, n, outs } = swap, F = facKey(u.id), more = RL.crowd(run, u.id, u.star, n) - outs.length; hand = null;
    const army = without(run.army, outs.filter(o => !o.bench)), rest = groupsOf({ army: without(RL.benchOf(run), outs.filter(o => o.bench)) }).filter(g => !same(g, u));
    open('Quem vai embora?', `<div class="swin f-${F}">${face(u.id, u.star)}<span class="grow"><small>Chega${n > 1 ? `m ${n}` : ''}</small><b>${D.UNITS[u.id].name}</b><span class="meta">${ic('f_' + F)}${facOf(u.id)}</span></span></div><p>Exército e banco cheios. ${more > 1 ? `Escolha ${more} tropas` : 'Toque em uma tropa'} para ir embora e receba 6 de ouro${more > 1 ? ' por cada uma' : ''}.</p>${rest.length ? `<h3>No banco</h3><div class="tiles">${rest.map(g => tile(g, 'out', `${g.id}|${g.star}|b`, { dp: 0 })).join('')}</div>` : ''}<h3>Na luta</h3><div class="tiles">${armyTiles(army, u, 'out', true)}</div>`);
  }
  // Banco: toque em uma tropa e depois no lugar para onde ela vai.
  function benchWin(keep) {
    if (keep !== true) hand = null;
    const run = game.run, b = RL.benchOf(run), can = RL.canMove(run), full = RL.isFull(run), u = hand && hand.bench != null ? b[hand.bench] : null, man = hand && hand.army;
    const seats = Array.from({ length: RL.BENCH }, (_, i) => { const x = b[i];
      return `<button class="seat ${x ? 'has' : ''} ${u && hand.bench === i ? 'sel' : ''} ${man && (!x || full) ? 'aim' : ''}" data-act="seat" data-i="${i}" ${can && (x || man) ? '' : 'disabled'}>${x ? `<img src="${icon(x.id)}" alt="">${marks(x.id)}` : `<span class="void">${man ? 'Guardar aqui' : 'Vaga'}</span>`}</button>`; }).join('');
    const names = Array.from({ length: RL.BENCH }, (_, i) => b[i] ? `<span>${stars(b[i].star)}<b>${D.UNITS[b[i].id].name}</b>${pairs(b[i])}</span>` : '<span></span>').join('');
    const say = !can ? 'Durante a batalha não dá para trocar.' : u ? (full ? `<b>${D.UNITS[u.id].name}</b> entra no lugar de quem?` : `<b>${D.UNITS[u.id].name}</b> pode entrar: há vaga na luta.`) : man ? (b.length < RL.BENCH && run.army.length > 1 ? 'Toque na vaga do banco para guardar, ou em quem troca com ela.' : 'Toque em quem está no banco para trocar.') : b.length ? 'Toque em uma tropa para trocar de lugar.' : 'Com o exército cheio, a próxima tropa espera aqui.';
    open('Banco de reserva', `<div class="plank"><div class="seats">${seats}</div><img class="wood" src="assets/ui/tabua.webp" alt=""></div><div class="names">${names}</div><div class="say" role="status"><p>${say}</p>${u ? `<span>${full ? '' : btn('enter', `${pic('subir')}Lutar`, 'main')}${btn('dismiss', `${pic('dispensar')}Vender +${RL.sellPrice(u)}`, '', false, hand.bench)}</span>` : man && can && run.army.length > 1 ? `<span>${btn('sell', `${pic('dispensar')}Vender +${handPrice()}`)}</span>` : ''}</div>
      <h3>Na luta <i>${run.army.length} de ${RL.capOf(run)}</i></h3><div class="tiles">${armyTiles(run.army, u && full ? u : null, 'man')}</div><p class="note">Quem está no banco não luta nem conta na sinergia, mas conta para juntar três iguais.</p>`);
  }
  function seat(i) {
    const run = game.run, x = RL.benchOf(run)[i], man = hand && hand.army && hand.army.split('|');
    if (man) { const o = { id: man[0], star: +man[1] }; if (!x) { RL.store(run, o); hand = null; } else if (RL.isFull(run)) { RL.field(run, i, o); hand = null; } else hand = { bench: i }; }
    else hand = !x || hand && hand.bench === i ? null : { bench: i };
    benchWin(true);
  }
  function manPick(k) {
    const run = game.run, [id, star] = k.split('|');
    if (hand && hand.bench != null && RL.isFull(run)) { RL.field(run, hand.bench, { id, star: +star }); hand = null; } else hand = hand && hand.army === k ? null : { army: k };
    benchWin(true);
  }
  function ask(title, text, yes, fn) { onYes = fn; open(title, `<p>${text}</p><div class="row">${btn('yes', yes, 'main')}${btn('close', 'Cancelar')}</div>`); }
  function awaySummary(j) {
    const time = j.total >= 3600 ? (j.total / 3600).toFixed(1).replace('.', ',') + ' h' : Math.max(1, Math.round(j.total / 60)) + ' min';
    const picks = j.picks.slice(-8).reverse().map(p => `<li>Batalha ${p.wave}: <b>${p.o.type === 'unit' ? p.o.n + '× ' + D.UNITS[p.o.id].name : (p.o.type === 'relic' ? RL.REL : RL.BLESS)[p.o.id].name}</b></li>`).join('');
    open('Enquanto você estava fora', `<p>Sua legião lutou por ${time} e venceu ${j.battles} batalha(s).</p>${j.runs.length ? `<h3>Partidas encerradas: ${j.runs.length}, +${j.glory} de glória</h3><p class="note">As que começaram sem você rendem 15% da glória.</p><ul class="list">${j.runs.slice(-6).reverse().map(r => `<li><b>${RL.ORI[r.origin].name}</b> <small>caiu na batalha ${r.wave}, +${r.glory}</small></li>`).join('')}</ul>` : ''}${picks ? `<h3>Últimas escolhas da partida atual</h3><ul class="list">${picks}</ul>` : ''}`);
  }

  // ---------- acoes ----------
  const acts = {
    from: w => { game.meta.from = +w; draw(true); },
    spin: () => { if (game.run.phase === 'origin' && !game.run.spun) spun(); },
    choose: (i, sure) => { if (game.run.phase === 'origin' && !game.run.spun) return spun(); if (phone.matches && !sure && (game.run.phase === 'reward' || game.run.phase === 'map' && game.run.options.length > 1)) { picked = +i; return; } if (game.run.phase === 'origin') i = fromOf(); const o = game.run.phase === 'reward' && game.run.options[+i]; if (!o || o.type !== 'unit' || !swapWin('choose', +i, o, o.n)) RL.choose(game, +i); },
    buy: i => { if (!swapWin('buy', +i, game.run.shop[+i], 1)) RL.buy(game, +i); }, out: k => swapPick(k), bench: () => benchWin(),
    main: () => { const r = game.run; if (document.body.dataset.tab !== 'play') setTab('play'); else if (r.phase === 'battle') acts.pause(); else if (r.phase === 'reward' || r.phase === 'map' && r.options.length > 1) { if (picked >= 0) acts.choose(picked, true); } else acts.choose(0, true); },
    pman, tidy: () => move(r => RL.tidy(r)), pseat: i => pseat(+i), penter: () => { if (hand && hand.bench != null) { const i = hand.bench; move(r => RL.field(r, i)); } }, undo: () => { if (undo) { const [a, b] = JSON.parse(undo.was); game.run.army = a; game.run.bench = b; } undo = hand = null; }, syn: () => open('Sinergias', facsHtml()),
    seat: i => seat(+i), lift: k => { hand = { army: k }; benchWin(true); }, man: k => manPick(k), enter: () => { if (hand && hand.bench != null) RL.field(game.run, hand.bench); benchWin(); },
    sell: () => { const run = game.run, k = hand && hand.army; if (!k) return; const at = hand.p != null ? RL.layout(run.army).indexOf(hand.p) : run.army.findIndex(u => u.id + '|' + u.star === k), u = run.army[at]; if (!u) return;
      const go = () => { RL.sell(run, at); hand = undo = null; draw(true); if (!inplace()) benchWin(); }; if (u.star > 1) ask(`Vender ${D.UNITS[u.id].name}?`, `A tropa vai embora e você recebe ${RL.sellPrice(u)} de ouro.`, 'Vender', go); else go(); },
    dismiss: i => { const u = RL.benchOf(game.run)[+i], go = () => { RL.dismiss(game.run, +i); hand = undo = null; draw(true); if (!inplace()) benchWin(); }; if (!u) return; if (u.star > 1) ask(`Vender ${D.UNITS[u.id].name}?`, `A tropa vai embora e você recebe ${RL.sellPrice(u)} de ouro.`, 'Vender', go); else go(); },
    xp: () => RL.buyXp(game.run), scout: () => { scouting = !scouting; }, reroll: () => RL.reroll(game.run), pass: () => ask('Passar sem prêmio?', 'Você segue para a próxima escolha ou batalha sem levar nenhum dos três.', 'Passar', () => RL.pass(game)),
    menu: () => { save(); showTitle(true); },
    continue: () => showTitle(false),
    newgame: () => {
      const r = game.run, go = () => { if (game.started !== false) RL.restart(game, seed()); game.started = true; game.paused = false; setTab('play'); save(); showTitle(false); };
      if (game.started !== false && r.phase !== 'over' && r.phase !== 'origin') ask('Encerrar esta partida?', `Sua legião para na batalha ${r.wave}${RL.gloryOf(r) ? ` e você recebe ${RL.gloryOf(r)} de glória` : ''}. Não dá para voltar.`, 'Encerrar e começar outra', go); else go();
    },
    restart: () => RL.restart(game, seed()), tab: t => { setTab(t); if (inplace()) hand = undo = null; else if (t !== 'play') scrollTo({ top: $('.stage').offsetHeight }); }, stat: statWin, glory: () => gloryWin(), gtab: k => gloryWin(k), atab: album, aitem: albItem, htab: help, install, sound: soundWin, vol: v => { const [k, d] = v.split(':'); volStep(k, +d); }, mute: k => { snd.mute(k); drawMutes(); if (dlg.open) { drawVol(); return; } const b = $(`#mutes [data-i=${k}]`); if (b) b.focus({ preventScroll: true }); }, album: albumWin, help: helpWin, close: () => dlg.close(),
    unlock: f => { RL.unlockFaction(game.meta, f); gloryWin(); save(); }, upgrade: id => { RL.buyUpgrade(game.meta, id); gloryWin(); save(); },
    auto: () => { game.auto = !game.auto; game.run.wait = 0; }, pause: () => { game.paused = !game.paused; save(); },
    speed: () => { game.speed = game.speed % 3 + 1; save(); },
    wipe: () => ask('Apagar tudo?', 'Você perde a partida, a glória, as melhorias, o recorde e o álbum. Não dá para desfazer.', 'Apagar tudo', () => { game = fresh(); showTitle(true); }),
    yes: () => { dlg.close(); const f = onYes; onYes = null; if (f) f(); },
  };
  const mutesHtml = () => [['music', 'Música', 'alaude', 'alaudeoff'], ['fx', 'Efeitos sonoros', 'trompa', 'trompaoff']].map(([k, n, a, b]) => `<button data-act="mute" data-i="${k}" class="${snd.on(k) ? '' : 'off'}" aria-pressed="${snd.on(k)}" aria-label="${n}" title="${n}: ${snd.on(k) ? 'ligado' : 'mudo'}">${pic(snd.on(k) ? a : b)}</button>`).join('') + `<button data-act="sound" aria-label="Ajustar o volume" title="Ajustar o volume">${ic('sound')}</button>`;
  const drawMutes = () => { $('#mutes').innerHTML = mutesHtml(); $('.hsound').innerHTML = pic(snd.on('fx') || (snd.on('music') && snd.hasMusic()) ? 'trompa' : 'trompaoff'); };
  const starsOf = r => RL.everyone(r).reduce((a, u) => Math.max(a, u.star), 0) * 100 + RL.everyone(r).filter(u => u.star > 1).length;
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled || away) return;
    const before = game.run.phase, was = game.run, gold = was.gold, lvl = was.lvl, top = starsOf(was), act = b.dataset.act, offer = before !== 'reward' ? null : act === 'choose' ? was.options[+b.dataset.i] : act === 'main' ? was.options[picked] : null;
    if (!['pman', 'tidy', 'pseat', 'penter', 'undo', 'dismiss', 'sell', 'yes', 'close', 'syn'].includes(act)) { undo = null; if (hand && inplace()) hand = null; }
    acts[b.dataset.act](b.dataset.i);
    if (game.run === was) {
      if (starsOf(was) > top || was.lvl > lvl) snd.play('fundir');
      else if (offer && was.phase !== 'reward') snd.play(offer.r >= 3 ? 'premioRaro' : 'premio');
      else if (b.dataset.act === 'reroll') snd.play('dado');
      else if (was.gold < gold) snd.play('moeda');
      else if (was.phase === 'battle' && before !== 'battle') snd.play(was.battle.opt.boss ? 'chefe' : 'marcha');
      else snd.play('toque');
    } else snd.play('dado');
    if (b.dataset.act !== 'tab' && b.dataset.act !== 'stat') draw(true);
    redoMenu();
    if (before !== game.run.phase && matchMedia('(max-width: 759px)').matches) scrollTo({ top: 0 });
  });
  addEventListener('keydown', e => {
    if (e.target.closest('button') && e.key === ' ' || dlg.open || away || !title.hidden) return;
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) { if (e.key === ' ') e.preventDefault(); return; }
    const kb = dk() && panel.querySelector(`[data-key="${/^[1-3a-z]$/i.test(e.key) ? e.key.toLowerCase() : '-'}"]`);
    if (kb) { kb.click(); return; }
    if (dk() && e.key !== ' ') return; // aqui so valem as teclas a vista
    if (/^[1-3]$/.test(e.key) && ['map', 'reward', 'origin'].includes(game.run.phase) && !game.paused) { acts.choose(+e.key - 1); draw(true); }
    if (e.key === ' ') { e.preventDefault(); acts.pause(); draw(true); }
  });

  // ---------- tempo ----------
  function comeBack() {
    const s = (Date.now() - game.savedAt) / 1000;
    if (game.started === false || game.paused || !(s > 1)) return;
    if (s < AWAY_MIN) { for (let i = 0; i < s / RL.DT; i++) RL.tick(game, game.auto); return; }
    away = RL.startAway(game, s); $('#sim').hidden = false;
  }
  function loop(now) {
    requestAnimationFrame(loop);
    if (document.hidden) { last = now; return; }
    const dt = Math.min(0.25, (now - last) / 1000 || 0); last = now;
    if (away) {
      const end = performance.now() + 12; let done = false;
      while (!done && performance.now() < end) done = RL.stepAway(game, away, 200);
      $('#simbar').style.transform = `scaleX(${1 - away.left / away.total})`;
      if (done) { const j = away; away = null; $('#sim').hidden = true; draw(true); if (!title.hidden) showTitle(true); awaySummary(j); }
      return;
    }
    const ev = [], r0 = game.run;
    snd.scene(!title.hidden ? 'titulo' : r0.phase === 'battle' ? (r0.battle.opt.boss ? 'chefe' : r0.battle.opt.kind) : 'camp', title.hidden && game.paused);
    if (!title.hidden) return;
    enter();
    if (r0.phase === 'origin' && !r0.spun) { if (!game.paused && !dlg.open) spin(dt); view.frame(r0, dt, false); draw(); return; }
    const b0 = r0.phase === 'battle' && r0.battle, still = game.paused || dlg.open;
    view.late = !!b0 && inplace() && !calm.matches;
    const rate = b0 ? game.speed * (view.late && b0.end > 1.05 ? 0.3 : 1) : 1; // camera lenta na ultima queda
    if (!b0) hold = 0; else if (!still && hold > 0) hold = Math.max(0, hold - dt * Math.min(2, game.speed));
    view.intro = calm.matches || !hold ? 0 : Math.pow(hold / holdAll, 1.5);
    if (hold > 0) { if (!still) view.frame(r0, dt, false); draw(); return; }
    if (!still) {
      acc += dt * rate;
      while (acc >= RL.DT) { acc -= RL.DT; RL.tick(game, game.auto, ev); }
      if ((saveT += dt) > 4) { saveT = 0; save(); }
    }
    snd.events(ev, game.run); view.events(ev); view.frame(game.run, dt * rate, game.paused || dlg.open); draw();
  }
  matchMedia('(min-width: 760px)').addEventListener('change', () => setTab(document.body.dataset.tab));
  for (const q of [phone, low, desk]) q.addEventListener('change', () => { hand = undo = null; draw(true); });
  let hiddenByUs = false;
  document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); hiddenByUs = true; } else if (hiddenByUs) { hiddenByUs = false; if (!away) comeBack(); } });
  addEventListener('pagehide', save);
  $('#icgold').innerHTML = ic('gold'); $('#icglory').innerHTML = ic('glory'); setTab('play'); drawMutes();
  comeBack(); if (!away) draw(true); showTitle(true);
  requestAnimationFrame(loop);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
