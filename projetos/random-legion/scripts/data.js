// Conteudo do jogo. Para criar algo novo, basta acrescentar linhas aqui.
(function (root) {
  const RARITIES = [
    { id: 'comum', name: 'Comum', w: 55 },
    { id: 'incomum', name: 'Incomum', w: 28 },
    { id: 'raro', name: 'Raro', w: 12 },
    { id: 'epico', name: 'Épico', w: 4 },
    { id: 'lendario', name: 'Lendário', w: 0.9 },
    { id: 'mitico', name: 'Mítico', w: 0.1 },
  ];

  const ROLES = {
    tank: { name: 'Guardião', hp: 420, dmg: 7, cd: 1.2, range: 20, speed: 36, price: 12 },
    melee: { name: 'Lutador', hp: 250, dmg: 13, cd: 0.95, range: 20, speed: 46, price: 12 },
    ranged: { name: 'Atirador', hp: 155, dmg: 12, cd: 1.15, range: 135, speed: 36, price: 14 },
    special: { name: 'Especialista', hp: 195, dmg: 22, cd: 1.9, range: 105, speed: 34, price: 18, area: 30 },
  };

  // Funcao: o trabalho de cada tropa na luta. role diz os numeros de base; n sao os valores sem sinergia e com 3, 5 e 7 tropas da funcao.
  const JOBS = {
    guard: { name: 'Guardião', many: 'Guardiões', role: 'tank', n: [0.08, 0.15, 0.25, 0.6], text: v => `começa a luta com escudo de ${v}% da vida e dá metade aos vizinhos` },
    duel: { name: 'Duelista', many: 'Duelistas', role: 'melee', n: [0.03, 0.06, 0.11, 0.22], text: v => `bate ${v}% mais rápido a cada golpe no mesmo alvo, até 6 vezes` },
    assa: { name: 'Assassino', many: 'Assassinos', role: 'melee', n: [0, 0.15, 0.3, 0.5], text: v => `pula para a fila de trás do inimigo${v ? ` e causa ${v}% mais dano` : ''}` },
    shot: { name: 'Atirador', many: 'Atiradores', role: 'ranged', n: [0.1, 0.35, 0.65, 1.2], text: v => `mira no inimigo mais forte${v ? ` e causa ${v}% mais dano` : ''}` },
    blast: { name: 'Devastador', many: 'Devastadores', role: 'special', n: [0.5, 0.6, 0.7, 0.9], text: v => `acerta o maior grupo; quem está perto leva ${v}% do dano` },
    heal: { name: 'Curandeiro', many: 'Curandeiros', role: 'special', n: [1.1, 1.2, 1.35, 1.5], text: v => `cura o aliado mais ferido em ${v}% do próprio ataque; sem feridos, ataca` },
  };

  // trait: bonus por nivel de sinergia (niveis alcancados com 2, 4, 6 e 8 tropas).
  const FACTIONS = {
    medieval: { name: 'Medieval', trait: { armor: 0.07 }, units: ['Escudeiro', 'Cavaleiro', 'Arqueira', 'Catapulteiro'], jobs: 'guard duel shot blast', costs: '1 2 1 3 2 4', more: [['cleriga', 'Clériga', 'heal'], ['alabardeiro', 'Alabardeiro', 'guard']] },
    futurista: { name: 'Futurista', trait: { aspd: 0.13 }, units: ['Androide de Escudo', 'Lâmina Laser', 'Fuzileiro de Plasma', 'Drone Orbital'], jobs: 'guard duel shot blast', costs: '1 2 1 3 4 5', more: [['fantasma', 'Androide Fantasma', 'assa'], ['franco', 'Franco-atiradora', 'shot']] },
    arcano: { name: 'Arcano', trait: { splash: 0.10 }, units: ['Golem Rúnico', 'Espadachim Arcano', 'Aprendiz de Mago', 'Arquimago'], jobs: 'guard duel blast blast', costs: '3 1 1 5 2 4', more: [['alquimista', 'Alquimista', 'heal'], ['dancarina', 'Dançarina de Lâminas', 'duel']] },
    morto: { name: 'Mortos-vivos', trait: { revive: 0.12 }, units: ['Zumbi Couraçado', 'Esqueleto', 'Arqueiro de Ossos', 'Necromante'], jobs: 'guard duel shot heal', costs: '1 1 2 4 3 5', more: [['fantasma', 'Fantasma', 'assa'], ['vampira', 'Vampira', 'assa']] },
    fera: { name: 'Feras', trait: { crit: 0.09, critd: 0.1 }, units: ['Urso Blindado', 'Lobo Alfa', 'Porco-espinho', 'Xamã Coruja'], jobs: 'guard assa shot heal', costs: '2 1 1 3 3 4', more: [['pantera', 'Pantera', 'assa'], ['leao', 'Leão', 'duel']] },
    pirata: { name: 'Piratas', lock: 25, trait: { gold: 0.18, dmg: 0.05 }, units: ['Contramestre', 'Bucaneira', 'Mosqueteiro', 'Canhoneiro'], jobs: 'guard duel shot blast', costs: '2 1 1 3 2 4', more: [['mergulhador', 'Mergulhador', 'assa'], ['cacadora', 'Caçadora', 'shot']] },
    ninja: { name: 'Ninjas', lock: 40, trait: { dodge: 0.09 }, units: ['Guardião de Fumaça', 'Ninja da Lua', 'Lançador de Shuriken', 'Mestre das Bombas'], jobs: 'guard assa shot blast', costs: '1 2 1 3 5 4', more: [['samurai', 'Samurai', 'duel'], ['kunoichi', 'Kunoichi', 'assa']] },
    demonio: { name: 'Demônios', lock: 60, trait: { leech: 0.06, dmg: 0.05 }, units: ['Bruto Infernal', 'Diabrete', 'Cuspidor de Fogo', 'Súcubo de Guerra'], jobs: 'guard assa blast heal', costs: '3 1 2 4 5 3', more: [['carrasco', 'Carrasco', 'duel'], ['bruxa', 'Bruxa de Brasa', 'blast']] },
    celestial: { name: 'Celestiais', lock: 80, trait: { regen: 0.007, shield: 0.05 }, units: ['Guardião Solar', 'Anjo de Lança', 'Querubim Arqueiro', 'Serafim'], jobs: 'guard duel shot heal', costs: '2 3 1 4 3 5', more: [['sacerdotisa', 'Sacerdotisa', 'heal'], ['arcanjo', 'Arcanjo', 'guard']] },
    slime: { name: 'Slimes', lock: 100, trait: { clones: 1, hp: 0.05 }, units: ['Slime Gigante', 'Slime Dentuço', 'Slime Cuspidor', 'Slime Prisma'], jobs: 'guard duel blast heal', costs: '3 1 1 4 2 2', more: [['rocha', 'Slime Rocha', 'guard'], ['bomba', 'Slime Bomba', 'blast']] },
    // So entra no exercito quando um inimigo muda de lado.
    renegado: { name: 'Renegados', hidden: true, trait: { dmg: 0.10, gold: 0.05 }, units: ['Desertor do Reino', 'Bandido Arrependido', 'Mercenária Leal', 'Cultista Confuso'], jobs: 'guard duel shot blast', costs: '1 1 2 2' },
  };
  const ROLE_IDS = Object.keys(ROLES);
  const UNITS = {};
  for (const f of Object.keys(FACTIONS)) FACTIONS[f].units.forEach((name, i) => {
    const id = f + '_' + ROLE_IDS[i], job = FACTIONS[f].jobs.split(' ')[i];
    UNITS[id] = { id, name, faction: f, job, role: JOBS[job].role };
  });
  // more: personagens alem dos quatro primeiros, cada um com [id, nome, funcao].
  for (const f of Object.keys(FACTIONS)) for (const [k, name, job] of FACTIONS[f].more || []) UNITS[f + '_' + k] = { id: f + '_' + k, name, faction: f, job, role: JOBS[job].role };

  // costs: custo de 1 a 5, na ordem em que os personagens aparecem acima. Quanto mais caro, mais forte e mais raro na loja.
  for (const f of Object.keys(FACTIONS)) Object.values(UNITS).filter(u => u.faction === f).forEach((u, i) => { u.cost = +FACTIONS[f].costs.split(' ')[i]; });
  // Preco e forca de cada custo; chance (%) de cada custo aparecer na loja em cada nivel do exercito.
  const PRICE = [10, 20, 30, 40, 50], MIGHT = [1, 1.13, 1.28, 1.45, 1.65];
  const ODDS = [[100, 0, 0, 0, 0], [80, 20, 0, 0, 0], [60, 30, 10, 0, 0], [42, 33, 22, 3, 0], [28, 33, 28, 11, 0], [18, 27, 32, 20, 3], [12, 20, 30, 27, 11]];

  // Textos gerados a partir dos valores reais. O '%' marca valores percentuais.
  const MODS = {
    dmg: '% de dano', hp: '% de vida', aspd: '% de velocidade de ataque', crit: '% de chance de crítico',
    critd: '% de dano crítico', armor: '% de redução de dano', dodge: '% de esquiva', leech: '% de roubo de vida',
    regen: '% da vida recuperada por segundo', gold: '% de ouro', splash: '% de chance de explosão',
    revive: '% de chance de reviver uma vez', thorns: '% do dano devolvido', luck: '% de sorte',
    boss: '% de dano contra chefes', recruit: '% de chance de o inimigo morto levantar do seu lado, com metade da vida',
    execute: '% de vida: abaixo disso, o inimigo é executado', chaos: '% de dano por facção diferente',
    shield: '% de vida como escudo inicial', slow: '% de lentidão nos inimigos', weak: '% de vida retirada dos inimigos',
    greed: '% de dano a cada 100 de ouro guardado', solo: '% de dano por vaga livre no exército',
    clones: ' clone(s) no início da batalha', cap: ' vaga(s) no exército',
    scout: ' inimigo(s) a mais para ver e escolher antes de cada luta',
    r_tank: '% de dano e vida dos Guardiões', r_melee: '% de dano e vida dos Duelistas e Assassinos',
    r_ranged: '% de dano e vida dos Atiradores', r_special: '% de dano e vida dos Devastadores e Curandeiros',
  };
  for (const f of Object.keys(FACTIONS)) { MODS['f_' + f] = '% de dano e vida: ' + FACTIONS[f].name; MODS['e_' + f] = ' tropa(s) a mais na conta da facção ' + FACTIONS[f].name; }
  // Funcoes: j_ fortalece quem a exerce, n_ conta como mais uma tropa, p_ aumenta o efeito dela.
  for (const j of Object.keys(JOBS)) { MODS['j_' + j] = '% de dano e vida dos ' + JOBS[j].many; MODS['n_' + j] = ' tropa(s) a mais na conta dos ' + JOBS[j].many; }
  for (const j of ['guard', 'duel', 'blast', 'heal']) MODS['p_' + j] = '% de efeito da função dos ' + JOBS[j].many;
  MODS.mix = '% de dano e vida por função diferente no exército'; MODS.rank = '% de dano e vida por nível de função ativo';

  const B = (id, name, r, mods, extra) => Object.assign({ id, name, r, mods, tags: Object.keys(mods || {}) }, extra);
  const BLESSINGS = [
    B('furia', 'Fúria Antiga', 0, { dmg: 0.12 }), B('vigor', 'Vigor de Ferro', 0, { hp: 0.14 }),
    B('ritmo', 'Tambores de Guerra', 0, { aspd: 0.10 }), B('olho', 'Olho Afiado', 0, { crit: 0.07 }),
    B('casca', 'Casca Grossa', 0, { armor: 0.05 }), B('pe', 'Pé Leve', 0, { dodge: 0.05 }),
    B('moeda', 'Moeda da Sorte', 0, { gold: 0.20, luck: 0.06 }),
    B('muralha', 'Voto da Muralha', 1, { r_tank: 0.35 }), B('lamina', 'Voto da Lâmina', 1, { r_melee: 0.3 }),
    B('mira', 'Voto da Mira', 1, { r_ranged: 0.4, crit: 0.05 }), B('segredo', 'Voto do Segredo', 1, { r_special: 0.35 }),
    B('sede', 'Sede de Batalha', 1, { leech: 0.06 }), B('espinhos', 'Coroa de Espinhos', 1, { thorns: 0.18 }),
    B('fonte', 'Fonte Escondida', 1, { regen: 0.009 }), B('caca', 'Caçador de Gigantes', 1, { boss: 0.40 }),
    B('estouro', 'Faísca Instável', 1, { splash: 0.12 }), B('lama', 'Campo de Lama', 1, { slow: 0.10 }),
    B('labia', 'Lábia de General', 2, { recruit: 0.08 }), B('caos', 'Bandeira Remendada', 2, { chaos: 0.08 }),
    B('segunda', 'Segunda Chance', 2, { revive: 0.18 }), B('carrasco', 'Marca do Carrasco', 2, { execute: 0.09 }),
    B('bolha', 'Bolha Sagrada', 2, { shield: 0.25 }), B('maldicao', 'Maldição do Mapa', 2, { weak: 0.10 }),
    B('avareza', 'Cofre Sussurrante', 2, { greed: 0.10, gold: 0.15 }), B('poucos', 'Poucos e Terríveis', 2, { solo: 0.06 }),
    B('batedores', 'Batedores da Legião', 2, { scout: 2 }, { once: 1 }),
    B('gemeos', 'Espelho Rachado', 3, { clones: 2 }), B('tempestade', 'Tempestade Mental', 3, { aspd: 0.25, splash: 0.12 }),
    B('colosso', 'Sangue de Colosso', 3, { hp: 0.45, thorns: 0.12 }), B('assassino', 'Instinto Assassino', 3, { crit: 0.18, critd: 0.45 }),
    B('quartel', 'Quartel Infinito', 3, { cap: 2, hp: 0.15 }),
    B('eclipse', 'Eclipse Total', 4, { dmg: 0.55, leech: 0.10 }), B('imortal', 'Contrato Imortal', 4, { revive: 0.45, regen: 0.012 }),
    B('milagre', 'Mil Exércitos', 4, { chaos: 0.20, clones: 2 }),
    B('dado', 'O Dado do Criador', 5, { dmg: 0.7, hp: 0.7, luck: 0.8, clones: 3 }),
    // Conversam com as funcoes e as faccoes. Os que trazem pack so saem com a Gloria que os libera.
    B('bfluva', 'Luva na Cara', 0, { j_duel: 0.28 }, { tags: ["melee"] }),
    B('bfvento', 'Vento a Favor', 0, { j_shot: 0.35, crit: 0.04 }, { tags: ["ranged"] }),
    B('bfpanela', 'Tampa de Panela Sagrada', 1, { n_guard: 1, j_guard: 0.12, shield: 0.12 }, { tags: ["tank"], once: 1 }),
    B('bfcapuz', 'Capuz Emprestado', 1, { n_assa: 1, j_assa: 0.1, crit: 0.08 }, { tags: ["melee"], once: 1 }),
    B('bfpavio', 'Pavio Curto', 1, { n_blast: 1, p_blast: 0.3, splash: 0.06 }, { tags: ["special"], once: 1 }),
    B('bfmeiodia', 'Duelo ao Meio-dia', 2, { n_duel: 1, j_duel: 0.25, p_duel: 0.5 }, { tags: ["melee"], once: 1 }),
    B('bfcarta', 'Flecha com Endereço', 2, { n_shot: 1, j_shot: 0.4, crit: 0.06, boss: 0.2 }, { tags: ["ranged"], once: 1 }),
    B('bfcha', 'Chá Milagroso da Vovó', 2, { n_heal: 1, p_heal: 0.25, regen: 0.004 }, { tags: ["special"], once: 1 }),
    B('bfsalada', 'Tripulação Variada', 2, { mix: 0.02 }),
    B('bffalange', 'Falange Teimosa', 3, { j_guard: 0.5, p_guard: 0.5, shield: 0.15 }, { tags: ["tank"] }),
    B('bfviu', 'Ninguém Viu Nada', 3, { j_assa: 0.5, crit: 0.14, critd: 0.35 }, { tags: ["melee"] }),
    B('bfoficio', 'Cada Um no Seu Ofício', 4, { rank: 0.15, mix: 0.02 }),
    B('bxmarmita', 'Marmita Coletiva', 0, { mix: 0.015 }),
    B('bxexcursao', 'Excursão Bagunçada', 1, { chaos: 0.025, mix: 0.015 }),
    B('bxcastelo', 'Juramento do Castelo', 2, { e_medieval: 1, n_guard: 1, p_guard: 0.3 }, { once: 1 }),
    B('bxestrondo', 'Aula de Estrondo Básico', 2, { e_arcano: 1, n_blast: 1, p_blast: 0.25 }, { once: 1 }),
    B('bxacademia', 'Academia das Bandeiras', 3, { rank: 0.09, chaos: 0.07 }),
    B('bxassembleia', 'Assembleia dos Povos', 4, { chaos: 0.08, mix: 0.05, rank: 0.05 }),
    B('gpmuro', 'Daqui Ninguém Passa', 2, { j_guard: 0.75, j_heal: 0.75, dmg: -0.15 }, { pack: "juras" }),
    B('gpfaca', 'Facada com Honra', 2, { j_duel: 0.75, j_assa: 0.75, hp: -0.15 }, { pack: "juras" }),
    B('gpmira', 'Dedo Nervoso', 3, { j_shot: 1.1, crit: 0.12, hp: -0.2 }, { pack: "juras" }),
    B('gpbum', 'Estopim Impaciente', 3, { j_blast: 1.1, p_blast: 0.3, aspd: -0.12 }, { pack: "juras" }),
    B('gpsangue', 'Uma Só Bandeira', 3, { dmg: 0.6, hp: 0.4, chaos: -0.12 }, { pack: "bandeiras" }),
    B('gpbabel', 'Babel em Marcha', 2, { chaos: 0.16, hp: -0.2 }, { pack: "bandeiras" }),
    B('gpoficio', 'Mestres de Guilda', 3, { rank: 0.25, mix: -0.05 }, { pack: "bandeiras" }),
    B('gpfaztudo', 'Sindicato dos Faz-Tudo', 3, { mix: 0.1, rank: -0.12 }, { pack: "bandeiras" }),
    // Pacote desbloqueavel: ganhos grandes com um preco.
    B('vidro', 'Exército de Vidro', 2, { dmg: 0.55, hp: -0.22 }, { pack: 1 }),
    B('chumbo', 'Botas de Chumbo', 2, { hp: 0.6, aspd: -0.15 }, { pack: 1 }),
    B('fome', 'Fome sem Fim', 3, { leech: 0.18, regen: -0.006 }, { pack: 1 }),
    B('miseria', 'Voto de Miséria', 2, { dmg: 0.4, hp: 0.2, gold: -0.5 }, { pack: 1 }),
    B('azar', 'Pacto do Azarado', 4, { dmg: 0.9, crit: 0.2, luck: -0.6 }, { pack: 1 }),
  ];
  for (const f of Object.keys(FACTIONS)) {
    if (FACTIONS[f].hidden) continue;
    BLESSINGS.push(B('pacto_' + f, 'Pacto: ' + FACTIONS[f].name, 1, { ['f_' + f]: 0.32 }, { faction: f, tags: [f] }));
    BLESSINGS.push(B('selo_' + f, 'Selo: ' + FACTIONS[f].name, 2, { ['e_' + f]: 1, ['f_' + f]: 0.05 }, { faction: f, tags: [f], once: 1 }));
    BLESSINGS.push(B('portal_' + f, 'Portal: ' + FACTIONS[f].name, 3, { ['f_' + f]: 0.25 }, { faction: f, tags: [f], convert: f }));
  }

  // src: qual inimigo pode deixar cair esta reliquia.
  const R = (id, name, src, r, mods) => ({ id, name, src, r, mods, tags: Object.keys(mods) });
  const RELICS = [
    R('brasao', 'Brasão Amassado', 'reino', 0, { armor: 0.06 }), R('coroa', 'Coroa Emprestada', 'reino', 1, { hp: 0.18, gold: 0.1 }),
    R('estandarte', 'Estandarte Real', 'reino', 2, { dmg: 0.15, hp: 0.15 }), R('trono', 'Trono Dobrável', 'reino', 3, { cap: 1, armor: 0.1 }),
    R('excalibur', 'Espada na Pedra (com a pedra)', 'reino', 4, { r_melee: 0.9, crit: 0.12 }),
    R('presa', 'Presa Lascada', 'monstro', 0, { dmg: 0.13 }), R('escama', 'Escama Quente', 'monstro', 1, { thorns: 0.15, armor: 0.04 }),
    R('coracao', 'Coração Ainda Batendo', 'monstro', 2, { regen: 0.012, hp: 0.12 }), R('ovo', 'Ovo Suspeito', 'monstro', 3, { clones: 2, luck: 0.1 }),
    R('hidra', 'Cabeça Extra de Hidra', 'monstro', 4, { revive: 0.35, aspd: 0.25 }),
    R('gazua', 'Gazua Torta', 'bandido', 0, { gold: 0.25 }), R('mascara', 'Máscara Furada', 'bandido', 1, { dodge: 0.08 }),
    R('mapa', 'Mapa de Alguém', 'bandido', 2, { luck: 0.35 }), R('saco', 'Saco sem Fundo', 'bandido', 3, { greed: 0.18, gold: 0.3 }),
    R('mao', 'Mão Invisível', 'bandido', 4, { recruit: 0.16, dodge: 0.12 }),
    R('contrato', 'Contrato Manchado', 'mercenario', 0, { crit: 0.08 }), R('polvora', 'Pólvora Úmida', 'mercenario', 1, { splash: 0.12 }),
    R('luneta', 'Luneta Dupla', 'mercenario', 2, { r_ranged: 0.45 }), R('bala', 'Bala com seu Nome', 'mercenario', 3, { execute: 0.11, critd: 0.3 }),
    R('relogio', 'Relógio Adiantado', 'mercenario', 4, { aspd: 0.55 }),
    R('vela', 'Vela que Não Apaga', 'cultista', 0, { shield: 0.10 }), R('livro', 'Livro sem Capa', 'cultista', 1, { r_special: 0.3 }),
    R('olho3', 'Terceiro Olho de Vidro', 'cultista', 2, { slow: 0.12, luck: 0.12 }), R('boneco', 'Boneco do Inimigo', 'cultista', 3, { weak: 0.16 }),
    R('estrela', 'Estrela Engarrafada', 'cultista', 4, { splash: 0.35, dmg: 0.25 }),
    R('chave', 'Chave da Próxima Era', 'chefe', 3, { dmg: 0.25, boss: 0.4 }), R('semente', 'Semente do Mundo', 'chefe', 3, { hp: 0.35, regen: 0.01 }),
    R('sino', 'Sino do Fim', 'chefe', 4, { slow: 0.22, weak: 0.15 }), R('infinito', 'Moeda de Três Lados', 'chefe', 5, { luck: 1, chaos: 0.25, gold: 0.5 }),
    // Conversam com as funcoes e as faccoes.
    R('rfporta', 'Porta Arrancada do Castelo', 'reino', 1, { n_guard: 1, j_guard: 0.15, p_guard: 0.2 }),
    R('rfluva', 'Luva do Desafio', 'reino', 3, { n_duel: 1, j_duel: 0.5, p_duel: 0.4, hp: 0.1 }),
    R('rfgarra', 'Garra de Estimação', 'monstro', 0, { j_assa: 0.2 }),
    R('rfpapo', 'Papo de Dragão', 'monstro', 2, { j_blast: 0.35, p_blast: 0.2, dmg: 0.1 }),
    R('rfcapuz', 'Gorro sem Rosto', 'bandido', 1, { n_assa: 1, j_assa: 0.25 }),
    R('rffunda', 'Estilingue de Ouro', 'bandido', 2, { j_shot: 0.35, gold: 0.2, crit: 0.06 }),
    R('rfmedalha', 'Medalha de Tiro ao Pato', 'mercenario', 0, { n_shot: 1, j_shot: 0.12, crit: 0.04 }),
    R('rfbarril', 'Barril de Pólvora Seca', 'mercenario', 3, { n_blast: 1, j_blast: 0.35, p_blast: 0.25, dmg: 0.15 }),
    R('rfcha', 'Xícara da Seita', 'cultista', 0, { p_heal: 0.1, hp: 0.07 }),
    R('rfincenso', 'Incenso Milagroso', 'cultista', 2, { n_heal: 1, j_heal: 0.1, hp: 0.12 }),
    R('rfmesa', 'Távola Redonda de Bolso', 'chefe', 3, { mix: 0.05 }),
    R('rfcanivete', 'Canivete de Todos os Ofícios', 'chefe', 4, { rank: 0.1, mix: 0.04 }),
    R('rxcoleira', 'Coleira que Ninguém Pôs', 'monstro', 1, { e_fera: 1, n_assa: 1, dmg: 0.05 }),
    R('rxescala', 'Escala de Plantão', 'mercenario', 2, { rank: 0.08, mix: 0.01 }),
    R('rxvitral', 'Vitral do Além', 'cultista', 3, { e_morto: 1, n_heal: 1, p_heal: 0.3, shield: 0.12 }),
    R('rxmesa', 'Mesa Redonda Quadrada', 'chefe', 4, { mix: 0.06, chaos: 0.05 }),
  ];

  // Beneficio sorteado no inicio de cada partida. As tropas sao sempre tres personagens aleatorios; stars: estrelas de cada um; so a Dupla Lendaria usa, e nao da mais nada.
  const O = (id, name, r, text, mods, extra) => Object.assign({ id, name, r, text, mods: mods || {} }, extra);
  const ORIGINS = [
    O('recruta', 'Recrutas Atrasados', 0, 'Chegaram tarde, mas acharam uma relíquia no caminho.', {}, { relics: 1 }),
    O('heranca', 'Herança do Tio', 0, 'Pouca tropa, bolso cheio.', { gold: 0.2 }, { gold: 45 }),
    O('ferreiro', 'Amigo do Ferreiro', 0, 'Todo mundo ganhou armadura.', { armor: 0.08 }),
    O('padeiro', 'Exército do Padeiro', 0, 'Bem alimentados e bem dispostos.', { hp: 0.25 }),
    O('torcida', 'Torcida Organizada', 0, 'Barulhentos e rápidos.', { aspd: 0.18 }),
    O('mistura', 'Ônibus Errado', 0, 'Soldados que nunca se viram.', { chaos: 0.06 }),
    O('pontaria', 'Clube de Tiro', 1, 'Os atiradores treinaram o mês inteiro.', { r_ranged: 0.3 }),
    O('parede', 'Parede Humana', 1, 'Os guardiões não arredam o pé.', { r_tank: 0.4, thorns: 0.15 }),
    O('trevo', 'Trevo de Cinco Folhas', 1, 'O destino gosta de você.', { luck: 0.5 }),
    O('golpistas', 'Bando de Golpistas', 1, 'Convencem o inimigo a trocar de lado.', { recruit: 0.08, gold: 0.2 }),
    O('vampiros', 'Plantão Noturno', 1, 'Eles não bebem café.', { leech: 0.10 }),
    O('dupla', 'Dupla Lendária', 2, 'Dois veteranos valem por muitos.', {}, { stars: [2, 2, 1] }),
    O('espelhos', 'Sala de Espelhos', 2, 'Qual deles é o verdadeiro?', { clones: 2 }),
    O('bomba', 'Manual de Explosivos', 2, 'A página de segurança foi arrancada.', { splash: 0.25 }),
    O('fenix', 'Pena de Fênix', 2, 'Morrer é só uma etapa.', { revive: 0.30 }),
    O('relicario', 'Mochila Misteriosa', 2, 'Começa com duas relíquias.', {}, { relics: 2 }),
    O('general', 'General Invencível', 3, 'Apanha, levanta e continua mandando.', { hp: 0.3, regen: 0.015 }),
    O('viajantes', 'Viajantes do Tempo', 3, 'Passado e futuro no mesmo pelotão.', { aspd: 0.2, armor: 0.1 }),
    O('tesouro', 'Dragão Falido', 3, 'Vendeu o tesouro para você.', { greed: 0.15 }, { gold: 160 }),
    O('escolhido', 'O Escolhido', 4, 'A profecia finalmente acertou.', { dmg: 0.4, hp: 0.4, luck: 0.3 }),
    O('erro', 'Erro na Realidade', 5, 'Isto não deveria estar aqui.', { clones: 3, chaos: 0.2, luck: 1 }, { relics: 1 }),
  ];

  // hp/dmg/n multiplicam a forca; pick define os tipos de recompensa oferecidos (unit so vale na marcha de quem comeca adiantado).
  const ENEMIES = {
    reino: { name: 'Reino', hp: 1, dmg: 1, n: 1, mods: { armor: 0.12 }, gold: 1, pick: { unit: 6, blessing: 2, relic: 1 }, reward: 'Mais bênçãos', trait: 'Armadura pesada',
      places: ['Reino de Valdória', 'Forte do Rei Sem Sono', 'Ducado de Pedra Alta', 'Castelo dos Três Portões'], units: ['Guarda Real', 'Cavaleiro Real', 'Besteiro', 'Mago da Corte'], boss: 'Rei Teimoso' },
    monstro: { name: 'Monstros', hp: 2, dmg: 1.45, n: 0.55, mods: {}, gold: 0.8, pick: { unit: 2, blessing: 3, relic: 5 }, reward: 'Mais relíquias', trait: 'Poucos e enormes',
      places: ['Toca do Rosnado', 'Pântano Mastigador', 'Ninho das Alturas', 'Caverna sem Eco'], units: ['Trogue', 'Garrão', 'Espinhoso', 'Olho Errante'], boss: 'Mãe dos Monstros' },
    bandido: { name: 'Bandidos', hp: 0.75, dmg: 0.8, n: 1.45, mods: { dodge: 0.08 }, gold: 1.8, pick: { unit: 3, blessing: 4, relic: 2 }, reward: 'Muito ouro', trait: 'Muitos e ariscos',
      places: ['Estrada do Pedágio Falso', 'Bando da Faca Cega', 'Acampamento Escondido', 'Beco dos Cochichos'], units: ['Capanga', 'Gatuno', 'Estilingueiro', 'Bombista'], boss: 'Barão do Assalto' },
    mercenario: { name: 'Mercenários', hp: 0.95, dmg: 1.15, n: 0.95, mods: { crit: 0.15 }, gold: 1.3, pick: { unit: 5, blessing: 1, relic: 3 }, reward: 'Relíquias e ouro', trait: 'Golpes críticos',
      places: ['Companhia do Corvo', 'Lanças de Aluguel', 'Legião do Troco', 'Os Sem-Bandeira'], units: ['Brutamontes', 'Duelista', 'Franco-atirador', 'Artilheiro'], boss: 'Capitã Dez Contratos' },
    cultista: { name: 'Cultistas', hp: 0.85, dmg: 1, n: 1.1, mods: { regen: 0.012, splash: 0.1 }, gold: 0.9, pick: { unit: 1, blessing: 7, relic: 1 }, reward: 'Bênçãos mais raras', trait: 'Curam e explodem',
      places: ['Templo Virado', 'Círculo da Lua Torta', 'Ordem do Sussurro', 'Altar das Mil Velas'], units: ['Devoto', 'Flagelante', 'Lançador de Velas', 'Oráculo'], boss: 'Voz do Abismo' },
  };

  const UPGRADES = {
    ouro: { name: 'Cofre Inicial', text: '+15 de ouro no começo', cost: 8, max: 5, give: { gold: 15 } },
    sorte: { name: 'Bom Presságio', text: '+6% de sorte', cost: 10, max: 5, mods: { luck: 0.06 } },
    treino: { name: 'Quartel Antigo', text: '+3% de dano e vida', cost: 10, max: 8, mods: { dmg: 0.03, hp: 0.03 } },
    vagas: { name: 'Acampamento Maior', text: '+4 de experiência e +10 de ouro inicial', cost: 20, max: 3, give: { xp: 4, gold: 10 } },
    rerolar: { name: 'Dado Viciado', text: '+2 rolagens grátis e +3% de sorte', cost: 12, max: 3, mods: { luck: 0.03 }, give: { rolls: 2 } },
    proibidas: { name: 'Bênçãos Proibidas', text: 'Libera 5 bênçãos fortes que cobram um preço', cost: 45, max: 1 },
    ggbencao: { name: 'Padrinho Celestial', text: 'Começa com 1 bênção comum', cost: 40, max: 1, give: { bless: 1 } },
    ggreliquia: { name: 'Herança da Vovó', text: 'Começa com 1 relíquia comum', cost: 40, max: 1, give: { relic: 1 } },
    ggrevive: { name: 'Teimosia Heroica', text: '+2,5% de chance de reviver uma vez', cost: 15, max: 5, mods: { revive: 0.025 } },
    ggchefe: { name: 'Derruba-Chefões', text: '+15% contra chefes e +1% de vida', cost: 10, max: 5, mods: { boss: 0.15, hp: 0.01 } },
    ggsoldo: { name: 'Soldo em Dia', text: '+5% de ouro por batalha', cost: 12, max: 5, mods: { gold: 0.05 } },
    ggvampiro: { name: 'Lâmina Sedenta', text: '+1,5% de roubo de vida', cost: 15, max: 3, mods: { leech: 0.015 } },
    ggpraga: { name: 'Sopa Estragada', text: 'Inimigos com 2% menos vida', cost: 15, max: 5, mods: { weak: 0.02 } },
    ggbatedor: { name: 'Mapa do Batedor', text: 'Escolha entre 2 inimigos, +10% de ouro', cost: 40, max: 1, mods: { scout: 1, gold: 0.1 } },
    ggespelho: { name: 'Sósia Contratado', text: '1 clone no início da batalha', cost: 60, max: 1, mods: { clones: 1 } },
    ggescudo: { name: 'Café Reforçado', text: '+3% da vida como escudo inicial', cost: 12, max: 5, mods: { shield: 0.03 } },
    gfguarda: { name: 'Escola de Porteiros', text: 'Guardiões +10% e escudo 8% maior', cost: 15, max: 3, mods: { j_guard: 0.1, p_guard: 0.08 }, job: 1 },
    gfduelo: { name: 'Clube da Revanche', text: 'Duelistas +10% e embalo 8% maior', cost: 15, max: 3, mods: { j_duel: 0.1, p_duel: 0.08 }, job: 1 },
    gfsombra: { name: 'Curso de Sumiço', text: 'Assassinos +10%; todos: crítico +1,5%', cost: 15, max: 3, mods: { j_assa: 0.1, crit: 0.015 }, job: 1 },
    gfalvo: { name: 'Estande de Tiro', text: 'Atiradores +10%; todos: chefes +5%', cost: 15, max: 3, mods: { j_shot: 0.1, boss: 0.05 }, job: 1 },
    gfestrondo: { name: 'Oficina do Estrondo', text: 'Devastadores +10% e explosão 8% maior', cost: 15, max: 3, mods: { j_blast: 0.1, p_blast: 0.08 }, job: 1 },
    gfcura: { name: 'Posto de Curativos', text: 'Curandeiros +10% e cura 8% maior', cost: 15, max: 3, mods: { j_heal: 0.1, p_heal: 0.08 }, job: 1 },
    gfmistura: { name: 'Mesa Compartilhada', text: '+2% de dano e vida por função diferente', cost: 30, max: 3, mods: { mix: 0.02 }, job: 1 },
    gfpatente: { name: 'Parede de Medalhas', text: '+3% de dano e vida por nível de função', cost: 25, max: 3, mods: { rank: 0.03 }, job: 1 },
    gfjuras: { name: 'Juramentos de Ofício', text: 'Libera 4 bênçãos de função com um preço', cost: 60, max: 1, pack: 'juras', job: 1 },
    gfbandeiras: { name: 'Bandeiras Radicais', text: 'Libera 4 bênçãos de união com um preço', cost: 60, max: 1, pack: 'bandeiras', job: 1 },
  };

  // Cor das estrelas pela forca da tropa, de 1 a 6: bronze, prata, ouro, ametista, diamante e rubi.
  const STAR_COLORS = ['#dd8a4e', '#dbe6ec', '#ffd34d', '#c07bff', '#4fe3ff', '#ff4d5e'];
  root.RLData = { PRICE, MIGHT, ODDS, STAR_COLORS, RARITIES, ROLES, JOBS, FACTIONS, UNITS, MODS, BLESSINGS, RELICS, ORIGINS, ENEMIES, UPGRADES, ROLE_IDS };
  if (typeof module !== 'undefined') module.exports = root.RLData;
})(typeof globalThis !== 'undefined' ? globalThis : this);
