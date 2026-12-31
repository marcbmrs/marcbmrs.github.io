// Troca os bonequinhos desenhados por codigo por folhas de sprites.
// A chave e o id da unidade (ex.: medieval_tank) ou, nos inimigos, tipo_funcao (ex.: bandido_ranged, reino_boss).
// Personagem virado para a DIREITA, uma animacao por linha: [linha, quadros, quadros por segundo].
// medieval_tank: { src: 'assets/units/medieval_tank.png', fw: 64, fh: 64,
//   anims: { idle: [0, 4, 6], walk: [1, 6, 10], attack: [2, 6, 14], hurt: [3, 2, 10], die: [4, 6, 10], special: [5, 6, 12] } },
window.RLSprites = {};
