// Tela, salvamento e tempo. As regras ficam em engine.js.
(function () {
  const D = RLData, ic = RLIcon, snd = RLSound, { fmt, icon, foeIcon, Renderer } = RLRender, KEY = 'random-legion-v1' /* nome antigo do jogo: nao mudar, guarda o progresso de quem ja joga */, AWAY_MIN = 30;
  const $ = s => document.querySelector(s), panel = $('#panel'), dlg = $('#dialog');
  const seed = () => crypto.getRandomValues(new Uint32Array(1))[0];
  let game = load() || fresh(), acc = 0, last = 0, lastKey = '', saveT = 0, away = null, broken = false;
  const view = new Renderer($('#field')), demoView = new Renderer($('#demo')), title = $('#title');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let demo = null, demoAcc = 0;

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
  const toneOf = k => tone[k] || (k === 'greed' || k === 'chaos' || k === 'solo' ? 'atk' : 'spec');
  const isPct = k => D.MODS[k][0] === '%';
  const val = (k, v) => (v < 0 ? '−' : k === 'execute' ? '' : '+') + (isPct(k) ? num(Math.abs(v)) + '%' : Math.max(1, Math.round(Math.abs(v))));
  function modText(k, v) {
    if (k === 'execute') return 'de vida ou menos: executa o inimigo';
    if (k === 'clones') return Math.round(v) === 1 ? 'clone no início da luta' : 'clones no início da luta';
    if (k === 'cap') return Math.round(v) === 1 ? 'vaga no exército' : 'vagas no exército';
    if (k === 'scout') return 'inimigos a mais para ver e escolher antes de cada luta';
    return D.MODS[k].slice(2);
  }
  // Frase curta para as tres cartas lado a lado no celular; a completa fica onde ha espaco.
  const SHORT = { dmg: 'dano', hp: 'vida', aspd: 'velocidade de ataque', crit: 'chance de crítico', critd: 'dano crítico', armor: 'menos dano sofrido', dodge: 'esquiva', leech: 'roubo de vida', regen: 'cura por segundo', gold: 'ouro', splash: 'chance de explosão', revive: 'chance de reviver', thorns: 'dano devolvido', luck: 'sorte', boss: 'dano em chefes', recruit: 'chance de recrutar inimigo', execute: 'de vida ou menos: inimigo morre', chaos: 'dano por facção', shield: 'vida em escudo', slow: 'inimigo mais lento', weak: 'vida tirada do inimigo', greed: 'dano a cada 100 de ouro', solo: 'dano por vaga livre', scout: 'inimigos para escolher', r_tank: 'dano e vida: Defensores', r_melee: 'dano e vida: Guerreiros', r_ranged: 'dano e vida: Atiradores', r_special: 'dano e vida: Especia\u00adlistas' };
  const fxLi = (icn, cls, big, text) => { const s = SHORT[icn]; return `<li class="${cls}"><span class="fi">${ic(icn)}</span><span><b>${big}</b> ${s ? `<span class="lg">${text}</span><span class="sm">${s}</span>` : text}</span></li>`; };
  const fx = (mods, q, extra) => { const l = Object.keys(mods).map(k => fxLi(k, mods[k] < 0 ? 'neg' : 't-' + toneOf(k), val(k, mods[k] * (q || 1)), modText(k, mods[k] * (q || 1)))).concat(extra || []); return l.length ? `<ul class="fx">${l.join('')}</ul>` : ''; };
  const pips = n => `<span class="pips" role="img" aria-label="${n} estrela${n > 1 ? 's' : ''}">${ic.line('glory').repeat(n)}</span>`;
  const btn = (act, html, cls, off, arg) => `<button class="${cls || ''}" data-act="${act}" data-i="${arg == null ? '' : arg}" ${off ? 'disabled' : ''}>${html}</button>`;
  const coin = n => `<span class="price">${ic('gold')}${n}</span>`;
  const roleOf = id => D.ROLES[D.UNITS[id].role].name, facKey = id => D.UNITS[id].faction, facOf = id => D.FACTIONS[facKey(id)].name;
  const face = (id, star) => `<span class="face f-${facKey(id)}"><img src="${icon(id)}" alt="">${star ? pips(star) : ''}</span>`;
  const role = id => `<span class="role">${ic('r_' + D.UNITS[id].role)}${roleOf(id)}</span>`;
  // Forma diz o que e: origem = escudo, bencao = circulo, reliquia = losango. Cor diz a raridade.
  const medal = (type, x) => type === 'origin' ? `<span class="medal origin"><img src="assets/origins/${x.id}.webp" alt=""></span>` : `<span class="medal ${type}"><img src="assets/icons/${type[0]}_${x.id}.webp" alt=""></span>`;
  const dictOf = t => t === 'relic' ? RL.REL : t === 'origin' ? RL.ORI : RL.BLESS;
  const convertFx = x => x.convert ? [fxLi('f_' + x.convert, 't-spec', 'Metade', `das outras tropas vira ${D.FACTIONS[x.convert].name}`)] : [];

  // Barra de sinergia com um trecho por nivel; 'plus' mostra o que uma escolha acrescentaria.
  function tierBar(n, plus) {
    let lo = 0;
    return `<span class="tiers" aria-hidden="true">${RL.TIERS.map((t, j) => { const p = v => Math.max(0, Math.min(1, (v - lo) / (t - lo))) * 100, h = `<span class="k${j + 1} ${n >= t ? 'full' : ''}"><i style="width:${p(n + (plus || 0))}%" class="plus"></i><i style="width:${p(n)}%"></i><b>${t}</b></span>`; lo = t; return h; }).join('')}</span>`;
  }
  const affected = mods => { const k = Object.keys(mods).filter(x => /^[fr]_/.test(x)); if (!k.length) return -1; return game.run.army.filter(u => k.some(x => x === 'f_' + facKey(u.id) || x === 'r_' + D.UNITS[u.id].role)).length; };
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
      return `<button class="card" data-act="choose" data-i="${i}"><span class="band f-${f}">${face(o.id, o.star)}<span><small>${joins(o.id, o.star, o.n) ? 'Melhora tropa' : o.n > 1 ? `+${o.n} tropas` : '+1 tropa'}</small><b>${D.UNITS[o.id].name}</b></span></span>
        <span class="inner">${role(o.id)}${outcome(o.id, o.star, o.n)}<span class="syn-pre f-${f}">${ic('f_' + f)}<span><span class="lg">${facOf(o.id)}: tropas</span><span class="sm">Tropas</span> ${n} → <b>${to}</b>${tierBar(n, Math.max(0, to - n))}</span></span>${b > a ? `<span class="tag"><span class="lg">Sinergia sobe para</span><span class="sm">Sinergia</span> ${RANK[b]}</span>` : b < a ? `<span class="tag bad"><span class="lg">Sinergia cai para</span><span class="sm">Cai para</span> ${RANK[b]}</span>` : ''}</span></button>`;
    }
    const x = dictOf(o.type)[o.id], hit = x.convert ? -1 : affected(x.mods); // o portal ja diz o que transforma
    return `<button class="card" data-act="choose" data-i="${i}"><span class="band r${o.r}">${medal(o.type, x)}<span><small>${o.type === 'relic' ? 'Relíquia' : 'Bênção'} ${FEM[o.r]}</small><b>${x.name}</b></span></span><span class="inner">${fx(x.mods, o.q, convertFx(x))}${hit >= 0 ? `<span class="tag ${hit ? '' : 'off'}">${hit ? `<span class="lg">Afeta ${hit} de ${game.run.army.length} tropas suas</span><span class="sm">${hit} de ${game.run.army.length} tropas</span>` : '<span class="lg">Nenhuma tropa sua usa isso ainda</span><span class="sm">Nenhuma tropa usa</span>'}</span>` : ''}</span></button>`;
  }
  const autoNote = () => game.auto ? '<p class="note">Automático ligado: a escolha sai em instantes, seguindo o seu estilo.</p>' : '';
  const pic = n => `<img class="pic" src="assets/ui/${n}.webp" alt="">`;
  const lacks = c => { const n = c - game.run.gold; return `falta${n > 1 ? 'm' : ''} ${n}`; };
  const pay = c => game.run.gold < c ? `<span class="lack">${ic('gold')}${c}<span class="sr">, ${lacks(c)}</span></span>` : coin(c);
  const rollBtn = (what, sub) => { const c = RL.rerollCost(game.run), f = game.run.freeRolls; return dealBtn('reroll', 'trocar', what, c || f < 2 ? sub : `${sub} (${f} grátis)`, c); };
  // Setinha dourada que sobe: so aparece em melhoria que ja da para comprar.
  const SETA = '<span class="seta" aria-hidden="true"><svg viewBox="0 0 24 26"><path d="M12 2 22 13H16V24H8V13H2Z"/></svg></span>';
  // Botao do acampamento: quadro com o desenho, o que faz e o preco numa faixa dourada, como nas cartas de tropa.
  const dealBtn = (act, img, name, sub, c) => btn(act, `<span class="dpic">${pic(img)}${act === 'train' && game.run.gold >= c ? SETA : ''}</span><span class="dtx"><b>${name}</b><small>${sub}</small></span><span class="dbuy">${c ? pay(c) : 'Grátis'}</span>`, `deal d-${act} ${game.run.gold < c ? 'poor' : ''}`, game.run.gold < c);
  // Diz o que a tropa faz pelo exercito: entra mais uma, ou junta com duas iguais e melhora.
  const stars = n => `<span class="stars" role="img" aria-label="${n} estrela${n > 1 ? 's' : ''}">${ic.line('glory').repeat(n)}</span>`;
  const joins = (id, star, n) => star < RL.MAX_STAR && twins(id, star) + n >= 3;
  // Cada estrela multiplica o ataque e a vida da tropa pelo mesmo valor.
  const gain = () => { const v = Math.round((RL.STAR - 1) * 100); return `<span class="gain"><span>${ic('dmg')}<b>+${v}%</b> ataque</span><span>${ic('hp')}<b>+${v}%</b> vida</span></span>`; };
  function outcome(id, star, n) {
    const have = twins(id, star), top = star >= RL.MAX_STAR;
    if (joins(id, star, n)) return `<span class="out up"><b>${stars(star)}<i>vira</i>${stars(star + 1)}</b>${gain()}<small>junta com ${have === 1 ? 'a sua' : have ? `suas ${have}` : 'as outras'}</small></span>`;
    const out = RL.crowd(game.run, id, star, n);
    const slot = j => `<i class="${j < have ? 'has' : j < have + n ? 'add' : ''}">${j < have + n ? `<img src="${icon(id)}" alt="">` : ''}</i>`;
    return `<span class="out"><span class="slots f-${facKey(id)}" aria-hidden="true">${top ? '' : slot(0) + slot(1) + slot(2)}</span><small>${out ? 'você escolhe quem sai' : RL.isFull(game.run) ? `vai para o banco${top ? '' : `<br>${have + n} de 3 para ${stars(star + 1)}`}` : top ? 'nível máximo' : `${have + n} de 3 para ${stars(star + 1)}`}</small></span>`;
  }
  function hireCard(s, i) {
    const run = game.run, up = !s.sold && joins(s.id, s.star, 1), poor = !s.sold && run.gold < s.price, bye = !s.sold && RL.crowd(run, s.id, s.star, 1), keep = !s.sold && !up && !bye && RL.isFull(run);
    return btn('buy', `<span class="what">${s.sold ? '' : pic(up ? 'melhoria' : bye ? 'trocar' : keep ? 'guardar' : 'tropa')}${s.sold ? 'Contratada' : up ? 'Melhora' : bye ? 'Trocar' : keep ? 'Guardar' : '+1 tropa'}</span><span class="pic-f">${face(s.id, s.star)}<span class="seal f-${facKey(s.id)}" title="${facOf(s.id)}">${ic('f_' + facKey(s.id))}</span>${up && !s.sold && !poor ? SETA : ''}</span><b class="nm">${D.UNITS[s.id].name}</b>${role(s.id)}${s.sold ? '<span class="out"><small>Já é sua</small></span>' : outcome(s.id, s.star, 1)}<span class="buy">${s.sold ? ic('check') : `${ic('gold')}${s.price}${poor ? `<span class="sr">, ${lacks(s.price)}</span>` : ''}`}</span>`, `hire ${s.sold ? 'sold' : up ? 'up' : bye ? 'swap' : keep ? 'keep' : ''} ${poor ? 'poor' : ''}`, s.sold || poor, i);
  }
  // Banco de reserva. A seta verde avisa que a tropa guardada deixaria o exercito mais forte.
  const withArmy = army => RL.armyPower(Object.assign({}, game.run, { army }));
  function bestField(u) {
    const run = game.run, now = RL.armyPower(run); if (!RL.isFull(run)) return withArmy(run.army.concat(u)) - now;
    return Math.max(...groupsOf(run).map(g => withArmy(without(run.army, [g]).concat(u)) - now));
  }
  const benchSlots = () => { const b = RL.benchOf(game.run); return Array.from({ length: RL.BENCH }, (_, i) => b[i] ? `<i class="has f-${facKey(b[i].id)}"><img src="${icon(b[i].id)}" alt="">${b[i].star > 1 ? stars(b[i].star) : ''}${bestField(b[i]) > 0 ? '<u></u>' : ''}</i>` : '<i></i>').join(''); };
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
  // O papel de cada tipo de tropa na formacao.
  const JOBS = [['tank', 'Segura a luta', 'Linha de frente'], ['melee', 'Bate de perto', ''], ['special', 'Magia em grupo', 'Fundo'], ['ranged', 'Mira o mais forte', '']];
  function panelHtml() {
    const run = game.run;
    if (run.phase === 'origin') {
      const o = RL.ORI[run.origin], extra = [];
      if (o.gold) extra.push(fxLi('gold', 't-luk', '+' + o.gold, 'de ouro no começo'));
      if (o.relics) extra.push(fxLi('luck', 't-luk', '+' + o.relics, o.relics > 1 ? 'relíquias no começo' : 'relíquia no começo'));
      return `<section class="hero"><div class="band r${o.r}">${medal('origin', o)}<span><small>Sua origem nesta partida: ${D.RARITIES[o.r].name.toLowerCase()}</small><h2>${o.name}</h2><em>${o.text}</em></span></div>
        <div class="inner">${fx(o.mods, 1, extra)}<h3>Suas primeiras tropas</h3><div class="line">${groupsOf(run).map(u => `<span>${face(u.id, u.star)}<b>${u.n > 1 ? u.n + '× ' : ''}${D.UNITS[u.id].name}</b></span>`).join('')}</div>${startHtml()}${btn('choose', `Marchar${fromOf() > 1 ? ` para a batalha ${fromOf()}` : ''}`, 'main', false, 0)}</div></section>${autoNote()}`;
    }
    if (run.phase === 'map') {
      const mine = RL.armyPower(run), full = run.army.length >= RL.capOf(run);
      const one = run.options.length === 1, boss = run.options[0].boss;
      // Sem batedores o inimigo e surpresa: so aparece quando a luta comeca.
      const foes = one ? '' : `<div class="cards">${run.options.map((o, i) => {
        const E = D.ENEMIES[o.kind], p = RL.foePower(run, o), r = mine / p, c = r > 1.35 ? 'ok' : r > 0.95 ? 'mid' : 'bad';
        const body = `<span class="band e-${o.kind}"><span class="emblem">${ic('e_' + o.kind)}</span><span><small>${o.boss ? 'Chefe, ' : ''}${E.name}</small><b>${o.place}</b></span><img class="foe" src="${foeIcon(o.kind, o.boss ? 'melee' : 'tank')}" alt=""></span>
          <span class="inner"><span class="kv"><small>Como luta</small>${E.trait}</span><span class="kv"><small>Prêmio</small><b>${E.reward}</b></span>
          <span class="odds ${c}"><span><b>${c === 'ok' ? 'Você é favorito' : c === 'mid' ? 'Luta parelha' : 'Muito arriscado'}</b><small>${o.boss ? 'Relíquia garantida' : ['Prêmio menor', 'Prêmio normal', 'Prêmio maior'][o.danger]}</small></span><span class="duel"><i style="width:${Math.max(6, Math.min(94, mine / (mine + p) * 100))}%"></i></span><span><small>Você ${fmt(mine)}</small><small>Eles ${fmt(p)}</small></span></span></span>`;
        return `<button class="card" data-act="choose" data-i="${i}">${body}</button>`;
      }).join('')}</div>`;
      const camp = `<section class="camp"><div class="chead"><h2>Acampamento</h2>${benchBtn()}</div>
        <div class="hires">${run.shop.map(hireCard).join('')}</div>
        <div class="row deals">${dealBtn('train', 'treino', 'Treinar todos', run.train ? `<span class="tfull">Dano e vida: +${run.train * 6}% <i>vira +${run.train * 6 + 6}%</i></span><span class="tslim">+6% dano e vida</span>` : '+6% de dano e vida', RL.trainCost(run))}${rollBtn('Trocar tropas', 'Mostra outras três')}</div></section>`;
      return one ? `${autoNote()}${camp}<div class="go">${btn('choose', `${pic(boss ? 'chefe' : 'lutar')}<span><b>${boss ? 'Enfrentar o chefe' : 'Lutar'}</b><small>Batalha ${run.wave}</small></span>`, `main fight ${boss ? 'boss' : ''}`, false, 0)}</div>`
        : `<h2>${boss ? 'Chefe à frente. Qual você encara?' : 'Seus batedores acharam três. Quem você ataca?'}</h2>${autoNote()}${foes}${camp}`;
    }
    if (run.phase === 'reward') {
      if (run.prep) return `<div class="rhead">${pic('subir')}<div class="won"><b>Monte seu exército</b><h2>Prêmio ${run.prepAll - run.prep + 1} de ${run.prepAll}, antes da batalha ${run.wave}</h2></div></div>${autoNote()}<div class="cards trio">${run.options.map(rewardCard).join('')}</div><div class="row deals">${rollBtn('Trocar prêmios', 'Mostra outros três')}</div>`;
      const l = run.last;
      return `<div class="rhead">${pic('vitoria')}<div class="won"><b>Vitória!</b><h2>Escolha 1 prêmio</h2></div><div class="got"><span>${pic('ouro')}+${l.gold}<span class="sr"> de ouro</span></span>${l.drops.map(id => `<span>${medal('relic', RL.REL[id])}${RL.REL[id].name}</span>`).join('')}${l.recruits.map(id => `<span>${face(id)}${D.UNITS[id].name} entrou</span>`).join('')}</div></div>${autoNote()}<div class="cards trio">${run.options.map(rewardCard).join('')}</div><div class="row deals">${rollBtn('Trocar prêmios', 'Mostra outros três')}</div>`;
    }
    if (run.phase === 'battle') {
      const o = run.battle.opt, E = D.ENEMIES[o.kind];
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
  function armyHtml() {
    const run = game.run, fs = RL.factionStrength(run), all = groupsOf(run), cap = RL.capOf(run);
    const men = run.army.slice().sort((a, b) => fs[facKey(b.id)] - fs[facKey(a.id)] || (facKey(a.id) < facKey(b.id) ? -1 : facKey(a.id) > facKey(b.id) ? 1 : b.star - a.star || (a.id < b.id ? -1 : 1))), b = RL.benchOf(run);
    return `<section class="board"><div class="head"><h2>Seu exército <i>${run.army.length}/${cap}</i></h2><span class="power">${ic('sword')}<b>${fmt(RL.armyPower(run))}</b> de força</span></div>
      <div class="men" style="--n:${Math.ceil(cap / 2)}">${Array.from({ length: cap }, (_, i) => men[i] ? `<button class="man f-${facKey(men[i].id)}" data-act="lift" data-i="${men[i].id}|${men[i].star}" title="${D.UNITS[men[i].id].name}" aria-label="${D.UNITS[men[i].id].name}, ${men[i].star} estrela${men[i].star > 1 ? 's' : ''}"><img src="${icon(men[i].id)}" alt="">${stars(men[i].star)}</button>` : '<i class="man free" aria-hidden="true"></i>').join('')}</div>
      <button class="rest" data-act="bench" aria-label="Banco de reserva: ${b.length} de ${RL.BENCH} vagas"><span class="rhd"><b>Banco de reserva</b><i>${b.length}/${RL.BENCH}</i></span><span class="seats">${Array.from({ length: RL.BENCH }, (_, i) => b[i] ? `<span class="seat">${bestField(b[i]) > 0 ? `<em class="gup">+${fmt(bestField(b[i]))}</em>` : ''}<img src="${icon(b[i].id)}" alt="${D.UNITS[b[i].id].name}">${b[i].star > 1 ? stars(b[i].star) : ''}</span>` : '<span class="seat"><span class="void">Vaga</span></span>').join('')}</span><img class="wood" src="assets/ui/tabua.webp" alt=""></button></section>
      <p class="note">Três tropas iguais viram uma mais forte. Com 2, 4, 6 ou 8 da mesma facção, todas ganham bônus.</p>
      ${Object.keys(fs).sort((a, b) => fs[b] - fs[a]).map(f => {
        const t = RL.tierOf(fs[f]), nx = RL.TIERS[t];
        return `<section class="fac f-${f} k${t} ${t ? 'on' : ''}"><header><span class="emblem">${ic('f_' + f)}</span><span><b>${D.FACTIONS[f].name}</b><small>${tropas(fs[f])}</small></span><span class="lv">${t ? ic.line('glory') : ''}${RANK[t]}</span></header>${tierBar(fs[f])}
          <div class="trait">${t ? `<div class="now"><small>Bônus ativo</small>${traitText(f, t)}${bondText(f, t)}</div>` : ''}${nx ? `<div class="next"><small>${t ? 'Para chegar a ' + RANK[t + 1] : 'Para ativar'}: falta${nx - fs[f] > 1 ? 'm' : ''} ${tropas(nx - fs[f])}</small>${traitText(f, t + 1)}${bondText(f, t + 1)}</div>` : ''}</div>
          <div class="troops">${all.filter(u => facKey(u.id) === f).map(u => `<div>${face(u.id, u.star)}<b>${u.n > 1 ? u.n + '× ' : ''}${D.UNITS[u.id].name}</b>${role(u.id)}${u.star < RL.MAX_STAR ? `<span class="fuse" role="img" aria-label="${u.n} de 3 para fundir">${[0, 1, 2].map(i => `<i class="${i < u.n ? 'on' : ''}"></i>`).join('')}</span>` : ''}</div>`).join('')}</div></section>`;
      }).join('')}`;
  }
  function merged(list) { const o = {}; for (const x of list) { const y = o[x.id] || (o[x.id] = { id: x.id, q: 0, n: 0 }); y.q += x.q; y.n++; } return Object.values(o); }
  function bonusHtml() {
    const run = game.run, m = RL.mods(run), O = RL.ORI[run.origin], live = k => Math.abs(m[k] || 0) > 0.004;
    const tile = (k, label) => `<button class="stat t-${toneOf(k)} ${m[k] < 0 ? 'neg' : ''}" data-act="stat" data-i="${k}">${ic(k)}<b>${val(k, maxed(k, m[k]) ? LIMIT[k] : m[k])}</b><small>${label}</small>${maxed(k, m[k]) ? '<em>no máximo</em>' : ''}</button>`;
    const sec = STATS.map(([name, c, o]) => { const l = Object.keys(o).filter(live); return l.length ? `<h3 class="t-${c}">${name}</h3><div class="stats">${l.map(k => tile(k, o[k])).join('')}</div>` : ''; }).join('');
    const spec = Object.keys(m).filter(k => /^[fr]_/.test(k) && live(k));
    const item = (type, x, q, n) => `<li>${medal(type, x)}<div><b>${x.name}${n > 1 ? ` <i>×${n}</i>` : ''}</b><small>${type === 'origin' ? D.RARITIES[x.r].name : FEM[x.r][0].toUpperCase() + FEM[x.r].slice(1)}</small>${fx(x.mods, q) || `<p>${x.text || ''}</p>`}</div></li>`;
    const list = (t, type, arr, map, empty) => `<h3>${t} <i>${arr.length}</i></h3>${arr.length ? `<ul class="items">${merged(arr).map(x => item(type, map[x.id], x.q, x.n)).join('')}</ul>` : `<p class="note">${empty}</p>`}`;
    return `<div class="head"><h2>Seus bônus somados</h2></div><p class="note">Toque em um bônus para ver de onde ele vem.</p>${sec}${spec.length ? `<h3 class="t-spec">Só para algumas tropas</h3><div class="stats">${spec.map(k => tile(k, k[0] === 'f' ? D.FACTIONS[k.slice(2)].name : D.ROLES[k.slice(2)].name + (k === 'r_tank' ? 'es' : 's'))).join('')}</div>` : ''}${sec || spec.length ? '' : '<p class="note">Nenhum ainda. Bênçãos, relíquias e sinergias aparecem aqui.</p>'}
      <h3>Origem</h3><ul class="items">${item('origin', O, 1, 1)}</ul>${list('Bênçãos', 'blessing', run.blessings, RL.BLESS, 'Você ainda não recebeu nenhuma. Cultistas dão as melhores.')}${list('Relíquias', 'relic', run.relics, RL.REL, 'Nenhuma ainda. Monstros e chefes costumam deixar.')}`;
  }
  function statWin(k) {
    const label = STATS.map(s => s[2][k]).find(Boolean) || (k[0] === 'f' ? D.FACTIONS[k.slice(2)].name : D.ROLES[k.slice(2)].name);
    const NAMES = { train: ['Treino no acampamento', 'train'], upgrade: ['Melhorias permanentes', 'glory'], chaos: ['Facções diferentes no exército', 'chaos'], greed: ['Ouro guardado', 'greed'], solo: ['Vagas livres no exército', 'solo'] };
    const KIND = { origin: 'Origem', blessing: 'Bênção', relic: 'Relíquia', synergy: 'Sinergia', train: 'Acampamento', upgrade: 'Glória', derived: 'Muda junto com o exército' };
    const rows = RL.sources(game.run).filter(x => x.mods[k]).sort((a, b) => b.mods[k] - a.mods[k]).map(x => {
      const it = ['origin', 'blessing', 'relic'].includes(x.type) ? dictOf(x.type)[x.id] : null;
      const pic = it ? medal(x.type, it) : x.type === 'synergy' ? `<span class="emblem f-${x.id}">${ic('f_' + x.id)}</span>` : `<span class="emblem">${ic(NAMES[x.id][1])}</span>`;
      return `<li>${pic}<div><b>${it ? it.name : x.type === 'synergy' ? D.FACTIONS[x.id].name : NAMES[x.id][0]}</b><small>${KIND[x.type]}</small></div><strong>${val(k, x.mods[k])}</strong></li>`;
    }).join('');
    open(label, `<div class="total t-${toneOf(k)}">${ic(k)}<b>${val(k, maxed(k, RL.mods(game.run)[k]) ? LIMIT[k] : RL.mods(game.run)[k])}</b><span>${/^[fr]_/.test(k) ? 'de dano e vida' : modText(k, RL.mods(game.run)[k])}</span></div>${maxed(k, RL.mods(game.run)[k]) ? '<p class="note">Este bônus já está no máximo: somar mais não muda nada.</p>' : ''}<h3>De onde vem</h3><ul class="items from">${rows}</ul>`);
  }
  function stripHtml() {
    const fs = RL.factionStrength(game.run), l = Object.keys(fs).sort((a, b) => fs[b] - fs[a]);
    const chip = f => { const n = fs[f], t = RL.tierOf(n), nx = RL.TIERS[t], lo = t ? RL.TIERS[t - 1] : 0;
      return `<span class="chip f-${f} k${t} ${t ? 'on' : ''}">${ic('f_' + f)}<span><b>${D.FACTIONS[f].name}</b><small>${nx ? `+${nx - n} para ${RANK[t + 1]}` : 'No máximo'}</small></span><i style="width:${nx ? (n - lo) / (nx - lo) * 100 : 100}%"></i></span>`; };
    return `<button data-act="tab" data-i="army" aria-label="Ver exército e bônus de facção">${l.slice(0, 3).map(chip).join('')}${l.length > 3 ? `<span class="more">+${l.length - 3}</span>` : ''}</button>`;
  }
  function draw(force) {
    const r = game.run, key = [r.seed, r.phase, r.wave, r.gold, r.rolls, r.freeRolls, r.train, r.army.length, RL.benchOf(r).length, r.blessings.length, r.relics.length, r.prep, game.meta.from, game.auto, r.shop.map(s => s.sold)].join();
    if (r.phase === 'over' && !r.banked) { r.record = r.wave > game.meta.best; r.newFound = r.seenNew.filter(k => !game.meta.seen[k]).length; RL.bank(game); save(); }
    $('#gold').textContent = fmt(r.gold); $('#glory').textContent = fmt(game.meta.glory);
    $('#auto').setAttribute('aria-pressed', game.auto); $('#speed').textContent = game.speed + '×';
    $('#pause').textContent = game.paused ? 'Continuar' : 'Pausar'; $('#pause').setAttribute('aria-pressed', game.paused); $('#veil').hidden = !game.paused; $('#warn').hidden = !broken;
    if (force || key !== lastKey) {
      lastKey = key; const f = document.activeElement, at = f && panel.contains(f) && f.dataset.act ? `[data-act="${f.dataset.act}"][data-i="${f.dataset.i}"]` : '';
      document.body.dataset.phase = r.phase;
      const p = (r.wave - 1) % 5; $('#wave').innerHTML = p === 4 ? `<small>Chefe</small> ${r.wave}` : `<small>Batalha</small> ${r.wave}`; $('.track').classList.toggle('boss', p === 4);
      $('#steps').innerHTML = [0, 1, 2, 3].map(i => `<span class="${i === p ? 'now' : ''}">${pic(i < p ? 'vencida' : i === p ? 'atual' : 'futura')}</span>`).join('') + `<span class="chief ${p === 4 ? 'now' : ''}" title="Chefe">${pic('caveira')}</span>`;
      $('#narmy').textContent = `${r.army.length}/${RL.capOf(r)}`; $('#nbonus').textContent = 1 + r.blessings.length + r.relics.length;
      const end = $('#end'), over = r.phase === 'over'; if (over) end.innerHTML = endHtml(); if (end.hidden === over) { end.hidden = !over; end.scrollTop = 0; document.body.classList.toggle('ended', over); }
      panel.innerHTML = panelHtml(); $('#strip').innerHTML = stripHtml(); $('#army').innerHTML = armyHtml(); $('#bonus').innerHTML = bonusHtml(); save();
      if (at && panel.querySelector(at)) panel.querySelector(at).focus({ preventScroll: true });
    }
    if (r.phase === 'battle') {
      const b = r.battle;
      for (const s of [0, 1]) { const l = b.units.filter(u => u.side === s), hp = l.reduce((a, u) => a + u.hp, 0), mx = l.reduce((a, u) => a + u.max, 0); $('#b' + s).style.transform = `scaleX(${hp / mx})`; $('#n' + s).textContent = `${l.filter(u => u.hp > 0).length} de pé`; document.querySelectorAll('.rank').forEach(e => { const n = l.filter(u => u.hp > 0 && u.role === e.dataset.r).length, x = e.querySelector(s ? '.t' : '.m'); if (x.textContent !== '' + n) { x.textContent = n; x.classList.toggle('zero', !n); } }); }
      if (b.t > RL.FURY_AT) $('#fury').textContent = 'Fúria! O dano de todos cresce até alguém cair.';
    }
  }
  function setTab(t) {
    document.body.dataset.tab = t;
    const wide = matchMedia('(min-width: 760px)').matches;
    document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.i === t || (wide && t === 'play' && b.dataset.i === 'army')));
  }

  // ---------- tela inicial ----------
  // Uma luta de mentira ao fundo; nao toca na partida nem no progresso.
  function newDemo() {
    const meta = RL.newMeta(); meta.factions = Object.keys(D.FACTIONS).filter(f => D.FACTIONS[f].lock);
    const run = RL.newRun(meta, seed()), ids = Object.keys(D.UNITS);
    run.wave = 11; run.army = Array.from({ length: 9 }, () => ({ id: ids[Math.floor(Math.random() * ids.length)], star: 2 }));
    RL.makeMap(run); demo = { meta, run }; RL.choose(demo, 0, true); run.battle.demo = true;
  }
  function menuHtml() {
    const m = game.meta, r = game.run, on = game.started !== false && r.phase !== 'over', p = (r.wave - 1) % 5;
    const ids = on ? [...r.army].sort((a, b) => b.star - a.star).filter((u, i, l) => l.findIndex(x => x.id === u.id) === i) : ['medieval_melee', 'arcano_special', 'fera_tank', 'pirata_ranged', 'ninja_melee'].map(id => ({ id }));
    const faces = `<span class="faces">${ids.slice(0, 5).map(u => face(u.id, u.star > 1 ? u.star : 0)).join('')}${ids.length > 5 ? `<b>+${ids.length - 5}</b>` : ''}</span>`;
    const news = Object.keys(D.FACTIONS).some(f => D.FACTIONS[f].lock && !m.factions.includes(f) && m.glory >= D.FACTIONS[f].lock) || Object.keys(D.UPGRADES).some(id => RL.level(m, id) < D.UPGRADES[id].max && m.glory >= RL.upgradeCost(m, id));
    const loud = snd.on('fx') || (snd.on('music') && snd.hasMusic());
    return `<section class="legion">${on ? `<div class="now"><b>Sua partida</b><span>Batalha ${r.wave}${p === 4 ? ': chefe' : ''}</span></div>
      <h3>Seu exército <i>${r.army.length} ${r.army.length === 1 ? 'tropa' : 'tropas'}</i></h3>${faces}
      <div class="who">${medal('origin', RL.ORI[r.origin])}<span><small>Como seu exército começou</small><b>${RL.ORI[r.origin].name}</b><small class="why">${RL.ORI[r.origin].text}</small></span></div>${btn('continue', 'Continuar', 'main')}` : `<p>Nenhum exército começa igual.</p>${faces}${btn('newgame', 'Jogar', 'main')}`}</section>
      ${on || !installed() ? `<div class="pair">${on ? btn('newgame', 'Nova partida', 'again') : ''}${installed() ? '' : btn('install', '<img src="assets/icon-192.png" alt="">Instalar o jogo', 'again inst')}</div>` : ''}
      <nav class="dock">${btn('glory', `<b>${ic('glory')}${fmt(m.glory)}</b><span>Glória</span>${news ? `${SETA}<span class="sr">, dá para comprar</span>` : ''}`, 'gl')}${btn('album', `${pic('album')}<span>Álbum</span>`)}${btn('help', `${pic('ajuda')}<span>Ajuda</span>`)}${btn('sound', `${ic(loud ? 'sound' : 'mute')}<span>Som</span>`)}</nav>${m.runs ? `<p class="record">Seu recorde: batalha ${m.best}</p>` : ''}`;
  }
  // Encaixa a luta de fundo no espaco livre: entre a logo e o menu no celular, ao lado do menu em telas largas.
  function placeDemo() {
    if (title.hidden) return;
    const H = title.clientHeight, W = title.clientWidth, logo = $('.cover h1').getBoundingClientRect(), menu = $('#menu').getBoundingClientRect(), wide = menu.left > 20 && menu.right < W * 0.6;
    Object.assign(demoView.box, wide ? { left: menu.right / W, hz: 0.42, top: 0.58, bottom: 0.9 } : { left: 0, hz: logo.bottom / H - 0.02, top: Math.min((logo.bottom + 84) / H, (menu.top - 40) / H), bottom: (menu.top - 14) / H });
  }
  new ResizeObserver(placeDemo).observe(title); $('.cover img').addEventListener('load', placeDemo);
  function showTitle(on) {
    title.hidden = !on; $('.hud').inert = $('main').inert = on; document.body.classList.toggle('titled', on);
    if (on) { $('#menu').innerHTML = menuHtml(); placeDemo(); if (!demo) newDemo(); } else { demo = null; scrollTo({ top: 0 }); }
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
    const nA = can(facs.map(f => !m.factions.includes(f) && m.glory >= D.FACTIONS[f].lock)), nU = can(ups.map(id => RL.level(m, id) < D.UPGRADES[id].max && m.glory >= RL.upgradeCost(m, id)));
    const tabs = [['army', 'Exércitos', nA], ['up', 'Melhorias', nU]].map(([k, n, c]) => `<button data-act="gtab" data-i="${k}" aria-pressed="${gloryTab === k}">${n}${c ? `<i>${c}</i>` : ''}</button>`).join('');
    const cards = gloryTab === 'army' ? facs.map(f => { const F = D.FACTIONS[f], has = m.factions.includes(f);
      return btn('unlock', `<span class="gsquad">${['ranged', 'tank', 'melee'].map(k => `<img src="${icon(f + '_' + k)}" alt="">`).join('')}</span><b class="gn">${ic('f_' + f)}${F.name}</b>${fx(F.trait)}${has ? '<span class="gbuy ok">Liberado</span>' : cost(F.lock)}`, `gcard f-${f}${has ? ' has' : ''}`, has || m.glory < F.lock, f); }).join('')
      : ups.map(id => { const U = D.UPGRADES[id], l = RL.level(m, id), mx = l >= U.max;
        return btn('upgrade', `${pic(GLORY_ART[id])}${!mx && m.glory >= RL.upgradeCost(m, id) ? SETA : ''}<b class="gn">${U.name}</b><small>${U.text}</small><span class="fuse" role="img" aria-label="Nível ${l} de ${U.max}">${Array.from({ length: U.max }, (_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</span>${mx ? '<span class="gbuy ok">Completo</span>' : cost(RL.upgradeCost(m, id))}`, `gcard g-${id}${mx ? ' has' : ''}`, mx || m.glory < RL.upgradeCost(m, id), id); }).join('');
    open('Glória', `<div class="glory"><div class="gtop">${pic('trofeu')}<span><small>Sua glória</small><b>${ic('glory')}${fmt(m.glory)}</b></span></div><nav class="gtabs">${tabs}</nav><p>${gloryTab === 'army' ? 'Exércitos novos que passam a aparecer nas partidas. O bônus sobe a cada nível de sinergia.' : 'Ficam com você para sempre e valem a partir da próxima partida.'}</p><div class="gcards">${cards}</div></div>`);
  }

  // ---------- instalar ----------
  let installer = null; // pedido de instalacao que o navegador entrega (Chrome, Edge)
  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const redoMenu = () => { if (!title.hidden) { $('#menu').innerHTML = menuHtml(); placeDemo(); } };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; });
  addEventListener('appinstalled', () => { installer = null; dlg.close(); redoMenu(); });
  matchMedia('(display-mode: standalone)').addEventListener('change', redoMenu);
  function install() {
    if (installer) { const e = installer; installer = null; e.prompt(); return; }
    const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    const steps = ios ? ['Abra esta página no <b>Safari</b>.', 'Toque no botão <b>Compartilhar</b> (quadrado com seta para cima).', 'Escolha <b>Adicionar à Tela de Início</b>.']
      : /Android/.test(ua) ? ['Abra esta página no <b>Chrome</b>.', 'Toque nos <b>três pontinhos</b>, no canto de cima.', 'Escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.']
      : ['Abra esta página no <b>Chrome</b> ou no <b>Edge</b>.', 'Clique no ícone de <b>instalar</b>, no fim da barra de endereço.', 'Confirme em <b>Instalar</b>.'];
    open('Instalar o jogo', `<div class="inst"><img src="assets/icon-192.png" alt=""><p>O jogo fica na tela inicial e abre em tela cheia, como um aplicativo.</p></div><ol class="steps3">${steps.map(t => `<li><span>${t}</span></li>`).join('')}</ol>${ios ? '<p class="note">No iPhone, o jogo instalado começa do zero: o progresso do Safari não passa para ele.</p>' : ''}`);
  }
  function albumWin() {
    const s = game.meta.seen, count = (p, a) => `${a.filter(x => s[p + x.id]).length} de ${a.length}`;
    const sec = (t, p, type, arr) => `<h3>${t} <i>${count(p, arr)}</i></h3><ul class="album">${arr.map(x => s[p + x.id] ? `<li>${medal(type, x)}<b>${x.name}</b>${fx(x.mods) || `<small>${x.text || ''}</small>`}</li>` : `<li class="hid"><span class="medal ${type} r${x.r}"><span>${ic('unknown')}</span></span><b>Não encontrada</b><small>${D.RARITIES[x.r].name}</small></li>`).join('')}</ul>`;
    const units = Object.values(D.UNITS);
    open('Álbum', `<p>Tudo que já passou pela sua mão em partidas encerradas.</p>${sec('Origens', 'o:', 'origin', D.ORIGINS)}${sec('Bênçãos', 'b:', 'blessing', D.BLESSINGS)}${sec('Relíquias', 'r:', 'relic', D.RELICS)}<h3>Tropas <i>${count('u:', units)}</i></h3><ul class="album">${units.map(x => s['u:' + x.id] ? `<li>${face(x.id)}<b>${x.name}</b><span class="meta">${ic('f_' + x.faction)}${facOf(x.id)}</span>${role(x.id)}</li>` : `<li class="hid"><span class="medal relic r0"><span>${ic('unknown')}</span></span><b>Não encontrada</b><small>${D.FACTIONS[x.faction].name}</small></li>`).join('')}</ul>`);
  }
  function helpWin() {
    open('Como jogar', `<ul class="help"><li><b>A luta é automática.</b> O inimigo é sorteado e só aparece na hora da luta; você prepara o exército e escolhe a recompensa.</li><li><b>Formação:</b> defensores na frente, guerreiros logo atrás, especialistas e atiradores no fundo. Quem luta de perto só chega ao fundo quando a frente cai.</li><li><b>Estrelas sobre a tropa:</b> são o nível dela. Sem estrela é nível 1.</li><li><b>Atirador</b> mira no inimigo mais forte ao alcance. <b>Especialista</b> lança magia no maior grupo e atravessa armadura.</li><li><b>Quer ver e escolher o inimigo antes?</b> Procure a bênção Batedores da Legião.</li><li><b>Círculo azul no chão</b> marca um clone: uma cópia extra que luta só naquela batalha.</li><li><b>Três tropas iguais se fundem</b> em uma mais forte, com uma estrela a mais.</li><li><b>As vagas são poucas.</b> Bênçãos, relíquias e a Glória dão mais.</li><li><b>Banco de reserva:</b> com o exército cheio, a tropa nova espera em uma das três vagas do banco. Ela não luta nem conta na sinergia, mas conta para juntar três iguais. Toque no banco para trocar quem luta.</li><li><b>Sinergias</b> contam quantas tropas da mesma facção lutam juntas: Bronze com 2, Prata com 4, Ouro com 6 e Prisma com 8. Com Ouro e Prisma, essas tropas também ganham muito dano e vida. Fundir três tropas em uma diminui a conta.</li><li><b>Efeitos fortes têm teto,</b> como esquiva, defesa e chance de reviver. Só uma bênção ou relíquia lendária que dê o mesmo efeito tira o teto.</li><li><b>Cada inimigo paga diferente:</b> reinos dão tropas, monstros dão relíquias, bandidos dão ouro, mercenários dão elite e cultistas dão bênçãos raras.</li><li><b>A cada 5 batalhas</b> vem um chefe, com prêmio raro ou melhor.</li><li><b>Se a legião cair,</b> a partida acaba e vira glória, usada para liberar exércitos e melhorias.</li><li><b>As formas ajudam:</b> escudo é origem, círculo é bênção, losango é relíquia. A cor mostra a raridade.</li><li><b>Fora do jogo</b> a legião segue lutando por até 8 horas e escolhe pelo seu estilo. Partidas inteiras sem você rendem só 15% da glória. Pausado, nada acontece.</li></ul><h3>Dados</h3><div class="row">${btn('wipe', 'Apagar todo o progresso')}</div>`);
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
  dlg.addEventListener('change', e => { if (e.target.dataset.vol === 'fx') snd.play('aco'); if (!title.hidden) $('#menu').innerHTML = menuHtml(); });
  dlg.addEventListener('close', () => { if (!title.hidden && !away) $('#menu').innerHTML = menuHtml(); if (game.run.phase === 'over') draw(true); });
  let onYes = null;
  // ---------- banco e troca ----------
  let swap = null; // { act, i, u: tropa que chega, n, outs }: exercito e banco cheios, alguem vai embora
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
  const tile = (g, act, arg, o) => `<button class="tile f-${facKey(g.id)} ${o.best ? 'best' : ''} ${o.sel ? 'sel' : ''}" data-act="${act}" data-i="${arg}" ${o.off ? 'disabled' : ''}>${o.best ? '<em class="top">Melhor</em>' : ''}<span class="fig"><img src="${icon(g.id)}" alt="">${g.n > 1 ? `<i class="qt">${g.n}×</i>` : ''}<i class="seal f-${facKey(g.id)}">${ic('f_' + facKey(g.id))}</i></span>${g.star > 1 ? stars(g.star) : ''}<b>${D.UNITS[g.id].name}</b>${pairs(g)}${o.dp == null ? '' : `<span class="dp ${o.dp < 0 ? 'neg' : o.dp ? 'pos' : ''}">${o.dp > 0 ? '+' : ''}${o.dp ? fmt(o.dp) + ' força' : 'não muda'}</span>`}${o.chg || ''}</button>`;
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
    const seats = Array.from({ length: RL.BENCH }, (_, i) => { const x = b[i], up = x && can ? bestField(x) : 0;
      return `<button class="seat ${x ? 'has' : ''} ${u && hand.bench === i ? 'sel' : ''} ${man && (!x || full) ? 'aim' : ''}" data-act="seat" data-i="${i}" ${can && (x || man) ? '' : 'disabled'}>${x ? `${up > 0 && !hand ? `<em class="gup">+${fmt(up)}</em>` : ''}<img src="${icon(x.id)}" alt="">` : `<span class="void">${man ? 'Guardar aqui' : 'Vaga'}</span>`}</button>`; }).join('');
    const names = Array.from({ length: RL.BENCH }, (_, i) => b[i] ? `<span>${b[i].star > 1 ? stars(b[i].star) : ''}<b>${D.UNITS[b[i].id].name}</b>${pairs(b[i])}</span>` : '<span></span>').join('');
    const say = !can ? 'Durante a batalha não dá para trocar.' : u ? (full ? `<b>${D.UNITS[u.id].name}</b> entra no lugar de quem?` : `<b>${D.UNITS[u.id].name}</b> pode entrar: há vaga na luta.`) : man ? (b.length < RL.BENCH && run.army.length > 1 ? 'Toque na vaga do banco para guardar, ou em quem troca com ela.' : 'Toque em quem está no banco para trocar.') : b.length ? 'Toque em uma tropa para trocar de lugar.' : 'Com o exército cheio, a próxima tropa espera aqui.';
    open('Banco de reserva', `<div class="plank"><div class="seats">${seats}</div><img class="wood" src="assets/ui/tabua.webp" alt=""></div><div class="names">${names}</div><div class="say" role="status"><p>${say}</p>${u ? `<span>${full ? '' : btn('enter', `${pic('subir')}Lutar`, 'main')}${btn('dismiss', `${pic('dispensar')}Vender +6`, '', false, hand.bench)}</span>` : ''}</div>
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
    choose: i => { if (game.run.phase === 'origin') i = fromOf(); const o = game.run.phase === 'reward' && game.run.options[+i]; if (!o || o.type !== 'unit' || !swapWin('choose', +i, o, o.n)) RL.choose(game, +i); },
    buy: i => { if (!swapWin('buy', +i, game.run.shop[+i], 1)) RL.buy(game, +i); }, out: k => swapPick(k), bench: () => benchWin(),
    seat: i => seat(+i), lift: k => { hand = { army: k }; benchWin(true); }, man: k => manPick(k), enter: () => { if (hand && hand.bench != null) RL.field(game.run, hand.bench); benchWin(); },
    dismiss: i => { const u = RL.benchOf(game.run)[+i], go = () => { RL.dismiss(game.run, +i); draw(true); benchWin(); }; if (!u) return; if (u.star > 1) ask(`Vender ${D.UNITS[u.id].name}?`, 'A tropa vai embora e você recebe 6 de ouro.', 'Vender', go); else go(); },
    train: () => RL.train(game.run), reroll: () => RL.reroll(game.run),
    menu: () => { save(); showTitle(true); },
    continue: () => showTitle(false),
    newgame: () => {
      const r = game.run, go = () => { if (game.started !== false) RL.restart(game, seed()); game.started = true; game.paused = false; setTab('play'); save(); showTitle(false); };
      if (game.started !== false && r.phase !== 'over' && r.wave > 1) ask('Começar outra partida?', `A partida atual termina na batalha ${r.wave} e você recebe ${RL.gloryOf(r)} de glória.`, 'Começar outra', go); else go();
    },
    restart: () => RL.restart(game, seed()), tab: t => { setTab(t); if (t !== 'play') scrollTo({ top: $('.stage').offsetHeight }); }, stat: statWin, glory: () => gloryWin(), gtab: k => gloryWin(k), install, sound: soundWin, vol: v => { const [k, d] = v.split(':'); volStep(k, +d); }, mute: k => { snd.mute(k); drawMutes(); if (dlg.open) { drawVol(); return; } const b = $(`#mutes [data-i=${k}]`); if (b) b.focus({ preventScroll: true }); }, album: albumWin, help: helpWin, close: () => dlg.close(),
    unlock: f => { RL.unlockFaction(game.meta, f); gloryWin(); save(); }, upgrade: id => { RL.buyUpgrade(game.meta, id); gloryWin(); save(); },
    auto: () => { game.auto = !game.auto; game.run.wait = 0; }, pause: () => { game.paused = !game.paused; save(); },
    speed: () => { game.speed = game.speed % 3 + 1; save(); },
    wipe: () => ask('Apagar tudo?', 'Você perde a partida, a glória e o álbum. Não dá para desfazer.', 'Apagar tudo', () => { game = fresh(); showTitle(true); }),
    yes: () => { dlg.close(); const f = onYes; onYes = null; if (f) f(); },
  };
  const mutesHtml = () => [['music', 'Música', 'alaude', 'alaudeoff'], ['fx', 'Efeitos sonoros', 'trompa', 'trompaoff']].map(([k, n, a, b]) => `<button data-act="mute" data-i="${k}" class="${snd.on(k) ? '' : 'off'}" aria-pressed="${snd.on(k)}" aria-label="${n}" title="${n}: ${snd.on(k) ? 'ligado' : 'mudo'}">${pic(snd.on(k) ? a : b)}</button>`).join('') + `<button data-act="sound" aria-label="Ajustar o volume" title="Ajustar o volume">${ic('sound')}</button>`;
  const drawMutes = () => { $('#mutes').innerHTML = mutesHtml(); };
  const starsOf = r => RL.everyone(r).reduce((a, u) => Math.max(a, u.star), 0) * 100 + RL.everyone(r).filter(u => u.star > 1).length;
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled || away) return;
    const before = game.run.phase, was = game.run, gold = was.gold, trained = was.train, top = starsOf(was), offer = b.dataset.act === 'choose' && before === 'reward' ? was.options[+b.dataset.i] : null;
    acts[b.dataset.act](b.dataset.i);
    if (game.run === was) {
      if (starsOf(was) > top) snd.play('fundir');
      else if (offer && was.phase !== 'reward') snd.play(offer.r >= 3 ? 'premioRaro' : 'premio');
      else if (was.train > trained) snd.play('treino');
      else if (b.dataset.act === 'reroll') snd.play('dado');
      else if (was.gold < gold) snd.play('moeda');
      else if (was.phase === 'battle' && before !== 'battle') snd.play(was.battle.opt.boss ? 'chefe' : 'marcha');
      else snd.play('toque');
    } else snd.play('dado');
    if (b.dataset.act !== 'tab' && b.dataset.act !== 'stat') draw(true);
    if (!title.hidden) $('#menu').innerHTML = menuHtml();
    if (before !== game.run.phase && matchMedia('(max-width: 759px)').matches) scrollTo({ top: 0 });
  });
  addEventListener('keydown', e => {
    if (e.target.closest('button') && e.key === ' ' || dlg.open || away || !title.hidden) return;
    if (/^[1-3]$/.test(e.key) && ['map', 'reward', 'origin'].includes(game.run.phase) && !game.paused) { acts.choose(+e.key - 1); draw(true); }
    if (e.key === ' ') { e.preventDefault(); acts.pause(); draw(); }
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
    if (!title.hidden) {
      if (!dlg.open && !calm.matches) for (demoAcc += dt; demoAcc >= RL.DT; demoAcc -= RL.DT) { RL.tick(demo, false, ev); if (demo.run.phase !== 'battle') newDemo(); }
      demoView.events(ev); demoView.frame(demo.run, dt, dlg.open); return;
    }
    if (!game.paused && !dlg.open) {
      acc += dt * (game.run.phase === 'battle' ? game.speed : 1);
      while (acc >= RL.DT) { acc -= RL.DT; RL.tick(game, game.auto, ev); }
      if ((saveT += dt) > 4) { saveT = 0; save(); }
    }
    snd.events(ev, game.run); view.events(ev); view.frame(game.run, dt * (game.run.phase === 'battle' ? game.speed : 1), game.paused || dlg.open); draw();
  }
  matchMedia('(min-width: 760px)').addEventListener('change', () => setTab(document.body.dataset.tab));
  let hiddenByUs = false;
  document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); hiddenByUs = true; } else if (hiddenByUs) { hiddenByUs = false; if (!away) comeBack(); } });
  addEventListener('pagehide', save);
  $('#icgold').innerHTML = ic('gold'); $('#icglory').innerHTML = ic('glory'); setTab('play'); drawMutes();
  comeBack(); if (!away) draw(true); showTitle(true);
  requestAnimationFrame(loop);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
