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
  RLSprites.medieval_melee = SHEET('medieval_melee', { attack: { f: [1, 2, 3, 4, 5, 6, 7], d: [0.09, 0.12, 0.05, 0.1, 0.1, 0.09, 0.08], hit: 3 } });
  RLSprites.reino_tank = SHEET('reino_tank', {
    corte: { f: [2, 3, 4, 5, 6, 7], d: [0.05, 0.1, 0.12, 0.1, 0.09, 0.08], push: 3 },
    flecha: { f: [1, 2, 1, 7], d: [0.05, 0.1, 0.08, 0.06], push: 1 },
    explosao: { f: [2, 3, 3, 4, 4, 5, 6, 7], d: [0.04, 0.08, 0.08, 0.1, 0.1, 0.1, 0.09, 0.08], push: 7 },
  });
})();
