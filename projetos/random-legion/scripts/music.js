// Musicas por cena, geradas na ElevenLabs. `vol` iguala o volume entre elas; `end` e o ponto, em segundos,
// em que a faixa termina de se misturar com o proprio comeco (fim de compasso + 1,2 s).
// Cenas: titulo, camp (escolhas e acampamento), reino, monstro, bandido, mercenario, cultista e chefe.
window.RLMusic = {
  titulo: { src: 'assets/music/titulo.mp3', vol: 0.9, end: 58.8 },
  camp: { src: 'assets/music/camp.mp3', vol: 1, end: 58.2 },
  reino: { src: 'assets/music/reino.mp3', vol: 0.86, end: 59.13 },
  monstro: { src: 'assets/music/monstro.mp3', vol: 0.9, end: 58.25 },
  bandido: { src: 'assets/music/bandido.mp3', vol: 1, end: 59.26 },
  mercenario: { src: 'assets/music/mercenario.mp3', vol: 0.92, end: 59.33 },
  cultista: { src: 'assets/music/cultista.mp3', vol: 0.8, end: 57.93 },
  chefe: { src: 'assets/music/chefe.mp3', vol: 0.95, end: 59.49 },
};
