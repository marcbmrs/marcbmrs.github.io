// Troca os bonequinhos desenhados por codigo por imagens, sempre no estilo de docs/ESTILO-VISUAL.md.
// A chave e o id da unidade (ex.: medieval_tank) ou, nos inimigos, tipo_funcao (ex.: bandido_ranged, reino_boss).
// Personagem virado para a DIREITA, pes na base da imagem. Dois formatos:
//   Parado:  STILL('medieval_tank'). Uma imagem quadrada; o jogo balanca, avanca e derruba por codigo.
//   Animado: uma animacao por linha, [linha, quadros, quadros por segundo]. 'icon' e a imagem parada usada nos paineis.
// medieval_tank: { src: 'assets/units/medieval_tank_anim.webp', icon: 'assets/units/medieval_tank.webp', fw: 256, fh: 256,
//   anims: { idle: [0, 4, 6], walk: [1, 6, 10], attack: [2, 6, 14], hurt: [3, 2, 10], die: [4, 6, 10], special: [5, 6, 12] } },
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
  const STILL = id => ({ src: `assets/units/${id}.webp`, icon: `assets/units/${id}.webp`, fw: 256, fh: 256, still: true, anims: { idle: [0, 1, 1] } });
  window.RLSprites = {};
  for (const faction of ['medieval', 'futurista', 'arcano', 'morto', 'fera', 'pirata', 'ninja', 'demonio', 'celestial', 'slime', 'renegado']) for (const role of ['tank', 'melee', 'ranged', 'special']) RLSprites[faction + '_' + role] = STILL(faction + '_' + role);
  for (const army of ['reino', 'monstro', 'bandido', 'mercenario', 'cultista']) for (const role of ['tank', 'melee', 'ranged', 'special', 'boss']) RLSprites[army + '_' + role] = STILL(army + '_' + role);
})();
