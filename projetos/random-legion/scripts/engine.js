// Regras do jogo, sem tela. Todo o estado e JSON puro: da para salvar, carregar e simular.
(function (root) {
  const D = root.RLData || require('./data.js');
  const { RARITIES, ROLES, FACTIONS, UNITS, BLESSINGS, RELICS, ORIGINS, ENEMIES, UPGRADES, ROLE_IDS } = D;
  const DT = 0.1, FIELD_W = 400, FIELD_H = 100, BASE_CAP = 9, BENCH = 3, MAX_STAR = 6, FURY_AT = 40, AUTO_WAIT = 2.5, BLOCK = 0.3;
  // Sinergia: conta quantas tropas da faccao lutam juntas. LACO e o bonus de dano e vida que so elas recebem.
  const TIERS = [2, 4, 6, 8], BOND = [0, 0, 0.1, 0.6, 1.3], STAR = 2.3;
  // Teto dos efeitos que ficariam apelativos. So uma bencao ou reliquia lendaria (ou melhor) que de o mesmo efeito tira o teto.
  const LIMIT = { armor: 0.45, dodge: 0.35, revive: 0.5, leech: 0.25, regen: 0.04, crit: 0.6, critd: 1, splash: 0.5, shield: 0.5, slow: 0.25, weak: 0.25, execute: 0.18, recruit: 0.2, thorns: 0.6 };
  const GROWTH = 1.205;
  const byId = list => Object.fromEntries(list.map(x => [x.id, x]));
  const BLESS = byId(BLESSINGS), REL = byId(RELICS), ORI = byId(ORIGINS);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------- sorteio ----------
  function rnd(run) {
    run.rng = (run.rng + 0x6D2B79F5) | 0;
    let t = Math.imul(run.rng ^ (run.rng >>> 15), 1 | run.rng);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const pick = (run, list) => list[Math.floor(rnd(run) * list.length)];
  function weighted(run, list, weight) {
    const ws = list.map(weight), total = ws.reduce((a, b) => a + b, 0);
    let x = rnd(run) * total;
    for (let i = 0; i < list.length; i++) if ((x -= ws[i]) < 0) return list[i];
    return list[list.length - 1];
  }
  function rollRarity(run, luck, min) {
    const l = Math.max(-0.7, luck);
    const idx = RARITIES.map((_, i) => i).filter(i => i >= (min || 0));
    return weighted(run, idx, i => RARITIES[i].w * Math.max(0.05, 1 + l * i * 0.6));
  }
  // Sorteia da raridade pedida ou, se nao houver nada, da mais proxima abaixo.
  function pickByRarity(run, list, luck, min) {
    if (!list.length) return null;
    const r = rollRarity(run, luck, min);
    for (let i = r; i >= 0; i--) { const c = list.filter(x => x.r === i); if (c.length) return pick(run, c); }
    return pick(run, list);
  }

  // ---------- progresso permanente ----------
  function newMeta() {
    return { v: 1, glory: 0, factions: [], upgrades: {}, seen: {}, runs: 0, best: 0, style: {}, risk: 1 };
  }
  const level = (meta, id) => meta.upgrades[id] || 0;
  const upgradeCost = (meta, id) => Math.round(UPGRADES[id].cost * Math.pow(1.6, level(meta, id)));
  function buyUpgrade(meta, id) {
    const c = upgradeCost(meta, id);
    if (level(meta, id) >= UPGRADES[id].max || meta.glory < c) return false;
    meta.glory -= c; meta.upgrades[id] = level(meta, id) + 1; return true;
  }
  function unlockFaction(meta, f) {
    const c = FACTIONS[f] && FACTIONS[f].lock;
    if (!c || meta.factions.includes(f) || meta.glory < c) return false;
    meta.glory -= c; meta.factions.push(f); return true;
  }
  const openFactions = meta => Object.keys(FACTIONS).filter(f => !FACTIONS[f].hidden && (!FACTIONS[f].lock || meta.factions.includes(f)));

  // ---------- exercito e bonus ----------
  function factionStrength(run) {
    const c = {};
    for (const u of run.army) { const f = UNITS[u.id].faction; c[f] = (c[f] || 0) + 1; }
    return c;
  }
  const tierOf = n => TIERS.filter(t => n >= t).length;
  // Cada bonus com a sua procedencia. mods() e sempre a soma desta lista.
  function sources(run) {
    const out = [], fs = factionStrength(run);
    const add = (type, id, src, k) => { const m = {}; for (const x in src) if (src[x] * k) m[x] = src[x] * k; if (Object.keys(m).length) out.push({ type, id, mods: m }); };
    add('origin', run.origin, ORI[run.origin].mods, 1);
    for (const f in fs) add('synergy', f, FACTIONS[f].trait, tierOf(fs[f]));
    for (const b of run.blessings) add('blessing', b.id, BLESS[b.id].mods, b.q);
    for (const r of run.relics) add('relic', r.id, REL[r.id].mods, r.q);
    add('train', 'train', { dmg: 0.06, hp: 0.06 }, run.train);
    add('upgrade', 'upgrade', run.metaMods, 1);
    const sum = k => out.reduce((a, x) => a + (x.mods[k] || 0), 0);
    const chaos = sum('chaos') * Object.keys(fs).length, greed = sum('greed') * Math.min(5, run.gold / 100);
    const solo = sum('solo') * Math.max(0, BASE_CAP + Math.round(sum('cap')) - run.army.length);
    add('derived', 'chaos', { dmg: chaos }, 1); add('derived', 'greed', { dmg: greed }, 1); add('derived', 'solo', { dmg: solo }, 1);
    return out;
  }
  function unlocked(run) {
    const k = {};
    for (const [list, T] of [[run.blessings, BLESS], [run.relics, REL]]) for (const x of list) if (T[x.id].r >= 4) for (const m in T[x.id].mods) k[m] = 1;
    return k;
  }
  const strength = (u, fs) => Math.pow(STAR, u.star - 1) * (1 + BOND[tierOf(fs[UNITS[u.id].faction] || 0)]);
  function mods(run) {
    const m = {};
    for (const x of sources(run)) for (const k in x.mods) m[k] = (m[k] || 0) + x.mods[k];
    const open = unlocked(run); for (const k in LIMIT) if (m[k] > LIMIT[k] && !open[k]) m[k] = LIMIT[k];
    m.clones = Math.round(m.clones || 0); m.cap = Math.round(m.cap || 0); m.scout = Math.round(m.scout || 0);
    return m;
  }
  const capOf = run => BASE_CAP + (mods(run).cap || 0);
  // Banco de reserva: quem esta nele nao luta nem conta na sinergia, mas conta para juntar tres iguais.
  const benchOf = run => run.bench || (run.bench = []);
  const everyone = run => run.army.concat(benchOf(run));
  const roomOf = run => Math.max(capOf(run), run.army.length); // partida antiga com mais tropas que o limite novo nao perde ninguem
  const isFull = run => run.army.length >= capOf(run);
  // Entra na luta se houver vaga; senao vai para o banco. Com os dois cheios sai alguem: quem o jogador
  // escolheu em outs ({ id, star, bench }) ou, sem escolha, a mais fraca.
  function addUnit(run, id, star, outs) {
    const bench = benchOf(run), room = roomOf(run), u = { id, star: star || 1 };
    see(run, 'u:' + id);
    if (!fuses(run, id, u.star) && run.army.length >= room && bench.length >= BENCH) {
      const o = outs && outs.shift(), from = o && (o.bench ? bench : run.army), out = o ? from.find(x => x.id === o.id && x.star === o.star) : weakest(everyone(run).concat(u));
      run.gold += 6; if (out === u) return;
      const list = from || (run.army.includes(out) ? run.army : bench); list.splice(list.indexOf(out), 1);
    }
    (run.army.length < room ? run.army : bench).push(u);
    fuse(run, room);
  }
  function fuse(run, room) {
    const bench = benchOf(run);
    for (let u; (u = everyone(run).find(x => x.star < MAX_STAR && everyone(run).filter(y => y.id === x.id && y.star === x.star).length >= 3));) {
      const three = everyone(run).filter(y => y.id === u.id && y.star === u.star).slice(0, 3), fought = three.some(y => run.army.includes(y));
      for (const y of three) { const l = run.army.includes(y) ? run.army : bench; l.splice(l.indexOf(y), 1); }
      (fought || run.army.length < room ? run.army : bench).push({ id: u.id, star: u.star + 1 });
    }
  }
  // Troca entre a luta e o banco. O jogador so mexe fora da batalha.
  const canMove = run => run.phase === 'map' || run.phase === 'reward';
  function field(run, i, out) {
    const bench = benchOf(run), u = bench[i]; if (!u || !canMove(run)) return false;
    if (!isFull(run)) { bench.splice(i, 1); run.army.push(u); return true; }
    const at = out ? run.army.findIndex(x => x.id === out.id && x.star === out.star) : -1; if (at < 0) return false;
    bench[i] = run.army[at]; run.army[at] = u; return true;
  }
  function store(run, o) {
    const bench = benchOf(run), at = run.army.findIndex(x => x.id === o.id && x.star === o.star);
    if (at < 0 || !canMove(run) || bench.length >= BENCH || run.army.length < 2) return false;
    bench.push(run.army.splice(at, 1)[0]); return true;
  }
  function dismiss(run, i) { if (!benchOf(run)[i] || !canMove(run)) return false; run.bench.splice(i, 1); run.gold += 6; return true; }
  // O automatico ocupa as vagas livres e poe em luta quem tem mais estrelas.
  function arrange(run) {
    const bench = benchOf(run), best = () => bench.reduce((a, u, i) => a < 0 || u.star > bench[a].star ? i : a, -1);
    while (bench.length && !isFull(run)) if (!field(run, best())) return;
    while (bench.length && bench[best()].star > weakest(run.army).star) if (!field(run, best(), weakest(run.army))) return;
  }
  // A mais fraca; no empate, a que nao tem par.
  function weakest(army) {
    const pairs = u => army.filter(x => x.id === u.id && x.star === u.star).length;
    return army.reduce((w, u) => u.star < w.star || (u.star === w.star && pairs(u) < pairs(w)) ? u : w);
  }
  const twins = (run, id, star) => everyone(run).filter(u => u.id === id && u.star === star).length;
  const fuses = (run, id, star) => star < MAX_STAR && twins(run, id, star) >= 2;
  // Quantas tropas precisam ir embora para estas n entrarem.
  function crowd(run, id, star, n) {
    const made = star < MAX_STAR ? Math.floor((twins(run, id, star) + n) / 3) : 0;
    return Math.max(0, everyone(run).length + n - made * 2 - roomOf(run) - BENCH);
  }
  // Quem sai se esta tropa entrar: null (ninguem), uma tropa sua, ou 'nova' (ela propria, fraca demais para entrar).
  function leaves(run, id, star) {
    if (!crowd(run, id, star, 1)) return null;
    const u = { id, star }, w = weakest(everyone(run).concat(u)); return w === u ? 'nova' : w;
  }
  const see = (run, key) => { if (!run.seenNew.includes(key)) run.seenNew.push(key); };
  const quality = run => Math.round((0.8 + rnd(run) * 0.5) * 100) / 100;

  // ---------- partida ----------
  // Comeco adiantado: ate 40% do recorde, sempre logo depois de um chefe (6, 11, 16...).
  const STEP = 5;
  const startsOf = meta => { const l = [1]; for (let w = 1 + STEP; (w - 1) * 2.5 <= meta.best; w += STEP) l.push(w); return l; };
  const skipGold = to => { let g = 0; for (let w = 1; w < to; w++) g += (9 + w * 2.2) * (isBoss(w) ? 2 : 1); return Math.round(g * (SKIP.gold + (to - 1) * SKIP.extra)); };
  const skipPicks = to => Math.min(SKIP.picks, to - 1);
  const SKIP = { gold: 1, extra: 0.05, picks: 14, luck: 0.06 }; // no maximo 14 premios; quanto mais longe, mais ouro e mais raros
  // Troca a origem pela marcha: o ouro das batalhas puladas e alguns premios para montar o exercito antes da primeira luta.
  function march(run, to) {
    run.from = run.wave = to; run.gold += skipGold(to); run.prep = run.prepAll = skipPicks(to); prepare(run);
  }
  const prepare = run => makeRewards(run, pick(run, Object.keys(ENEMIES)), (run.wave - 1) * SKIP.luck, run.wave > 11 || run.prep % 5 === 0 ? 2 : 0);
  function newRun(meta, seed) {
    const run = {
      seed: seed >>> 0, rng: seed | 0, phase: 'origin', wave: 1, gold: 15 + level(meta, 'ouro') * 12, train: 0, army: [], bench: [],
      blessings: [], relics: [], factions: openFactions(meta), pack: level(meta, 'proibidas'), metaMods: {}, freeRolls: 1 + level(meta, 'rerolar'),
      rolls: 0, time: 0, wait: 0, kills: 0, bosses: 0, seenNew: [], options: [], shop: [], battle: null, last: null, log: [], uid: 1,
    };
    for (const id in UPGRADES) if (UPGRADES[id].mods) for (const k in UPGRADES[id].mods) run.metaMods[k] = (run.metaMods[k] || 0) + UPGRADES[id].mods[k] * level(meta, id);
    const o = pickByRarity(run, ORIGINS, 0.6 + (run.metaMods.luck || 0));
    run.origin = o.id; see(run, 'o:' + o.id);
    run.gold += o.gold || 0;
    for (const spec of o.units) {
      const [f0, n] = spec.split(':');
      const f = f0 === '*' ? pick(run, run.factions) : f0;
      for (let i = 0; i < +n; i++) addUnit(run, f + '_' + (o.role || (+n >= 3 && i < 3 ? ['tank', 'melee', 'ranged'][i] : pick(run, ROLE_IDS))), o.star);
    }
    for (let i = 0; i < (o.relics || 0); i++) gainRelic(run, pickByRarity(run, RELICS.filter(r => r.src !== 'chefe'), 0.5));
    return run;
  }
  function gainRelic(run, r, q) { if (r) { run.relics.push({ id: r.id, q: q || quality(run) }); see(run, 'r:' + r.id); } }

  function makeShop(run) {
    const mine = Object.keys(factionStrength(run)).filter(f => run.factions.includes(f));
    run.shop = [0, 1, 2].map(() => {
      const f = mine.length && rnd(run) < 0.5 ? pick(run, mine) : pick(run, run.factions);
      const role = pick(run, ROLE_IDS);
      const star = rnd(run) < Math.min(0.75, run.wave * 0.025) ? (rnd(run) < Math.min(0.4, run.wave * 0.008) ? 3 : 2) : 1;
      return { id: f + '_' + role, star, price: Math.round(ROLES[role].price * 1.7 * Math.pow(2.6, star - 1)), sold: false };
    });
  }
  const isBoss = wave => wave % 5 === 0;
  function makeMap(run) {
    run.phase = 'map'; run.wait = 0;
    const kinds = Object.keys(ENEMIES);
    run.options = [];
    // O inimigo vem sorteado. So o bonus scout (bencao, reliquia ou origem) da opcoes para escolher.
    const n = clamp(1 + mods(run).scout, 1, 3);
    for (let i = 0; i < n; i++) {
      const kind = kinds.splice(Math.floor(rnd(run) * kinds.length), 1)[0];
      const danger = isBoss(run.wave) ? 1 : n === 3 ? i : weighted(run, run.wave < 3 ? [0, 1] : [0, 1, 2], d => DANGER[d].w);
      run.options.push({ kind, danger, boss: isBoss(run.wave), place: isBoss(run.wave) ? ENEMIES[kind].boss : pick(run, ENEMIES[kind].places) });
    }
    makeShop(run);
  }

  const DANGER = [{ name: 'Tranquilo', w: 35, pow: 0.82, gold: 0.75, luck: -0.1 }, { name: 'Equilibrado', w: 45, pow: 1, gold: 1, luck: 0.25 }, { name: 'Perigoso', w: 20, pow: 1.24, gold: 1.45, luck: 0.9 }];
  function makeFoes(run, opt) {
    const E = ENEMIES[opt.kind], w = run.wave, weak = clamp(mods(run).weak || 0, 0, 0.6);
    // O inimigo cresce em numero e em forca; as primeiras dez batalhas sao mais leves.
    const pow = Math.min(0.68, 0.46 + w * 0.016) * Math.pow(GROWTH, w - 1) * DANGER[opt.danger].pow;
    const n = Math.max(1, Math.round(Math.min(14, 3 + w * 0.6) * E.n * (opt.boss ? 0.6 : 1)));
    const foes = [];
    const push = (role, k, boss) => {
      const R = ROLES[role], hp = Math.round(R.hp * E.hp * pow * k * (1 - weak));
      foes.push({ kind: opt.kind, role, boss: !!boss, name: boss ? E.boss : E.units[ROLE_IDS.indexOf(role)], hp, max: hp, dmg: R.dmg * E.dmg * pow * (boss ? 2.1 : 1), size: boss ? 2.3 : E.hp > 1.5 ? 1.4 : 1 });
    };
    if (opt.boss) push('melee', 7 / E.hp, true);
    for (let i = 0; i < n; i++) push(i % 4 === 0 ? 'tank' : i % 4 === 1 ? 'ranged' : i % 4 === 2 ? 'melee' : pick(run, ROLE_IDS), 1);
    return foes;
  }
  // Formacao: defensores na frente, guerreiros logo atras, um vao, e no fundo especialistas e atiradores. Colunas de ate cinco.
  const isFront = u => u.boss || u.role === 'tank' || u.role === 'melee';
  function lineup(units, front, gap, depth) {
    const lines = []; let back = 0;
    for (const role of ['tank', 'melee', 'special', 'ranged']) {
      const g = units.filter(u => u.role === role), n = Math.ceil(g.length / 5);
      if (role === 'special') back = lines.length;
      for (let i = 0; i < n; i++) lines.push(g.filter((u, j) => j % n === i));
    }
    const hole = back && back < lines.length ? 0.7 : 0, k = Math.min(gap, depth / Math.max(1, lines.length - 1 + hole));
    lines.forEach((g, c) => g.forEach((u, j) => { u.x = front - (c + (c >= back ? hole : 0) + (g.length > 3 ? (j % 2 ? 0.24 : -0.24) : 0)) * k; u.y = (j + 0.5) / g.length * FIELD_H * 0.92 + (c % 2 ? 8 : 0); }));
  }
  function startBattle(run, opt) {
    const m = mods(run), units = [], fs = factionStrength(run);
    const spawn = (u, clone) => {
      const U = UNITS[u.id], R = ROLES[U.role], k = strength(u, fs);
      const own = (m['f_' + U.faction] || 0) + (m['r_' + U.role] || 0);
      const hp = Math.round(R.hp * k * Math.max(0.2, 1 + (m.hp || 0) + own));
      units.push({ uid: run.uid++, side: 0, id: u.id, name: U.name, role: U.role, star: u.star, clone: !!clone, hp, max: hp, shield: Math.round(hp * (m.shield || 0)),
        dmg: R.dmg * k * Math.max(0.2, 1 + (m.dmg || 0) + own), size: 1 + (u.star - 1) * 0.13 });
    };
    run.army.forEach(u => spawn(u));
    for (let i = 0; i < m.clones && run.army.length; i++) spawn(pick(run, run.army), true);
    for (const f of makeFoes(run, opt)) units.push(Object.assign({ uid: run.uid++, side: 1, shield: 0 }, f));
    for (const side of [0, 1]) {
      const l = units.filter(u => u.side === side && !u.boss), at = v => side ? FIELD_W - v : v;
      lineup(l, FIELD_W / 2 - 58, 28, 124); l.forEach(u => { u.x = at(u.x); });
      const place = (u, back, y) => { u.x = at(FIELD_W / 2 - 40 - back); u.y = y; };
      for (const u of units) if (u.side === side) { if (u.boss) place(u, 18, FIELD_H / 2); u.cool = 0.3 + rnd(run) * 0.8; u.tgt = 0; u.used = false; }
    }
    run.battle = { opt, t: 0, units, end: 0, won: false, killed: 0, m, em: ENEMIES[opt.kind].mods };
    run.phase = 'battle'; run.wait = 0;
  }

  function hurt(run, b, a, d, raw, ev, extra) {
    if (d.hp <= 0) return;
    const def = d.side ? b.em : b.m, atk = a.side ? b.em : b.m;
    if (!extra && rnd(run) < clamp(def.dodge || 0, 0, 0.6)) { if (ev) ev.push({ t: 'miss', from: a.uid, x: d.x, y: d.y, uid: d.uid }); return; }
    let v = raw * (0.9 + rnd(run) * 0.2), crit = false, blk = false;
    if (!extra && !d.boss && d.role === 'tank') { blk = rnd(run) < BLOCK; v *= blk ? 0.4 : (1 - BLOCK * 0.4) / (1 - BLOCK); } // escudo: bloqueia as vezes; na media o dano e o mesmo
    if (!extra && rnd(run) < (atk.crit || 0) + 0.03) { crit = true; v *= 1.6 + (atk.critd || 0); }
    if (d.boss) v *= 1 + (atk.boss || 0);
    if (a.role !== 'special') v *= 1 - clamp(def.armor || 0, 0, 0.7); // magia atravessa armadura
    if (b.t > FURY_AT) v *= 1 + (b.t - FURY_AT) * 0.12;
    v = Math.max(1, Math.round(v));
    const s = Math.min(d.shield, v); d.shield -= s; d.hp -= v - s;
    if (!d.boss && d.hp > 0 && d.hp < d.max * clamp(atk.execute || 0, 0, 0.35)) d.hp = 0;
    if (ev) ev.push({ t: 'hit', from: a.uid, uid: d.uid, x: d.x, y: d.y, v, crit, blk, side: d.side });
    if (a.hp > 0 && atk.leech) a.hp = Math.min(a.max, a.hp + v * atk.leech);
    if (!extra && def.thorns && a.hp > 0) hurt(run, b, d, a, v * def.thorns, ev, true);
    if (d.hp <= 0) {
      if (!d.used && !d.boss && rnd(run) < (def.revive || 0)) { d.used = true; d.hp = Math.round(d.max * 0.5); if (ev) ev.push({ t: 'revive', uid: d.uid, x: d.x, y: d.y }); return; }
      d.hp = 0;
      if (d.side) { b.killed++; run.kills++; }
      if (ev) ev.push({ t: 'die', uid: d.uid, x: d.x, y: d.y, side: d.side });
    }
  }
  function stepBattle(run, dt, ev) {
    const b = run.battle; b.t += dt;
    if (b.end) { b.end -= dt; if (b.end <= 0) finishBattle(run); return; }
    const alive = [[], []], load = {}; // load: quantos ja lutam corpo a corpo contra cada um
    for (const u of b.units) if (u.hp > 0) { alive[u.side].push(u); if (ROLES[u.role].range < 60 && u.tgt) load[u.tgt] = (load[u.tgt] || 0) + 1; }
    // Linha de frente de cada lado: quem luta de perto so passa para o fundo quando ela cai.
    const front = alive.map(l => l.filter(isFront)), line = front.map(l => l.reduce((n, u) => n + u.x, 0) / l.length), tanks = front.map(l => l.some(u => u.role === 'tank'));
    for (const u of b.units) {
      if (u.hp <= 0) continue;
      const own = u.side ? b.em : b.m, R = ROLES[u.role], near = R.range < 60, foes = alive[1 - u.side], wall = near && front[1 - u.side].some(f => f.hp > 0);
      if (own.regen && b.t < FURY_AT) u.hp = clamp(u.hp + u.max * own.regen * dt, 1, u.max);
      // Fica no mesmo alvo e, no corpo a corpo, prefere quem ainda nao esta cercado: a luta se divide em duelos.
      let t = null, best = 1e9;
      for (const f of foes) if (f.hp > 0 && (!wall || isFront(f))) {
        const dx = f.x - u.x, dy = f.y - u.y, mine = f.uid === u.tgt, busy = R.range < 60 && !f.boss ? (load[f.uid] || 0) - (mine ? 1 : 0) : 0;
        const d = (dx * dx + dy * dy * 2) * (1 + busy * 0.6) * (mine ? 0.6 : 1); if (d < best) { best = d; t = f; }
      }
      if (!t) { u.tgt = 0; continue; }
      // De longe: o atirador mira no mais forte que alcanca; o especialista, no meio do maior grupo.
      if (!near) {
        let top = 0;
        for (const f of foes) if (f.hp > 0) {
          const dx = f.x - u.x, dy = f.y - u.y, reach = R.range + (f.size - 1) * 12; if (dx * dx + dy * dy * 2 > reach * reach) continue;
          let v = f.max * f.dmg;
          if (R.area) { v = 1; for (const o of foes) if (o !== f && o.hp > 0 && Math.hypot(o.x - f.x, o.y - f.y) < R.area) v++; }
          if (f.uid === u.tgt) v *= 1.25;
          if (v > top) { top = v; t = f; }
        }
      }
      u.tgt = t.uid;
      best = (t.x - u.x) * (t.x - u.x) + (t.y - u.y) * (t.y - u.y) * 2;
      // Afasta quem esta empilhado, dos dois lados, para a briga ficar legivel.
      for (const o of b.units) if (o !== u && o.hp > 0 && Math.abs(o.x - u.x) < 13 && Math.abs(o.y - u.y) < 11) {
        u.y = clamp(u.y + (u.y > o.y || (u.y === o.y && u.uid > o.uid) ? 1 : -1) * 16 * dt, 0, FIELD_H);
        if (o.side === u.side) u.x = clamp(u.x + (u.x > o.x ? 1 : -1) * 6 * dt, 8, FIELD_W - 8);
      }
      const dist = Math.sqrt(best), reach = R.range + (t.size - 1) * 12;
      u.cool -= dt * (u.side ? 1 - clamp(b.m.slow || 0, 0, 0.6) : Math.max(0.3, 1 + (own.aspd || 0)));
      if (dist > reach) {
        // Marcha em formacao: o guerreiro nao passa do defensor, e quem atira nao passa da linha de frente.
        const s = (near && dist > 60 && tanks[u.side] ? Math.min(R.speed, ROLES.tank.speed) : R.speed) * dt / dist, x = u.x + (t.x - u.x) * s, dir = u.side ? -1 : 1;
        if (near || !front[u.side].length || (x - line[u.side]) * dir < -16) u.x = x;
        u.y += (t.y - u.y) * s;
      } else if (u.cool <= 0) {
        u.cool += R.cd; if (u.cool < 0) u.cool = 0;
        if (ev) ev.push({ t: 'atk', uid: u.uid, to: t.uid, role: u.role, x: u.x, y: u.y, tx: t.x, ty: t.y, side: u.side });
        const area = R.area || (rnd(run) < (own.splash || 0) ? 34 : 0), tx = t.x, ty = t.y;
        hurt(run, b, u, t, u.dmg, ev);
        if (area) {
          if (ev) ev.push({ t: 'boom', x: tx, y: ty, r: area });
          for (const f of foes) if (f !== t && f.hp > 0 && Math.hypot(f.x - tx, f.y - ty) < area) hurt(run, b, u, f, u.dmg * 0.5, ev, true);
        }
      }
    }
    const a = b.units.some(u => u.side === 0 && u.hp > 0), e = b.units.some(u => u.side === 1 && u.hp > 0);
    if (!a || !e) { b.won = a; b.end = 1.4; }
  }

  // Ouro a mais nas dez primeiras batalhas: compensa a vitoria nao dar mais tropa.
  const earlyGold = wave => Math.max(0, 25 * (1 - (wave - 1) / 10));
  function finishBattle(run) {
    const b = run.battle, opt = b.opt, E = ENEMIES[opt.kind], m = b.m, dg = DANGER[opt.danger];
    run.last = { won: b.won, place: opt.place, gold: 0, drops: [], recruits: [] };
    run.battle = null;
    if (!b.won) { run.phase = 'over'; run.wait = 0; run.glory = gloryOf(run); return; }
    const gold = Math.round((9 + run.wave * 2.2 + earlyGold(run.wave)) * E.gold * dg.gold * (opt.boss ? 2 : 1) * Math.max(0.1, 1 + (m.gold || 0)));
    run.gold += gold; run.last.gold = gold;
    if (opt.boss) run.bosses++;
    const luck = (m.luck || 0) + dg.luck + (opt.boss ? 1.2 : 0);
    if (opt.boss || rnd(run) < 0.12 + Math.max(0, luck) * 0.08) {
      const src = opt.boss && rnd(run) < 0.5 ? 'chefe' : opt.kind;
      const r = pickByRarity(run, RELICS.filter(x => x.src === src), luck);
      gainRelic(run, r); run.last.drops.push(r.id);
    }
    for (let i = 0; i < b.killed && run.last.recruits.length < 2; i++) if (rnd(run) < clamp(m.recruit || 0, 0, 0.5)) {
      const id = 'renegado_' + pick(run, ROLE_IDS); addUnit(run, id, run.wave > 12 ? 2 : 1); run.last.recruits.push(id);
    }
    makeRewards(run, opt.kind, luck, opt.boss ? 2 : 0);
  }
  function makeRewards(run, kind, luck, min) {
    run.rewardCtx = { kind, luck, min };
    const E = ENEMIES[kind], types = Object.keys(E.pick).filter(t => t !== 'unit' || run.prep), out = []; // vitoria so paga bencao ou reliquia; tropa, so na marcha de quem comeca adiantado
    for (let guard = 0; out.length < 3 && guard < 60; guard++) {
      const type = weighted(run, types, t => E.pick[t]);
      let o;
      if (type === 'unit') {
        const r = rollRarity(run, luck, Math.min(min, 2)), mine = Object.keys(factionStrength(run)).filter(f => run.factions.includes(f));
        const f = mine.length && rnd(run) < 0.45 ? pick(run, mine) : pick(run, run.factions);
        const base = (run.wave >= 22 ? 3 : run.wave >= 9 ? 2 : 1) + (r >= 3 ? 1 : 0) + (kind === 'mercenario' && rnd(run) < 0.3 ? 1 : 0);
        o = { type, r, id: f + '_' + pick(run, ROLE_IDS), star: Math.min(MAX_STAR, base), n: r >= 4 ? 3 : r === 2 ? 2 : 1 };
      } else if (type === 'blessing') {
        const pool = BLESSINGS.filter(x => (!x.pack || run.pack) && (!x.faction || run.factions.includes(x.faction)) && (x.r < 3 && !x.once || !run.blessings.some(y => y.id === x.id)));
        const x = pickByRarity(run, pool, luck + (kind === 'cultista' ? 0.6 : 0), min); o = { type, r: x.r, id: x.id, q: x.once ? 1 : quality(run) };
      } else {
        const x = pickByRarity(run, RELICS.filter(y => y.src === kind), luck, min); o = { type, r: x.r, id: x.id, q: quality(run) };
      }
      if (!out.some(y => y.type === o.type && y.id === o.id)) out.push(o);
    }
    run.options = out; run.phase = 'reward'; run.wait = 0;
  }
  const optionTags = o => o.type === 'unit' ? [UNITS[o.id].faction, UNITS[o.id].role] : (o.type === 'relic' ? REL : BLESS)[o.id].tags.map(t => t.replace(/^[fr]_/, ''));
  function applyReward(run, o, outs) {
    if (o.type === 'unit') for (let i = 0; i < o.n; i++) addUnit(run, o.id, o.star, outs);
    else if (o.type === 'relic') gainRelic(run, REL[o.id], o.q);
    else {
      run.blessings.push({ id: o.id, q: o.q }); see(run, 'b:' + o.id);
      const to = BLESS[o.id].convert;
      if (to) { // metade das outras faccoes atravessa o portal
        const others = run.army.filter(u => UNITS[u.id].faction !== to).sort((a, b) => b.star - a.star);
        const move = others.slice(0, Math.ceil(others.length / 2));
        run.army = run.army.filter(u => !move.includes(u));
        for (const u of move) addUnit(run, to + '_' + UNITS[u.id].role, u.star);
      }
    }
  }
  // So contam as batalhas lutadas: comecar adiantado nao da gloria de graca.
  // Partida comecada e terminada sem o jogador vale 15%, para nao liberar tudo dormindo.
  const gloryOf = run => Math.round((run.wave - (run.from || 1) + run.bosses * 4) * (run.alone ? 0.15 : 1));

  // ---------- acoes do jogador ----------
  // Escolhas manuais ensinam o estilo; as automaticas nunca mudam o que foi aprendido.
  function learn(meta, tags) {
    for (const k in meta.style) meta.style[k] *= 0.97;
    for (const t of tags) meta.style[t] = (meta.style[t] || 0) + 1;
  }
  function onward(run) {
    if (run.prep) { if (--run.prep) prepare(run); else makeMap(run); return true; }
    run.wave++; makeMap(run); return true;
  }
  const pass = game => game.run.phase === 'reward' && onward(game.run); // segue sem levar premio
  function choose(game, i, auto, outs) {
    const { run, meta } = game;
    if (run.phase === 'origin') { const to = startsOf(meta).includes(i) ? i : 1; if (to > 1) march(run, to); else makeMap(run); return true; }
    const o = run.options[i];
    if (!o) return false;
    if (run.phase === 'reward') {
      if (!auto) learn(meta, optionTags(o));
      applyReward(run, o, outs);
      if (auto) run.log.push({ wave: run.wave, o });
      return onward(run);
    }
    if (run.phase === 'map') {
      if (!auto && !o.boss && run.options.length > 1) { // inimigo sorteado nao ensina estilo
         meta.risk = meta.risk * 0.85 + o.danger * 0.15; learn(meta, ['e_' + o.kind]); }
      startBattle(run, o); return true;
    }
    return false;
  }
  function buy(game, i, auto, outs) {
    const { run, meta } = game, s = run.shop[i];
    if (run.phase !== 'map' || !s || s.sold || run.gold < s.price || (!outs && leaves(run, s.id, s.star) === 'nova')) return false;
    if (!auto) learn(meta, [UNITS[s.id].faction, UNITS[s.id].role]);
    run.gold -= s.price; s.sold = true; addUnit(run, s.id, s.star, outs); return true;
  }
  const trainCost = run => Math.round(18 * Math.pow(1.17, run.train));
  function train(run) {
    if (run.phase !== 'map' || run.gold < trainCost(run)) return false;
    run.gold -= trainCost(run); run.train++; return true;
  }
  const rerollCost = run => run.freeRolls > 0 ? 0 : 8 + run.rolls * 4;
  function reroll(run) {
    const c = rerollCost(run);
    if ((run.phase !== 'reward' && run.phase !== 'map') || run.gold < c) return false;
    run.gold -= c; if (run.freeRolls > 0) run.freeRolls--; else run.rolls++;
    if (run.phase === 'map') makeShop(run); else makeRewards(run, run.rewardCtx.kind, run.rewardCtx.luck, run.rewardCtx.min);
    return true;
  }
  // Entrega a gloria e as descobertas uma unica vez.
  function bank(game) {
    const { run, meta } = game;
    if (run.banked) return 0;
    const g = gloryOf(run);
    run.banked = true; meta.glory += g; meta.runs++; meta.best = Math.max(meta.best, run.wave);
    for (const k of run.seenNew) meta.seen[k] = (meta.seen[k] || 0) + 1;
    return g;
  }
  function restart(game, seed) { bank(game); game.run = newRun(game.meta, seed); }

  // ---------- escolha automatica ----------
  function scoreOption(game, o) {
    const { run, meta } = game, fs = factionStrength(run);
    const total = Object.values(meta.style).reduce((a, b) => a + b, 0) || 1;
    let s = 1 + o.r * 0.8 + (o.q || 1) * 0.3;
    for (const t of optionTags(o)) s += 6 * (meta.style[t] || 0) / total + (fs[t] ? 0.5 + Math.min(1.5, fs[t] / 5) : 0);
    if (o.type === 'unit') s += (run.army.length < capOf(run) ? 0.9 : 0) + (twins(run, o.id, o.star) ? 0.8 : 0);
    return s;
  }
  function power(list) { return Math.sqrt(list.reduce((a, u) => a + u.hp, 0) * list.reduce((a, u) => a + u.dmg / ROLES[u.role].cd, 0)); }
  function armyPower(run) {
    const m = mods(run), fs = factionStrength(run);
    const list = run.army.map(u => {
      const U = UNITS[u.id], R = ROLES[U.role], k = strength(u, fs), own = (m['f_' + U.faction] || 0) + (m['r_' + U.role] || 0);
      return { role: U.role, hp: R.hp * k * Math.max(0.2, 1 + (m.hp || 0) + own) / (1 - clamp(m.armor || 0, 0, 0.7)) / (1 - clamp(m.dodge || 0, 0, 0.6)), dmg: R.dmg * k * Math.max(0.2, 1 + (m.dmg || 0) + own) * Math.max(0.3, 1 + (m.aspd || 0)) * (1 + (m.crit || 0) * (0.6 + (m.critd || 0))) };
    });
    return Math.round(power(list));
  }
  function foePower(run, opt) { // usa uma copia do sorteio para nao alterar a partida
    const save = run.rng, p = power(makeFoes(run, opt)); run.rng = save; return Math.round(p);
  }
  function autoAct(game) {
    const { run, meta } = game;
    if (run.phase === 'origin') return choose(game, run.alone ? 1 : meta.from || 1, true);
    if (run.phase === 'reward') {
      let bi = 0, bs = -1;
      run.options.forEach((o, i) => { const s = scoreOption(game, o); if (s > bs) { bs = s; bi = i; } });
      return choose(game, bi, true);
    }
    if (run.phase === 'map') {
      for (let guard = 0; guard < 30; guard++) {
        const offers = run.shop.map((s, i) => ({ i, s, v: scoreOption(game, { type: 'unit', r: s.star - 1, id: s.id, star: s.star }) }))
          .filter(x => !x.s.sold && leaves(run, x.s.id, x.s.star) !== 'nova' && x.s.price <= run.gold && (!isFull(run) || twins(run, x.s.id, x.s.star))).sort((a, b) => b.v - a.v);
        if (offers.length && (offers[0].s.price <= trainCost(run) * 1.3)) buy(game, offers[0].i, true);
        else if (!train(run)) break;
      }
      arrange(run);
      const mine = armyPower(run);
      let bi = 0, bs = -1e9;
      run.options.forEach((o, i) => {
        const ratio = mine / foePower(run, o);
        const s = -Math.abs(o.danger - meta.risk) + (meta.style['e_' + o.kind] || 0) * 0.05 - (ratio < 1.25 ? (1.25 - ratio) * 8 : 0);
        if (s > bs) { bs = s; bi = i; }
      });
      return choose(game, bi, true);
    }
    return false;
  }

  // Avanca o jogo em um passo fixo.
  function tick(game, auto, ev) {
    const run = game.run;
    if (run.phase === 'over') return;
    run.time += DT;
    if (run.phase === 'battle') stepBattle(run, DT, ev);
    else if (auto && (run.wait += DT) >= AUTO_WAIT) autoAct(game);
  }
  // Retoma o tempo ausente em pedacos, para a tela nao travar.
  function startAway(game, seconds) {
    const cap = 8 * 3600;
    return { left: Math.min(seconds, cap), total: Math.min(seconds, cap), from: game.run.wave, runs: [], battles: 0, picks: [], glory: 0 };
  }
  function stepAway(game, job, maxTicks) {
    for (let i = 0; i < maxTicks && job.left > 0; i++) {
      if (game.run.phase === 'over') {
        const g = bank(game); job.glory += g; job.runs.push({ wave: game.run.wave, origin: game.run.origin, glory: g }); job.picks = [];
        game.run = newRun(game.meta, (game.run.seed * 48271 + 11) >>> 0);
        game.run.alone = true;
      }
      const n = game.run.log.length, w = game.run.wave;
      tick(game, true); job.left -= DT;
      if (game.run.log.length > n) job.picks.push(game.run.log[n]);
      if (game.run.wave > w) job.battles++;
    }
    if (job.left > 0) return false;
    if (game.run.phase !== 'over') game.run.alone = false; // o jogador voltou e assume a partida
    return true;
  }

  const api = { SKIP, startsOf, skipGold, skipPicks, BOND, STAR, LIMIT, unlocked, lineup, leaves, crowd, BENCH, benchOf, everyone, isFull, twins, field, store, dismiss, arrange, canMove, DT, FIELD_W, FIELD_H, TIERS, DANGER, MAX_STAR, FURY_AT, AUTO_WAIT, BLESS, REL, ORI, newMeta, newRun, mods, sources, capOf, factionStrength, tierOf, addUnit, choose, pass, buy, train, trainCost, reroll, rerollCost,
    restart, bank, gloryOf, buyUpgrade, upgradeCost, unlockFaction, openFactions, autoAct, tick, startAway, stepAway, armyPower, foePower, level, makeMap, rnd, scoreOption, optionTags, applyReward };
  root.RL = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
