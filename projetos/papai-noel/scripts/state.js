// Fonte única de estado da demonstração: a vila e o North Pole OS leem e escrevem aqui.
// Tudo é fictício e fica só neste aparelho. Nomes e mensagens do visitante nunca entram neste estado.

export const STAGES = ['recebido', 'producao', 'aguardando', 'embalado', 'pronto', 'transito', 'entregue'];
export const STAGE_LABEL = {
  recebido: 'Recebido', producao: 'Em produção', aguardando: 'Aguardando embalagem',
  embalado: 'Embalado', pronto: 'Pronto para despacho', transito: 'Em trânsito', entregue: 'Entregue'
};
// Ação que leva o pedido para a etapa seguinte.
export const STAGE_ACTION = {
  recebido: 'Produzir', producao: 'Concluir produção', aguardando: 'Embalar',
  embalado: 'Liberar para despacho', pronto: 'Despachar', transito: 'Concluir entrega'
};
export const SECTORS = ['Fábrica', 'Embalagem', 'Qualidade', 'Logística', 'Correio'];
export const PLACES = ['casa', 'fabrica', 'correio', 'arvore', 'treno', 'renas'];
export const SECRETS = ['lua', 'chamine', 'janela', 'duende', 'boneco', 'biscoito', 'cachoeira'];

// Presentes da fábrica. `stock` aponta para o item de estoque consumido na produção.
export const GIFTS = [
  { id: 'ursinho', name: 'Ursinho de pelúcia', stock: 'ursinhos', cat: 'Pelúcias' },
  { id: 'bicicleta', name: 'Bicicleta', stock: 'bicicletas', cat: 'Rodas' },
  { id: 'carrinho', name: 'Carrinho', stock: 'carrinhos', cat: 'Rodas' },
  { id: 'bola', name: 'Bola de futebol', stock: 'bolas', cat: 'Esportes' },
  { id: 'boneca', name: 'Boneca', stock: 'bonecas', cat: 'Pelúcias' },
  { id: 'trem', name: 'Trem de brinquedo', stock: 'trens', cat: 'Rodas' },
  { id: 'livro', name: 'Livro de histórias', stock: 'livros', cat: 'Livros e jogos' },
  { id: 'videogame', name: 'Videogame Duende Boy', stock: 'jogos', cat: 'Livros e jogos' },
  { id: 'abraco', name: 'Um abraço apertado', stock: null, cat: 'Carinho' },
  { id: 'surpresa', name: 'Uma surpresa especial', stock: null, cat: 'Carinho' }
];
export const giftById = id => GIFTS.find(g => g.id === id) || GIFTS[0];

// Números ilustrativos exibidos no painel ao iniciar a demonstração.
const TARGET = { received: 2487391, produced: 2184502, packed: 2051870, dispatched: 1902114, delivered: 1847392 };
const PACK_MATERIALS = ['caixas', 'papel-vermelho', 'fitas', 'lacos'];
const LOG_MAX = 40, NOTE_MAX = 30, MOVES_MAX = 40;

const seedOrders = () => [
  ['Tico', 'Viamão', 'bicicleta', 'alta', 'recebido', 'canela'],
  ['Juju', 'Porto Alegre', 'boneca', 'normal', 'recebido', 'canela'],
  ['Dudu', 'Alvorada', 'bola', 'normal', 'producao', 'faisca'],
  ['Bia', 'Gravataí', 'livro', 'normal', 'producao', 'canela'],
  ['Nando', 'Canoas', 'videogame', 'alta', 'aguardando', 'pipoca'],
  ['Lili', 'Cachoeirinha', 'ursinho', 'normal', 'aguardando', 'pipoca'],
  ['Zeca', 'Recife', 'trem', 'normal', 'embalado', 'pipoca'],
  ['Mel', 'Lisboa', 'livro', 'normal', 'embalado', 'floco'],
  ['Gui', 'São Paulo', 'carrinho', 'alta', 'pronto', 'floco'],
  ['Nina', 'Tóquio', 'ursinho', 'normal', 'pronto', 'floco'],
  ['Caco', 'Rio de Janeiro', 'bola', 'normal', 'transito', 'floco'],
  ['Tetê', 'Paris', 'boneca', 'normal', 'transito', 'floco'],
  ['Biel', 'Nova York', 'carrinho', 'normal', 'entregue', 'floco'],
  ['Lulu', 'Sydney', 'abraco', 'urgente', 'entregue', 'floco']
].map(([nick, city, gift, priority, stage, elf], i) => ({
  id: 2487378 + i, nick, city, gift, priority, stage, elf, origin: 'lista'
}));

const seedStock = () => ({
  ursinhos: { name: 'Ursinhos', cat: 'Brinquedos', qty: 4820, min: 1200, use: 310, kind: 'toy' },
  bicicletas: { name: 'Bicicletas', cat: 'Brinquedos', qty: 1960, min: 900, use: 140, kind: 'toy' },
  carrinhos: { name: 'Carrinhos', cat: 'Brinquedos', qty: 6240, min: 1500, use: 420, kind: 'toy' },
  bonecas: { name: 'Bonecas', cat: 'Brinquedos', qty: 3710, min: 1200, use: 280, kind: 'toy' },
  bolas: { name: 'Bolas', cat: 'Brinquedos', qty: 5130, min: 1000, use: 360, kind: 'toy' },
  trens: { name: 'Trens de brinquedo', cat: 'Brinquedos', qty: 1480, min: 600, use: 95, kind: 'toy' },
  livros: { name: 'Livros', cat: 'Brinquedos', qty: 2890, min: 800, use: 210, kind: 'toy' },
  jogos: { name: 'Jogos', cat: 'Brinquedos', qty: 2140, min: 700, use: 190, kind: 'toy' },
  caixas: { name: 'Caixas', cat: 'Embalagem', qty: 9400, min: 3000, use: 880, kind: 'material' },
  'papel-vermelho': { name: 'Papel de presente vermelho', cat: 'Embalagem', qty: 3, min: 2500, use: 760, kind: 'material' },
  fitas: { name: 'Fitas', cat: 'Embalagem', qty: 7350, min: 2000, use: 690, kind: 'material' },
  lacos: { name: 'Laços', cat: 'Embalagem', qty: 6120, min: 2000, use: 640, kind: 'material' },
  cenouras: { name: 'Cenouras', cat: 'Cantina', qty: 12, min: 8, use: 9, kind: 'material' },
  biscoitos: { name: 'Biscoitos', cat: 'Cantina', qty: 3, min: 24, use: 31, kind: 'material' }
});
// Lote padrão de cada ação de estoque.
export const BATCH = { toy: 500, material: 5000, cenouras: 24, biscoitos: 48 };

const seedElves = () => [
  { id: 'pipoca', name: 'Pipoca', role: 'Supervisor de embalagens', sector: 'Embalagem', team: 312, productivity: 96, energy: 82, status: 'ativo', done: 350 },
  { id: 'canela', name: 'Canela', role: 'Especialista em brinquedos', sector: 'Fábrica', team: 428, productivity: 98, energy: 74, status: 'ativo', done: 412 },
  { id: 'floco', name: 'Floco', role: 'Coordenador de logística', sector: 'Logística', team: 176, productivity: 94, energy: 68, status: 'ativo', done: 233 },
  { id: 'estrela', name: 'Estrela', role: 'Controle de qualidade', sector: 'Qualidade', team: 94, productivity: 99, energy: 88, status: 'ativo', done: 507 },
  { id: 'faisca', name: 'Faísca', role: 'Mestre das engrenagens', sector: 'Fábrica', team: 151, productivity: 91, energy: 59, status: 'ativo', done: 298 },
  { id: 'pinha', name: 'Pinha', role: 'Triagem de cartinhas', sector: 'Correio', team: 68, productivity: 93, energy: 77, status: 'ativo', done: 1204 },
  { id: 'mirtilo', name: 'Mirtilo', role: 'Laços e acabamentos', sector: 'Embalagem', team: 43, productivity: 89, energy: 46, status: 'ativo', done: 187 },
  { id: 'noz', name: 'Noz', role: 'Mestre do chocolate quente', sector: 'Qualidade', team: 12, productivity: 87, energy: 95, status: 'ativo', done: 96 }
];

const seedReindeer = () => [
  { id: 'faisca', name: 'Faísca', trait: 'Líder da formação', quirk: 'Só decola depois de alongar.', food: 'Cenoura caramelizada', speed: 98, energy: 92, mood: 4, ready: true },
  { id: 'floquinho', name: 'Floquinho', trait: 'O mais novo da turma', quirk: 'Espirra purpurina quando fica feliz.', food: 'Maçã com canela', speed: 84, energy: 71, mood: 5, ready: true },
  { id: 'cometa', name: 'Cometa', trait: 'Recordista de velocidade', quirk: 'Nunca foi multado. Dizem que por falta de radar.', food: 'Cenoura crocante', speed: 100, energy: 38, mood: 3, ready: false },
  { id: 'canela', name: 'Canela', trait: 'Navegadora oficial', quirk: 'Sabe o caminho de Viamão de olhos fechados.', food: 'Biscoito de gengibre', speed: 90, energy: 86, mood: 4, ready: true },
  { id: 'pipoca', name: 'Pipoca', trait: 'Especialista em pousos', quirk: 'Pula de alegria a cada telhado.', food: 'Milho doce', speed: 88, energy: 64, mood: 5, ready: true },
  { id: 'estrela', name: 'Estrela', trait: 'Farol da neblina', quirk: 'O focinho brilha mais que a árvore.', food: 'Pera gelada', speed: 92, energy: 79, mood: 4, ready: true },
  { id: 'trovao', name: 'Trovão', trait: 'Motor da equipe', quirk: 'Ronca mais alto que o Noel.', food: 'Feno com mel', speed: 95, energy: 55, mood: 3, ready: true },
  { id: 'aurora', name: 'Aurora', trait: 'Voa mais bonito', quirk: 'Deixa um rastro verde no céu.', food: 'Frutas vermelhas', speed: 91, energy: 83, mood: 4, ready: true }
];

export const ROUTE = ['Polo Norte', 'Tóquio', 'Sydney', 'Paris', 'Lisboa', 'Nova York', 'Recife', 'Rio de Janeiro', 'São Paulo', 'Canoas', 'Cachoeirinha', 'Gravataí', 'Alvorada', 'Porto Alegre', 'Viamão'];

const seedNotifications = () => [
  { id: 5, kind: 'alerta', text: 'Estoque de papel vermelho abaixo do mínimo.', read: false },
  { id: 4, kind: 'alerta', text: 'O estoque de biscoitos está em situação crítica.', read: false },
  { id: 3, kind: 'info', text: 'Cometa precisa de duas cenouras.', read: false },
  { id: 2, kind: 'ok', text: 'Pipoca concluiu 350 embalagens.', read: true },
  { id: 1, kind: 'info', text: 'Uma criança alterou o pedido pela terceira vez.', read: true }
];

export function initialState() {
  const orders = seedOrders();
  const at = k => orders.filter(o => STAGES.indexOf(o.stage) >= k).length;
  return {
    v: 2,
    visited: [], secrets: [], passage: false, intro: false, hintUsed: false,
    base: {
      received: TARGET.received - orders.length,
      produced: TARGET.produced - at(2),
      packed: TARGET.packed - at(3),
      dispatched: TARGET.dispatched - at(5),
      delivered: TARGET.delivered - at(6)
    },
    orders, nextOrder: 2487392,
    stock: seedStock(), moves: [],
    elves: seedElves(), employee: 'estrela',
    reindeer: seedReindeer(),
    route: { status: 'em-rota', stop: 8 },
    letters: 318406, giftsMade: 0,
    log: [
      { text: 'Trenó autorizado para decolagem.', kind: 'ok' },
      { text: 'Novo pedido recebido em Viamão.', kind: 'info' },
      { text: 'Departamento de biscoitos solicitou reforço.', kind: 'alerta' }
    ],
    notes: seedNotifications(), nextNote: 6
  };
}

const ok = extra => ({ ok: true, ...extra });
const fail = error => ({ ok: false, error });

export function createStore(storage, key = 'vila-noel-demo-v2') {
  let state = load();
  const listeners = new Set();

  function load() {
    try {
      const saved = JSON.parse(storage?.getItem(key) || 'null');
      if (saved && saved.v === 2 && Array.isArray(saved.orders) && Array.isArray(saved.elves) && saved.stock) return saved;
    } catch { /* estado corrompido: recomeça */ }
    return initialState();
  }
  function commit() {
    try { storage?.setItem(key, JSON.stringify(state)); } catch { /* sem armazenamento: segue em memória */ }
    listeners.forEach(fn => fn(state));
  }
  function log(text, kind = 'info') {
    state.log.unshift({ text, kind });
    state.log.length = Math.min(state.log.length, LOG_MAX);
  }
  function notify(text, kind = 'info') {
    state.notes.unshift({ id: state.nextNote++, kind, text, read: false });
    state.notes.length = Math.min(state.notes.length, NOTE_MAX);
  }
  function move(item, delta, why) {
    const it = state.stock[item];
    const before = it.qty;
    it.qty = Math.max(0, it.qty + delta);
    state.moves.unshift({ item, delta: it.qty - before, why });
    state.moves.length = Math.min(state.moves.length, MOVES_MAX);
    if (before >= it.min && it.qty < it.min) notify(`Estoque de ${it.name.toLowerCase()} abaixo do mínimo.`, 'alerta');
  }
  const activeIn = (...sectors) => state.elves.filter(e => e.status === 'ativo' && (!sectors.length || sectors.includes(e.sector)));
  const allPaused = () => state.elves.every(e => e.status !== 'ativo');
  const PAUSED_MSG = 'Produção interrompida. Todos os duendes estão no intervalo do chocolate quente.';
  const credit = elves => { const e = elves[0]; if (e) { e.done++; e.energy = Math.max(5, e.energy - 2); } return e; };

  const api = {
    get: () => state,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },

    // ---------- Vila ----------
    visit(place) {
      if (!PLACES.includes(place) || state.visited.includes(place)) return fail('já visitado');
      state.visited.push(place); commit(); return ok();
    },
    findSecret(id) {
      if (!SECRETS.includes(id) || state.secrets.includes(id)) return fail('já encontrado');
      state.secrets.push(id);
      log('Um visitante encontrou um segredo da vila.', 'info');
      commit(); return ok({ found: state.secrets.length, total: SECRETS.length });
    },
    flag(name, value = true) {
      if (!['passage', 'intro', 'hintUsed'].includes(name)) return fail('flag desconhecida');
      state[name] = !!value;
      if (name === 'passage' && value) log('A passagem secreta da estrela foi aberta.', 'ok');
      commit(); return ok();
    },
    // Um presente montado na fábrica vira um pedido. Sem nome nem mensagem do visitante.
    addGiftOrder(giftId) {
      const gift = giftById(giftId);
      const order = { id: state.nextOrder++, nick: 'Visitante da vila', city: 'Vila do Noel', gift: gift.id, priority: 'alta', stage: 'recebido', elf: 'canela', origin: 'vila' };
      state.orders.unshift(order);
      state.giftsMade++;
      log(`Presente montado na fábrica da vila: ${gift.name}.`, 'ok');
      notify(`Novo pedido #${order.id} recebido da fábrica da vila.`, 'info');
      commit(); return ok({ order });
    },
    // A cartinha vira só um contador. O texto nunca chega aqui.
    registerLetter() {
      state.letters++;
      log('Nova cartinha selada no Correio do Polo Norte.', 'info');
      notify('Pinha recebeu uma cartinha nova na triagem.', 'info');
      commit(); return ok({ letters: state.letters });
    },

    // ---------- Pedidos ----------
    canAdvance(id) {
      const o = state.orders.find(x => x.id === id);
      if (!o) return fail('Pedido não encontrado.');
      const gift = giftById(o.gift);
      switch (o.stage) {
        case 'recebido':
          if (allPaused()) return fail(PAUSED_MSG);
          if (!activeIn('Fábrica').length) return fail('Nenhum duende da Fábrica em serviço. Retome um turno para produzir.');
          if (gift.stock && state.stock[gift.stock].qty < 1) return fail(`Sem ${state.stock[gift.stock].name.toLowerCase()} no estoque. Produza um lote antes.`);
          return ok();
        case 'producao':
          if (allPaused()) return fail(PAUSED_MSG);
          if (!activeIn('Fábrica', 'Qualidade').length) return fail('Falta um duende da Fábrica ou da Qualidade para concluir.');
          return ok();
        case 'aguardando': {
          if (allPaused()) return fail(PAUSED_MSG);
          if (!activeIn('Embalagem').length) return fail('Nenhum duende da Embalagem em serviço.');
          const missing = PACK_MATERIALS.find(m => state.stock[m].qty < 1);
          if (missing) return fail(`Sem ${state.stock[missing].name.toLowerCase()} no estoque. Reponha para embalar.`);
          return ok();
        }
        case 'embalado':
          if (!activeIn('Logística', 'Qualidade').length) return fail('Falta um duende da Logística ou da Qualidade para liberar.');
          return ok();
        case 'pronto':
          if (!activeIn('Logística').length) return fail('Nenhum duende da Logística em serviço.');
          if (!state.reindeer.some(r => r.ready && r.energy >= 20)) return fail('Nenhuma rena pronta para voo. Alimente e prepare a equipe.');
          if (state.route.status === 'pausado') return fail('A rota do trenó está pausada. Retome a rota para despachar.');
          return ok();
        case 'transito':
          return ok();
        default:
          return fail('Este pedido já foi entregue.');
      }
    },
    advanceOrder(id) {
      const check = api.canAdvance(id);
      if (!check.ok) return check;
      const o = state.orders.find(x => x.id === id);
      const gift = giftById(o.gift);
      switch (o.stage) {
        case 'recebido': {
          if (gift.stock) move(gift.stock, -1, `Pedido #${o.id}`);
          const e = credit(activeIn('Fábrica')); o.elf = e.id;
          log(`Pedido #${o.id} entrou em produção com ${e.name}.`);
          break;
        }
        case 'producao': {
          const e = credit(activeIn('Qualidade', 'Fábrica'));
          log(`${e.name} aprovou o pedido #${o.id} no controle de qualidade.`, 'ok');
          break;
        }
        case 'aguardando': {
          PACK_MATERIALS.forEach(m => move(m, -1, `Embalagem do pedido #${o.id}`));
          const e = credit(activeIn('Embalagem')); o.elf = e.id;
          log(`${e.name} embalou o pedido #${o.id}.`, 'ok');
          break;
        }
        case 'embalado': {
          const e = credit(activeIn('Logística', 'Qualidade')); o.elf = e.id;
          log(`Pedido #${o.id} liberado para despacho.`);
          break;
        }
        case 'pronto': {
          const e = credit(activeIn('Logística')); o.elf = e.id;
          state.reindeer.filter(r => r.ready).forEach(r => { r.energy = Math.max(0, r.energy - 3); if (r.energy < 20) r.ready = false; });
          if (state.route.status === 'parado') state.route.status = 'em-rota';
          log(`Pedido #${o.id} despachado no trenó para ${o.city}.`, 'ok');
          notify(`Pedido #${o.id} saiu para entrega em ${o.city}.`, 'info');
          break;
        }
        case 'transito':
          log(`Entrega concluída em ${o.city}: ${gift.name}.`, 'ok');
          notify(`Entrega concluída em ${o.city}. Nenhuma rena foi multada.`, 'ok');
          break;
      }
      o.stage = STAGES[STAGES.indexOf(o.stage) + 1];
      commit(); return ok({ order: o });
    },

    // ---------- Estoque ----------
    restock(item) {
      const it = state.stock[item];
      if (!it) return fail('Item desconhecido.');
      if (it.kind === 'toy') return fail('Brinquedos são produzidos em lote pela fábrica.');
      const n = BATCH[item] || BATCH.material;
      move(item, n, 'Reposição');
      log(`Reposição recebida: +${n} ${it.name.toLowerCase()}.`, 'ok');
      commit(); return ok({ added: n });
    },
    produceBatch(item) {
      const it = state.stock[item];
      if (!it) return fail('Item desconhecido.');
      if (it.kind !== 'toy') return fail('Este item chega por reposição, não por produção.');
      if (allPaused()) return fail(PAUSED_MSG);
      const crew = activeIn('Fábrica');
      if (!crew.length) return fail('Nenhum duende da Fábrica em serviço para produzir o lote.');
      move(item, BATCH.toy, 'Lote produzido');
      const e = credit(crew);
      log(`${e.name} produziu um lote de ${BATCH.toy} ${it.name.toLowerCase()}.`, 'ok');
      commit(); return ok({ added: BATCH.toy });
    },

    // ---------- Duendes ----------
    toggleElf(id) {
      const e = state.elves.find(x => x.id === id);
      if (!e) return fail('Duende não encontrado.');
      e.status = e.status === 'ativo' ? 'pausa' : 'ativo';
      log(e.status === 'ativo' ? `${e.name} voltou ao trabalho.` : `${e.name} saiu para o chocolate quente.`);
      if (allPaused()) notify(PAUSED_MSG, 'alerta');
      commit(); return ok({ elf: e });
    },
    setAllElves(status) {
      state.elves.forEach(e => { e.status = status === 'pausa' ? 'pausa' : 'ativo'; });
      if (status === 'pausa') { log('Intervalo geral do chocolate quente.', 'alerta'); notify(PAUSED_MSG, 'alerta'); }
      else log('Turno iniciado. Ho, ho, ho! Vamos trabalhar?', 'ok');
      commit(); return ok();
    },
    moveElf(id, sector) {
      const e = state.elves.find(x => x.id === id);
      if (!e || !SECTORS.includes(sector)) return fail('Troca inválida.');
      if (e.sector === sector) return fail(`${e.name} já está em ${sector}.`);
      e.sector = sector;
      log(`${e.name} foi para o setor ${sector}.`);
      commit(); return ok({ elf: e });
    },
    giveCookie(id) {
      const e = state.elves.find(x => x.id === id);
      if (!e) return fail('Duende não encontrado.');
      if (state.stock.biscoitos.qty < 1) return fail('Acabaram os biscoitos. Reponha o estoque da cantina.');
      move('biscoitos', -1, `Biscoito para ${e.name}`);
      e.energy = Math.min(100, e.energy + 18);
      log(`${e.name} ganhou um biscoito.`, 'ok');
      commit(); return ok({ elf: e });
    },
    setEmployee(id) {
      const e = state.elves.find(x => x.id === id);
      if (!e) return fail('Duende não encontrado.');
      state.employee = id;
      log(`${e.name} é o funcionário do mês.`, 'ok');
      notify(`${e.name} foi reconhecido como funcionário do mês.`, 'ok');
      commit(); return ok();
    },

    // ---------- Renas ----------
    feedReindeer(id) {
      const r = state.reindeer.find(x => x.id === id);
      if (!r) return fail('Rena não encontrada.');
      if (state.stock.cenouras.qty < 1) return fail('Acabaram as cenouras. Peça reposição na Central.');
      if (r.energy >= 100) return fail(`${r.name} está de barriga cheia.`);
      move('cenouras', -1, `Cenoura para ${r.name}`);
      r.energy = Math.min(100, r.energy + 22);
      log(`${r.name} comeu uma cenoura.`, 'ok');
      commit(); return ok({ reindeer: r });
    },
    petReindeer(id) {
      const r = state.reindeer.find(x => x.id === id);
      if (!r) return fail('Rena não encontrada.');
      r.mood = Math.min(5, r.mood + 1);
      commit(); return ok({ reindeer: r });
    },
    prepareReindeer(id) {
      const r = state.reindeer.find(x => x.id === id);
      if (!r) return fail('Rena não encontrada.');
      if (r.energy < 40) return fail(`${r.name} precisa de mais energia antes de voar. Que tal uma cenoura?`);
      r.ready = true;
      log(`${r.name} está pronta para o voo.`, 'ok');
      commit(); return ok({ reindeer: r });
    },
    restReindeer(id) {
      const r = state.reindeer.find(x => x.id === id);
      if (!r) return fail('Rena não encontrada.');
      r.ready = false;
      r.energy = Math.min(100, r.energy + 30);
      log(`${r.name} foi descansar no estábulo.`);
      commit(); return ok({ reindeer: r });
    },

    // ---------- Logística ----------
    setRoute(status) {
      if (!['em-rota', 'pausado'].includes(status)) return fail('Estado de rota inválido.');
      if (status === 'em-rota' && !state.reindeer.some(r => r.ready && r.energy >= 20)) return fail('Nenhuma rena pronta para voo.');
      state.route.status = status;
      log(status === 'em-rota' ? 'Rota do trenó retomada.' : 'Rota do trenó pausada.', status === 'em-rota' ? 'ok' : 'alerta');
      commit(); return ok();
    },
    advanceRoute() {
      if (state.route.status !== 'em-rota') return fail('Inicie a rota antes de avançar.');
      if (state.route.stop >= ROUTE.length - 1) return fail('O trenó já chegou ao último destino.');
      state.route.stop++;
      const city = ROUTE[state.route.stop];
      const arriving = state.orders.filter(o => o.stage === 'transito' && o.city === city);
      arriving.forEach(o => { o.stage = 'entregue'; });
      log(`Trenó chegou em ${city}.${arriving.length ? ` ${arriving.length} entrega(s) concluída(s).` : ''}`, 'ok');
      if (arriving.length) notify(`Entrega concluída em ${city}.`, 'ok');
      commit(); return ok({ city, delivered: arriving.length });
    },
    returnToPole() {
      state.route = { status: 'parado', stop: 0 };
      log('Trenó de volta ao Polo Norte.');
      commit(); return ok();
    },

    // ---------- Notificações ----------
    readNotes() { state.notes.forEach(n => { n.read = true; }); commit(); return ok(); },

    reset() { state = initialState(); commit(); return ok(); }
  };
  return api;
}

// ---------- Leituras derivadas ----------
export function totals(s) {
  const at = k => s.orders.filter(o => STAGES.indexOf(o.stage) >= k).length;
  const received = s.base.received + s.orders.length;
  const produced = s.base.produced + at(2);
  const packed = s.base.packed + at(3);
  const dispatched = s.base.dispatched + at(5);
  const delivered = s.base.delivered + at(6);
  const teamTotal = s.elves.reduce((n, e) => n + e.team, 0);
  const elvesActive = s.elves.filter(e => e.status === 'ativo').reduce((n, e) => n + e.team, 0);
  const low = lowStock(s).length;
  const efficiency = Math.max(0, Math.round((99.5 * elvesActive / teamTotal - 0.4 * low) * 10) / 10);
  const magic = Math.round(s.reindeer.reduce((n, r) => n + r.energy, 0) / s.reindeer.length);
  return {
    received, produced, packed, dispatched, delivered,
    pending: received - delivered,
    inProduction: received - produced,
    awaitingPack: produced - packed,
    ready: packed - dispatched,
    inTransit: dispatched - delivered,
    elvesActive, teamTotal,
    reindeerAvailable: s.reindeer.filter(r => r.ready && r.energy >= 20).length,
    reindeerTotal: s.reindeer.length,
    efficiency, magic,
    capacity: Math.round(100 * elvesActive / teamTotal),
    mission: Math.round(1000 * delivered / received) / 10
  };
}
export function lowStock(s) {
  return Object.entries(s.stock).filter(([, it]) => it.qty < it.min).map(([id, it]) => ({ id, ...it }));
}
export function stockStatus(it) {
  if (it.qty === 0) return 'zerado';
  if (it.qty < it.min * 0.25) return 'critico';
  if (it.qty < it.min) return 'baixo';
  return 'ok';
}
export function unread(s) { return s.notes.filter(n => !n.read).length; }
