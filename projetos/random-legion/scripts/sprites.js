// Troca os bonequinhos desenhados por codigo por imagens, sempre no estilo de docs/ESTILO-VISUAL.md.
// A chave e o id da unidade (ex.: medieval_tank) ou, nos inimigos, tipo_funcao (ex.: bandido_ranged, reino_boss).
// Personagem virado para a DIREITA, pes na base da imagem. Dois formatos:
//   Parado:  STILL('medieval_tank'). Uma imagem quadrada; o jogo balanca, avanca e derruba por codigo.
//   Animado: folha de 4 colunas feita por tools/recortar-animacao.py. 'icon' e a imagem parada usada nos paineis.
//   Em anims, f = quadros na ordem, d = segundos de cada quadro, hit = quadro em que o golpe acerta.
//   attack e o golpe da tropa. A defesa muda com o que acertou: corte (lamina), flecha (tiro) ou explosao (magia e bomba); push = empurrao.
//   O que faltar e feito por codigo, a partir do quadro parado (idle).
// Cenarios: hz e a altura do horizonte na imagem (0 = topo); o jogo alinha o chao por ela.
window.RLScenes = {
  reino: { src: 'assets/scenes/reino.webp', hz: 0.455 },
  monstro: { src: 'assets/scenes/monstro.webp', hz: 0.453 },
  bandido: { src: 'assets/scenes/bandido.webp', hz: 0.425 },
  mercenario: { src: 'assets/scenes/mercenario.webp', hz: 0.467 },
  cultista: { src: 'assets/scenes/cultista.webp', hz: 0.412 },
  camp: { src: 'assets/scenes/camp.webp', hz: 0.431 },
};
(function () {
  const STILL = id => ({ src: `assets/units/${id}.webp`, icon: `assets/units/${id}.webp`, fw: 256, fh: 256, tall: 250, anims: { idle: { f: [0], d: [1] } } });
  const SHEET = (id, anims) => ({ src: `assets/units/${id}_anim.webp`, icon: `assets/units/${id}.webp`, fw: 336, fh: 220, tall: 170, anims: Object.assign({ idle: { f: [0], d: [1] } }, anims) });
  window.RLSprites = {};
  for (const faction of ['medieval', 'futurista', 'arcano', 'morto', 'fera', 'pirata', 'ninja', 'demonio', 'celestial', 'slime', 'renegado']) for (const role of ['tank', 'melee', 'ranged', 'special']) RLSprites[faction + '_' + role] = STILL(faction + '_' + role);
  for (const army of ['reino', 'monstro', 'bandido', 'mercenario', 'cultista']) for (const role of ['tank', 'melee', 'ranged', 'special', 'boss']) RLSprites[army + '_' + role] = STILL(army + '_' + role);
  const NEW = 'medieval_cleriga medieval_alabardeiro futurista_fantasma futurista_franco arcano_alquimista arcano_dancarina morto_fantasma morto_vampira fera_pantera fera_leao pirata_mergulhador pirata_cacadora ninja_samurai ninja_kunoichi demonio_carrasco demonio_bruxa celestial_sacerdotisa celestial_arcanjo slime_rocha slime_bomba'; // personagens alem dos quatro primeiros de cada faccao
  for (const id of NEW.split(' ')) RLSprites[id] = STILL(id);
  // Reacoes em folhas de 3 linhas por 4 quadros. MORE('reacao', linha) usa a folha <id>_reacao.webp.
  const MORE = (id, file, row, d, push) => ({ src: `assets/units/${id}_${file}.webp`, f: [0, 1, 2, 3].map(n => row * 4 + n), d, push });
  const HIT = [0.05, 0.12, 0.12, 0.1], FLY = [0.06, 0.18, 0.24, 0.16], HOP = [0.05, 0.13, 0.14, 0.1], HOLD = [0.06, 0.16, 0.13, 0.1];
  const REACT = id => ({ dano: MORE(id, 'reacao', 0, HIT, 3), dano_explosao: MORE(id, 'reacao', 1, FLY, 8), desvio: MORE(id, 'reacao', 2, HOP, 6) });
  // hit = quadro (na ordem de f) em que o golpe acerta. TROOP: golpe + reacoes. TANK: golpe + 9 defesas (dano, bloqueio e desvio para corte, flecha e explosao).
  const SEVEN = [1, 2, 3, 4, 5, 6, 7];
  const TROOP = (id, hit, d) => { RLSprites[id] = SHEET(id, Object.assign(REACT(id), { attack: { f: SEVEN, d, hit } })); };
  const TANK = (id, hit, d) => {
    const three = (out, d, push) => Object.fromEntries(['corte', 'flecha', 'explosao'].map((h, r) => [out + '_' + h, MORE(id, out, r, d[r], push[r])]));
    RLSprites[id] = SHEET(id, Object.assign({ attack: { f: SEVEN, d, hit } },
      three('dano', [HIT, HIT, FLY], [3, 1, 8]), three('bloqueio', [HOLD, HOLD, [0.06, 0.2, 0.2, 0.12]], [0, 0, 2]), three('desvio', [HOP, HOP, [0.05, 0.16, 0.18, 0.14]], [6, 0, 12])));
  };
  TANK('medieval_tank', 3, [0.08, 0.13, 0.06, 0.1, 0.08, 0.13, 0.08]);
  TROOP('medieval_melee', 3, [0.09, 0.12, 0.05, 0.1, 0.1, 0.09, 0.08]);
  TROOP('medieval_ranged', 4, [0.11, 0.1, 0.1, 0.16, 0.1, 0.1, 0.08]);
  TROOP('medieval_special', 3, [0.12, 0.18, 0.06, 0.1, 0.12, 0.12, 0.14]);
  TANK('futurista_tank', 3, [0.12, 0.12, 0.06, 0.1, 0.1, 0.12, 0.08]); // gancho do punho e escudada
  TROOP('futurista_melee', 2, [0.1, 0.06, 0.09, 0.07, 0.1, 0.1, 0.08]); // dois cortes seguidos
  TROOP('futurista_ranged', 3, [0.1, 0.12, 0.12, 0.06, 0.1, 0.12, 0.08]);
  TROOP('futurista_special', 3, [0.12, 0.16, 0.14, 0.07, 0.12, 0.12, 0.08]);
  TANK('arcano_tank', 3, [0.12, 0.13, 0.1, 0.12, 0.14, 0.12, 0.08]); // marretada com os dois punhos
  TROOP('arcano_melee', 2, [0.12, 0.08, 0.1, 0.09, 0.1, 0.1, 0.08]); // giro com a espada
  TROOP('arcano_ranged', 3, [0.1, 0.12, 0.1, 0.1, 0.1, 0.1, 0.08]);
  TROOP('arcano_special', 3, [0.12, 0.14, 0.14, 0.1, 0.12, 0.1, 0.08]);
  TANK('morto_tank', 3, [0.12, 0.13, 0.12, 0.12, 0.16, 0.12, 0.08]); // o caixao vira marreta
  TROOP('morto_melee', 2, [0.1, 0.09, 0.1, 0.09, 0.1, 0.1, 0.08]); // estocada e corte
  TROOP('morto_ranged', 4, [0.11, 0.1, 0.1, 0.15, 0.1, 0.1, 0.08]);
  TROOP('morto_special', 3, [0.13, 0.15, 0.14, 0.1, 0.12, 0.1, 0.08]);
  TANK('fera_tank', 3, [0.12, 0.13, 0.12, 0.12, 0.14, 0.12, 0.08]); // patada e escudo
  TROOP('fera_melee', 3, [0.1, 0.08, 0.1, 0.09, 0.11, 0.1, 0.08]); // salto e duas garradas
  TROOP('fera_ranged', 4, [0.11, 0.12, 0.1, 0.13, 0.1, 0.12, 0.08]);
  TROOP('fera_special', 4, [0.13, 0.12, 0.13, 0.12, 0.13, 0.1, 0.08]);
  TANK('pirata_tank', 3, [0.12, 0.1, 0.12, 0.11, 0.14, 0.12, 0.08]); // soco e escudo
  TROOP('pirata_melee', 3, [0.1, 0.08, 0.1, 0.09, 0.11, 0.1, 0.08]); // dois cortes de sabre
  TROOP('pirata_ranged', 3, [0.11, 0.13, 0.1, 0.12, 0.13, 0.13, 0.08]); // tiro e recarga
  TROOP('pirata_special', 4, [0.12, 0.13, 0.12, 0.12, 0.12, 0.12, 0.08]);
  // Ninjas: correm inclinados, somem e reaparecem na fumaca. Ao desviar, deixam um tronco no lugar (trick, desenhado por src/render.js).
  const NINJA = (id, run) => { const sp = RLSprites[id]; for (const k in sp.anims) if (k.startsWith('desvio')) delete sp.anims[k]; sp.anims.walk = run; sp.trick = { src: 'assets/fx/tronco.webp' }; };
  const RUN = [0.08, 0.07, 0.08, 0.07];
  TANK('ninja_tank', 3, [0.1, 0.08, 0.1, 0.1, 0.11, 0.11, 0.08]); // giro do escudo e soco
  TROOP('ninja_melee', 3, [0.09, 0.1, 0.1, 0.08, 0.1, 0.12, 0.08]); // salto, dois cortes e mortal para tras
  TROOP('ninja_ranged', 4, [0.1, 0.1, 0.1, 0.1, 0.12, 0.11, 0.08]); // arremesso no ar
  TROOP('ninja_special', 4, [0.13, 0.13, 0.12, 0.1, 0.12, 0.12, 0.08]);
  NINJA('ninja_tank', { src: 'assets/units/ninja_tank_corrida.webp', f: [2, 3, 4, 5, 6, 7], d: [0.07, 0.06, 0.06, 0.07, 0.06, 0.06] });
  for (const role of ['melee', 'ranged', 'special']) NINJA('ninja_' + role, MORE('ninja_' + role, 'reacao', 2, RUN));
  // Demonios: o Bruto corre como um touro, o Cuspidor pisa forte, o Diabrete e a Sucubo voam baixo.
  TANK('demonio_tank', 3, [0.13, 0.11, 0.12, 0.13, 0.14, 0.12, 0.08]); // chifrada e pancada com a laje
  TROOP('demonio_melee', 3, [0.09, 0.12, 0.1, 0.09, 0.1, 0.1, 0.08]); // mergulho com o tridente e varrida
  TROOP('demonio_ranged', 3, [0.13, 0.17, 0.12, 0.1, 0.11, 0.12, 0.08]); // enche o peito e cospe
  TROOP('demonio_special', 3, [0.11, 0.16, 0.12, 0.1, 0.12, 0.13, 0.08]); // sobe e lanca a chama
  for (const [role, t] of [['tank', 0.08], ['melee', 0.06], ['ranged', 0.08], ['special', 0.085]]) RLSprites['demonio_' + role].anims.walk = { src: `assets/units/demonio_${role}_corrida.webp`, f: [2, 3, 4, 5, 6, 7], d: Array(6).fill(t) };
  TANK('celestial_tank', 3, [0.12, 0.1, 0.12, 0.12, 0.13, 0.12, 0.08]); // borda do escudo e soco com impulso das asas
  TROOP('celestial_melee', 3, [0.1, 0.13, 0.11, 0.09, 0.11, 0.1, 0.08]); // sobe e mergulha com a lanca
  TROOP('celestial_ranged', 3, [0.1, 0.16, 0.14, 0.11, 0.1, 0.12, 0.08]); // paira e dispara
  TROOP('celestial_special', 4, [0.13, 0.13, 0.15, 0.13, 0.12, 0.13, 0.08]); // seis asas abertas e cajado a frente
  for (const [role, t] of [['tank', 0.085], ['melee', 0.075], ['ranged', 0.075], ['special', 0.095]]) RLSprites['celestial_' + role].anims.walk = { src: `assets/units/celestial_${role}_corrida.webp`, f: [2, 3, 4, 5, 6, 7], d: Array(6).fill(t) };
  TANK('slime_tank', 3, [0.12, 0.11, 0.12, 0.13, 0.12, 0.13, 0.08]); // soco de borracha e pancada com os dois punhos
  TROOP('slime_melee', 3, [0.12, 0.1, 0.12, 0.1, 0.11, 0.1, 0.08]); // bote com as garras e mordida
  TROOP('slime_ranged', 3, [0.13, 0.15, 0.13, 0.12, 0.11, 0.11, 0.08]); // incha e cospe
  TROOP('slime_special', 4, [0.12, 0.12, 0.14, 0.13, 0.12, 0.12, 0.08]); // abre a crista e lanca
  for (const [role, t] of [['tank', 0.1], ['melee', 0.09], ['ranged', 0.085], ['special', 0.095]]) RLSprites['slime_' + role].anims.walk = { src: `assets/units/slime_${role}_corrida.webp`, f: [2, 3, 4, 5, 6, 7], d: Array(6).fill(t) }; // pulos; o dentuco se puxa com as garras
  TANK('renegado_tank', 3, [0.12, 0.11, 0.12, 0.14, 0.12, 0.12, 0.08]); // empurrao de escudo e gancho
  TROOP('renegado_melee', 3, [0.11, 0.1, 0.12, 0.1, 0.11, 0.11, 0.08]); // abre o manto, estocada e giro
  TROOP('renegado_ranged', 3, [0.12, 0.17, 0.13, 0.13, 0.14, 0.11, 0.08]); // ajoelha, atira e recarrega
  TROOP('renegado_special', 4, [0.13, 0.12, 0.14, 0.13, 0.12, 0.13, 0.08]); // o feitico empurra ele para tras
  for (const [role, t] of [['tank', 0.09], ['melee', 0.07], ['ranged', 0.08], ['special', 0.08]]) RLSprites['renegado_' + role].anims.walk = { src: `assets/units/renegado_${role}_corrida.webp`, f: [2, 3, 4, 5, 6, 7], d: Array(6).fill(t) };
  TROOP('reino_melee', 3, [0.12, 0.09, 0.11, 0.1, 0.12, 0.12, 0.08]); // corte largo e estocada
  TROOP('reino_boss', 4, [0.16, 0.18, 0.1, 0.16, 0.18, 0.15, 0.1]); // martelada no chao
  RLSprites.reino_melee.anims.walk = { src: 'assets/units/reino_melee_corrida.webp', f: [2, 3, 4, 5, 6, 7], d: Array(6).fill(0.075) };
  RLSprites.reino_boss.anims.walk = { src: 'assets/units/reino_boss_corrida.webp', f: [2, 3, 4, 5, 6, 7], d: Array(6).fill(0.12) };
  TROOP('reino_special', 4, [0.13, 0.13, 0.11, 0.14, 0.13, 0.13, 0.08]); // bate o cajado no chao e aponta
  RLSprites.reino_special.anims.walk = { src: 'assets/units/reino_special_corrida.webp', f: [2, 3, 4, 5, 6, 7], d: Array(6).fill(0.085) };
  TANK('reino_tank', 3, [0.12, 0.1, 0.12, 0.12, 0.13, 0.12, 0.08]); // soco de escudo e pancada com a borda
  RLSprites.reino_tank.anims.walk = { src: 'assets/units/reino_tank_corrida.webp', f: [2, 3, 4, 5, 6, 7], d: Array(6).fill(0.085) };
  TROOP('reino_ranged', 3, [0.11, 0.13, 0.12, 0.13, 0.16, 0.13, 0.08]); // mira, atira e recarrega com o pe
  RLSprites.reino_ranged.anims.walk = { src: 'assets/units/reino_ranged_corrida.webp', f: [2, 3, 4, 5, 6, 7], d: Array(6).fill(0.075) };
  TROOP('monstro_melee', 3, [0.11, 0.1, 0.11, 0.1, 0.12, 0.11, 0.08]); // salto com as garras e corte para cima
  TROOP('monstro_ranged', 2, [0.12, 0.15, 0.13, 0.12, 0.13, 0.13, 0.08]); // arremessa o espinho e arranca outro das costas
  TROOP('monstro_special', 3, [0.12, 0.17, 0.13, 0.14, 0.12, 0.13, 0.08]); // fecha o olho e abre de repente
  RLSprites.monstro_melee.anims.walk = { src: 'assets/units/monstro_melee_corrida.webp', f: [2, 3, 4, 5, 6, 7], d: Array(6).fill(0.065) };
  RLSprites.monstro_ranged.anims.walk = { src: 'assets/units/monstro_ranged_corrida.webp', f: [2, 3, 4, 5, 6, 7], d: Array(6).fill(0.085) };
  RLSprites.monstro_special.anims.walk = { src: 'assets/units/monstro_special_corrida.webp', f: [2, 3, 4, 5, 6, 7], d: Array(6).fill(0.085) };
  TANK('monstro_tank', 3, [0.13, 0.11, 0.13, 0.13, 0.15, 0.12, 0.08]); // costas do escudo de osso e murro no chao
  RLSprites.monstro_tank.anims.walk = { src: 'assets/units/monstro_tank_corrida.webp', f: [2, 3, 4, 5, 6, 7], d: Array(6).fill(0.095) };
  TROOP('monstro_boss', 4, [0.15, 0.2, 0.09, 0.16, 0.2, 0.15, 0.1]); // as duas maos no chao
  RLSprites.monstro_boss.anims.walk = { src: 'assets/units/monstro_boss_corrida.webp', f: [2, 3, 4, 5, 6, 7], d: Array(6).fill(0.13) };
  TANK('bandido_tank', 3, [0.12, 0.11, 0.12, 0.12, 0.15, 0.12, 0.08]);
  TROOP('bandido_melee', 3, [0.11, 0.08, 0.11, 0.1, 0.12, 0.1, 0.08]);
  TROOP('bandido_ranged', 3, [0.12, 0.17, 0.12, 0.13, 0.13, 0.13, 0.08]);
  TROOP('bandido_special', 4, [0.13, 0.13, 0.1, 0.13, 0.15, 0.13, 0.08]);
  TROOP('bandido_boss', 4, [0.15, 0.18, 0.1, 0.16, 0.2, 0.15, 0.1]);
  for (const [role, t] of [['tank', 0.09], ['melee', 0.06], ['ranged', 0.075], ['special', 0.08], ['boss', 0.12]]) RLSprites['bandido_' + role].anims.walk = { src: `assets/units/bandido_${role}_corrida.webp`, f: [2, 3, 4, 5, 6, 7], d: Array(6).fill(t) };
  TANK('mercenario_tank', 3, [0.12, 0.1, 0.12, 0.12, 0.13, 0.13, 0.08]);
  TROOP('mercenario_melee', 3, [0.11, 0.07, 0.11, 0.1, 0.13, 0.11, 0.08]);
  TROOP('mercenario_ranged', 3, [0.13, 0.2, 0.13, 0.13, 0.14, 0.13, 0.08]);
  TROOP('mercenario_special', 4, [0.13, 0.13, 0.14, 0.13, 0.15, 0.13, 0.08]);
  TROOP('mercenario_boss', 4, [0.15, 0.18, 0.09, 0.16, 0.2, 0.15, 0.1]);
  for (const [role, t] of [['tank', 0.09], ['melee', 0.065], ['ranged', 0.08], ['special', 0.095], ['boss', 0.12]]) RLSprites['mercenario_' + role].anims.walk = { src: `assets/units/mercenario_${role}_corrida.webp`, f: [2, 3, 4, 5, 6, 7], d: Array(6).fill(t) };
  TANK('cultista_tank', 3, [0.12, 0.1, 0.12, 0.13, 0.15, 0.13, 0.08]);
  TROOP('cultista_melee', 3, [0.12, 0.1, 0.12, 0.12, 0.14, 0.13, 0.08]);
  TROOP('cultista_ranged', 3, [0.13, 0.15, 0.13, 0.13, 0.15, 0.13, 0.08]);
  TROOP('cultista_special', 4, [0.13, 0.13, 0.17, 0.14, 0.15, 0.13, 0.08]);
  TROOP('cultista_boss', 4, [0.15, 0.18, 0.1, 0.16, 0.2, 0.15, 0.1]);
  for (const [role, t] of [['tank', 0.09], ['melee', 0.075], ['ranged', 0.08], ['special', 0.085], ['boss', 0.13]]) RLSprites['cultista_' + role].anims.walk = { src: `assets/units/cultista_${role}_corrida.webp`, f: [2, 3, 4, 5, 6, 7], d: Array(6).fill(t) };
  for (const [role, t] of [['tank', 0.085], ['melee', 0.08], ['ranged', 0.075], ['special', 0.095]]) RLSprites['medieval_' + role].anims.walk = { src: `assets/units/medieval_${role}_corrida.webp`, f: [2, 3, 4, 5, 6, 7], d: Array(6).fill(t) };
  for (const [role, t] of [['tank', 0.1], ['melee', 0.075], ['ranged', 0.08], ['special', 0.09]]) RLSprites['arcano_' + role].anims.walk = { src: `assets/units/arcano_${role}_corrida.webp`, f: [2, 3, 4, 5, 6, 7], d: Array(6).fill(t) };
  for (const [role, t] of [['tank', 0.09], ['melee', 0.06], ['ranged', 0.08], ['special', 0.07]]) RLSprites['futurista_' + role].anims.walk = { src: `assets/units/futurista_${role}_corrida.webp`, f: [2, 3, 4, 5, 6, 7], d: Array(6).fill(t) };
  for (const [role, t] of [['tank', 0.1], ['melee', 0.08], ['ranged', 0.08], ['special', 0.095]]) RLSprites['morto_' + role].anims.walk = { src: `assets/units/morto_${role}_corrida.webp`, f: [2, 3, 4, 5, 6, 7], d: Array(6).fill(t) };
  for (const [role, t] of [['tank', 0.09], ['melee', 0.06], ['ranged', 0.075], ['special', 0.085]]) RLSprites['fera_' + role].anims.walk = { src: `assets/units/fera_${role}_corrida.webp`, f: [2, 3, 4, 5, 6, 7], d: Array(6).fill(t) };
  for (const [role, t] of [['tank', 0.09], ['melee', 0.07], ['ranged', 0.08], ['special', 0.095]]) RLSprites['pirata_' + role].anims.walk = { src: `assets/units/pirata_${role}_corrida.webp`, f: [2, 3, 4, 5, 6, 7], d: Array(6).fill(t) };
  // NOVOS: golpe, reacoes e corrida dos personagens alem dos quatro primeiros.
  TROOP('medieval_cleriga', 4, [0.13, 0.13, 0.1, 0.18, 0.13, 0.12, 0.08]);
  TANK('medieval_alabardeiro', 3, [0.12, 0.11, 0.12, 0.13, 0.14, 0.12, 0.08]);
  TROOP('futurista_fantasma', 3, [0.1, 0.07, 0.1, 0.08, 0.11, 0.1, 0.08]);
  TROOP('futurista_franco', 3, [0.12, 0.2, 0.12, 0.12, 0.14, 0.13, 0.08]);
  TROOP('arcano_alquimista', 4, [0.12, 0.12, 0.12, 0.16, 0.13, 0.12, 0.08]);
  TROOP('arcano_dancarina', 3, [0.1, 0.1, 0.1, 0.09, 0.11, 0.11, 0.08]);
  TROOP('morto_fantasma', 3, [0.1, 0.11, 0.11, 0.09, 0.11, 0.11, 0.08]);
  TROOP('morto_vampira', 3, [0.12, 0.1, 0.1, 0.09, 0.11, 0.11, 0.08]);
  TROOP('fera_pantera', 3, [0.1, 0.09, 0.1, 0.09, 0.11, 0.1, 0.08]);
  TROOP('fera_leao', 3, [0.13, 0.09, 0.12, 0.1, 0.13, 0.12, 0.08]);
  TROOP('pirata_mergulhador', 3, [0.12, 0.08, 0.12, 0.1, 0.12, 0.13, 0.08]);
  TROOP('pirata_cacadora', 3, [0.1, 0.13, 0.12, 0.12, 0.13, 0.13, 0.08]);
  TROOP('ninja_samurai', 3, [0.14, 0.08, 0.12, 0.11, 0.13, 0.13, 0.08]);
  TROOP('ninja_kunoichi', 3, [0.09, 0.09, 0.1, 0.08, 0.1, 0.11, 0.08]);
  TROOP('demonio_carrasco', 3, [0.15, 0.1, 0.13, 0.12, 0.14, 0.13, 0.08]);
  TROOP('demonio_bruxa', 4, [0.13, 0.13, 0.12, 0.14, 0.12, 0.13, 0.08]);
  TROOP('celestial_sacerdotisa', 4, [0.13, 0.13, 0.12, 0.18, 0.13, 0.12, 0.08]);
  TANK('celestial_arcanjo', 3, [0.12, 0.11, 0.12, 0.13, 0.14, 0.12, 0.08]);
  TANK('slime_rocha', 3, [0.13, 0.12, 0.13, 0.13, 0.13, 0.13, 0.08]);
  TROOP('slime_bomba', 4, [0.12, 0.12, 0.12, 0.13, 0.12, 0.12, 0.08]);
  for (const [id, t] of [['medieval_cleriga', 0.08], ['medieval_alabardeiro', 0.09], ['futurista_fantasma', 0.055], ['futurista_franco', 0.075], ['arcano_alquimista', 0.08], ['arcano_dancarina', 0.065], ['morto_fantasma', 0.085], ['morto_vampira', 0.07], ['fera_pantera', 0.055], ['fera_leao', 0.07], ['pirata_mergulhador', 0.085], ['pirata_cacadora', 0.07], ['ninja_samurai', 0.065], ['ninja_kunoichi', 0.055], ['demonio_carrasco', 0.085], ['demonio_bruxa', 0.08], ['celestial_sacerdotisa', 0.085], ['celestial_arcanjo', 0.09], ['slime_rocha', 0.1], ['slime_bomba', 0.085]]) {
    const run = { src: `assets/units/${id}_corrida.webp`, f: [2, 3, 4, 5, 6, 7], d: Array(6).fill(t) };
    if (id.startsWith('ninja')) NINJA(id, run); else RLSprites[id].anims.walk = run;
  }
  // FIM DOS NOVOS
  // Projeteis: folha de 4 por 3 (saida, voo x3, acerto x4, bloqueio x2, erro no chao x2). size = tamanho na tela, arc = altura do arco, spin = giros, area = tamanho da explosao, on = altura de saida.
  const S = (name, size, arc, spin, on, area) => ({ src: `assets/fx/${name}.webp`, size, arc, spin, on, area });
  const flecha = S('flecha', 22, 7, 0, 13, 22), pedra = S('pedra', 24, 34, 0, 26, 46), raio = S('raio', 22, 0, 0, 16, 24), estrela = S('estrela', 18, 3, 3, 13, 20);
  const bomba = S('bomba', 22, 28, 0, 14, 54), magia = S('magia', 22, 5, 1, 18, 44), fogo = S('fogo', 24, 4, 0, 14, 42), acido = S('acido', 36, 12, 0, 13, 56);
  const chumbo = S('pedra', 9, 0, 0, 16, 18); // bala da espingarda: a mesma pedra, pequena e reta
  estrela.fly = [2, 3];
  flecha.quiet = true; // a flecha nao solta fumaca ao sair
  window.RLShots = {
    medieval_ranged: flecha, medieval_special: pedra, futurista_ranged: raio, futurista_special: raio, arcano_ranged: magia, arcano_special: magia, morto_ranged: flecha, morto_special: magia,
    fera_ranged: flecha, fera_special: magia, pirata_ranged: raio, pirata_special: bomba, ninja_ranged: estrela, ninja_special: bomba, demonio_ranged: fogo, demonio_special: fogo,
    celestial_ranged: flecha, celestial_special: magia, slime_ranged: acido, slime_special: acido, renegado_ranged: chumbo, renegado_special: magia,
    medieval_cleriga: magia, futurista_franco: raio, arcano_alquimista: acido, pirata_cacadora: chumbo, demonio_bruxa: fogo, celestial_sacerdotisa: magia, slime_bomba: bomba,
    reino_ranged: flecha, reino_special: magia, monstro_ranged: flecha, monstro_special: raio, bandido_ranged: pedra, bandido_special: bomba, mercenario_ranged: raio, mercenario_special: bomba, cultista_ranged: fogo, cultista_special: magia,
  };
})();
