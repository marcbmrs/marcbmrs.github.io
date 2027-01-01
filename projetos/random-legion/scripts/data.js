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
    tank: { name: 'Defensor', hp: 420, dmg: 7, cd: 1.2, range: 20, speed: 36, price: 12 },
    melee: { name: 'Guerreiro', hp: 250, dmg: 13, cd: 0.95, range: 20, speed: 46, price: 12 },
    ranged: { name: 'Atirador', hp: 155, dmg: 12, cd: 1.15, range: 135, speed: 36, price: 14 },
    special: { name: 'Especialista', hp: 195, dmg: 22, cd: 1.9, range: 105, speed: 34, price: 18, area: 30 },
  };

  // trait: bonus por nivel de sinergia (niveis alcancados com 2, 4, 6 e 8 tropas).
  const FACTIONS = {
    medieval: { name: 'Medieval', trait: { armor: 0.07 }, units: ['Escudeiro', 'Cavaleiro', 'Arqueira', 'Catapulteiro'] },
    futurista: { name: 'Futurista', trait: { aspd: 0.13 }, units: ['Androide de Escudo', 'Lâmina Laser', 'Fuzileiro de Plasma', 'Drone Orbital'] },
    arcano: { name: 'Arcano', trait: { splash: 0.10 }, units: ['Golem Rúnico', 'Espadachim Arcano', 'Aprendiz de Mago', 'Arquimago'] },
    morto: { name: 'Mortos-vivos', trait: { revive: 0.12 }, units: ['Zumbi Couraçado', 'Esqueleto', 'Arqueiro de Ossos', 'Necromante'] },
    fera: { name: 'Feras', trait: { crit: 0.09, critd: 0.1 }, units: ['Urso Blindado', 'Lobo Alfa', 'Porco-espinho', 'Xamã Coruja'] },
    pirata: { name: 'Piratas', lock: 25, trait: { gold: 0.18, dmg: 0.05 }, units: ['Contramestre', 'Bucaneira', 'Mosqueteiro', 'Canhoneiro'] },
    ninja: { name: 'Ninjas', lock: 40, trait: { dodge: 0.09 }, units: ['Guardião de Fumaça', 'Ninja da Lua', 'Lançador de Shuriken', 'Mestre das Bombas'] },
    demonio: { name: 'Demônios', lock: 60, trait: { leech: 0.06, dmg: 0.05 }, units: ['Bruto Infernal', 'Diabrete', 'Cuspidor de Fogo', 'Súcubo de Guerra'] },
    celestial: { name: 'Celestiais', lock: 80, trait: { regen: 0.007, shield: 0.05 }, units: ['Guardião Solar', 'Anjo de Lança', 'Querubim Arqueiro', 'Serafim'] },
    slime: { name: 'Slimes', lock: 100, trait: { clones: 1, hp: 0.05 }, units: ['Slime Gigante', 'Slime Dentuço', 'Slime Cuspidor', 'Slime Prisma'] },
    // So entra no exercito quando um inimigo muda de lado.
    renegado: { name: 'Renegados', hidden: true, trait: { dmg: 0.10, gold: 0.05 }, units: ['Desertor do Reino', 'Bandido Arrependido', 'Mercenária Leal', 'Cultista Confuso'] },
  };
  const ROLE_IDS = Object.keys(ROLES);
  const UNITS = {};
  for (const f of Object.keys(FACTIONS)) FACTIONS[f].units.forEach((name, i) => {
    const id = f + '_' + ROLE_IDS[i];
    UNITS[id] = { id, name, faction: f, role: ROLE_IDS[i] };
  });

  // Textos gerados a partir dos valores reais. O '%' marca valores percentuais.
  const MODS = {
    dmg: '% de dano', hp: '% de vida', aspd: '% de velocidade de ataque', crit: '% de chance de crítico',
    critd: '% de dano crítico', armor: '% de redução de dano', dodge: '% de esquiva', leech: '% de roubo de vida',
    regen: '% da vida recuperada por segundo', gold: '% de ouro', splash: '% de chance de explosão',
    revive: '% de chance de reviver uma vez', thorns: '% do dano devolvido', luck: '% de sorte',
    boss: '% de dano contra chefes', recruit: '% de chance de um inimigo morto virar soldado',
    execute: '% de vida: abaixo disso, o inimigo é executado', chaos: '% de dano por facção diferente',
    shield: '% de vida como escudo inicial', slow: '% de lentidão nos inimigos', weak: '% de vida retirada dos inimigos',
    greed: '% de dano a cada 100 de ouro guardado', solo: '% de dano por vaga livre no exército',
    clones: ' clone(s) no início da batalha', cap: ' vaga(s) no exército',
    scout: ' inimigo(s) a mais para ver e escolher antes de cada luta',
    r_tank: '% de dano e vida dos Defensores', r_melee: '% de dano e vida dos Guerreiros',
    r_ranged: '% de dano e vida dos Atiradores', r_special: '% de dano e vida dos Especialistas',
  };
  for (const f of Object.keys(FACTIONS)) MODS['f_' + f] = '% de dano e vida: ' + FACTIONS[f].name;

  const B = (id, name, r, mods, extra) => Object.assign({ id, name, r, mods, tags: Object.keys(mods || {}) }, extra);
  const BLESSINGS = [
    B('furia', 'Fúria Antiga', 0, { dmg: 0.12 }), B('vigor', 'Vigor de Ferro', 0, { hp: 0.14 }),
    B('ritmo', 'Tambores de Guerra', 0, { aspd: 0.10 }), B('olho', 'Olho Afiado', 0, { crit: 0.07 }),
    B('casca', 'Casca Grossa', 0, { armor: 0.05 }), B('pe', 'Pé Leve', 0, { dodge: 0.05 }),
    B('moeda', 'Moeda da Sorte', 0, { gold: 0.20, luck: 0.06 }),
    B('muralha', 'Voto da Muralha', 1, { r_tank: 0.35 }), B('lamina', 'Voto da Lâmina', 1, { r_melee: 0.35 }),
    B('mira', 'Voto da Mira', 1, { r_ranged: 0.35 }), B('segredo', 'Voto do Segredo', 1, { r_special: 0.35 }),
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
    B('quartel', 'Quartel Infinito', 3, { cap: 3, hp: 0.12 }),
    B('eclipse', 'Eclipse Total', 4, { dmg: 0.55, leech: 0.10 }), B('imortal', 'Contrato Imortal', 4, { revive: 0.45, regen: 0.012 }),
    B('milagre', 'Mil Exércitos', 4, { chaos: 0.20, clones: 2 }),
    B('dado', 'O Dado do Criador', 5, { dmg: 0.7, hp: 0.7, luck: 0.8, clones: 3 }),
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
    BLESSINGS.push(B('portal_' + f, 'Portal: ' + FACTIONS[f].name, 3, { ['f_' + f]: 0.25 }, { faction: f, tags: [f], convert: f }));
  }

  // src: qual inimigo pode deixar cair esta reliquia.
  const R = (id, name, src, r, mods) => ({ id, name, src, r, mods, tags: Object.keys(mods) });
  const RELICS = [
    R('brasao', 'Brasão Amassado', 'reino', 0, { armor: 0.06 }), R('coroa', 'Coroa Emprestada', 'reino', 1, { hp: 0.18, gold: 0.1 }),
    R('estandarte', 'Estandarte Real', 'reino', 2, { dmg: 0.15, hp: 0.15 }), R('trono', 'Trono Dobrável', 'reino', 3, { cap: 2, armor: 0.08 }),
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
  ];

  // Sorteada no inicio de cada partida. units: faccao[:quantidade]; '*' = aleatoria.
  const O = (id, name, r, text, mods, extra) => Object.assign({ id, name, r, text, mods: mods || {}, units: ['*:4'] }, extra);
  const ORIGINS = [
    O('recruta', 'Recrutas Atrasados', 0, 'Chegaram tarde, mas chegaram em maior número.', {}, { units: ['*:5'] }),
    O('heranca', 'Herança do Tio', 0, 'Pouca tropa, bolso cheio.', { gold: 0.2 }, { units: ['*:3'], gold: 45 }),
    O('ferreiro', 'Amigo do Ferreiro', 0, 'Todo mundo ganhou armadura.', { armor: 0.08 }),
    O('padeiro', 'Exército do Padeiro', 0, 'Bem alimentados e bem dispostos.', { hp: 0.25 }),
    O('torcida', 'Torcida Organizada', 0, 'Barulhentos e rápidos.', { aspd: 0.18 }),
    O('mistura', 'Ônibus Errado', 0, 'Cinco soldados que nunca se viram.', { chaos: 0.06 }, { units: ['*:1', '*:1', '*:1', '*:1', '*:1'] }),
    O('pontaria', 'Clube de Tiro', 1, 'Só atiradores.', { r_ranged: 0.3 }, { role: 'ranged' }),
    O('parede', 'Parede Humana', 1, 'Só defensores.', { r_tank: 0.4, thorns: 0.15 }, { role: 'tank', units: ['*:5'] }),
    O('trevo', 'Trevo de Cinco Folhas', 1, 'O destino gosta de você.', { luck: 0.5 }),
    O('golpistas', 'Bando de Golpistas', 1, 'Convencem o inimigo a trocar de lado.', { recruit: 0.08, gold: 0.2 }),
    O('vampiros', 'Plantão Noturno', 1, 'Eles não bebem café.', { leech: 0.10 }),
    O('dupla', 'Dupla Lendária', 2, 'Dois veteranos valem por muitos.', { solo: 0.05 }, { units: ['*:2'], star: 2 }),
    O('espelhos', 'Sala de Espelhos', 2, 'Qual deles é o verdadeiro?', { clones: 2 }),
    O('bomba', 'Manual de Explosivos', 2, 'A página de segurança foi arrancada.', { splash: 0.25 }),
    O('fenix', 'Pena de Fênix', 2, 'Morrer é só uma etapa.', { revive: 0.30 }),
    O('relicario', 'Mochila Misteriosa', 2, 'Começa com duas relíquias.', {}, { relics: 2 }),
    O('general', 'General Invencível', 3, 'Um único herói de três estrelas.', { solo: 0.05, regen: 0.01 }, { units: ['*:1'], star: 3 }),
    O('viajantes', 'Viajantes do Tempo', 3, 'Passado e futuro no mesmo pelotão.', { aspd: 0.2, armor: 0.1 }, { units: ['medieval:3', 'futurista:3'] }),
    O('tesouro', 'Dragão Falido', 3, 'Vendeu o tesouro para você.', { greed: 0.15 }, { gold: 160 }),
    O('escolhido', 'O Escolhido', 4, 'A profecia finalmente acertou.', { dmg: 0.4, hp: 0.4, luck: 0.3 }, { units: ['*:5'] }),
    O('erro', 'Erro na Realidade', 5, 'Isto não deveria estar aqui.', { clones: 3, chaos: 0.2, luck: 1 }, { units: ['*:2', '*:2', '*:2'], star: 2, relics: 1 }),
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
    ouro: { name: 'Cofre Inicial', text: '+12 de ouro no começo', cost: 10, max: 5 },
    sorte: { name: 'Bom Presságio', text: '+8% de sorte', cost: 15, max: 5, mods: { luck: 0.08 } },
    treino: { name: 'Quartel Antigo', text: '+4% de dano e vida', cost: 15, max: 8, mods: { dmg: 0.04, hp: 0.04 } },
    vagas: { name: 'Acampamento Maior', text: '+1 vaga no exército', cost: 30, max: 3, mods: { cap: 1 } },
    rerolar: { name: 'Dado Viciado', text: '+1 nova rolagem grátis por partida', cost: 20, max: 3 },
    proibidas: { name: 'Bênçãos Proibidas', text: 'Libera 5 bênçãos fortes que cobram um preço', cost: 45, max: 1 },
  };

  // Cor das estrelas pela forca da tropa, de 1 a 6: bronze, prata, ouro, ametista, diamante e rubi.
  const STAR_COLORS = ['#dd8a4e', '#dbe6ec', '#ffd34d', '#c07bff', '#4fe3ff', '#ff4d5e'];
  root.RLData = { STAR_COLORS, RARITIES, ROLES, FACTIONS, UNITS, MODS, BLESSINGS, RELICS, ORIGINS, ENEMIES, UPGRADES, ROLE_IDS };
  if (typeof module !== 'undefined') module.exports = root.RLData;
})(typeof globalThis !== 'undefined' ? globalThis : this);
