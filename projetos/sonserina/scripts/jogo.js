// Regras do jogo de ritmo. Os padrões guardam a distância entre batidas: 1 é curta, 2 é longa.
(function (raiz) {
  'use strict';
  const PADROES = [[1, 2], [1, 1, 2], [2, 1, 1, 2]];
  const PULSO = 400; // duração, em ms, de uma distância curta quando a parede bate
  const FOLGA = 0.42; // erro aceito em cada distância; menos de meio ponto separa curta de longa

  // Compara só a proporção entre as batidas: quem repete mais rápido ou mais devagar também acerta.
  function avaliar(tempos, padrao) {
    if (tempos.length < padrao.length + 1) return 'faltou';
    if (tempos.length > padrao.length + 1) return 'sobrou';
    const vaos = padrao.map((_, i) => tempos[i + 1] - tempos[i]);
    const total = vaos.reduce((a, b) => a + b, 0);
    const soma = padrao.reduce((a, b) => a + b, 0);
    if (total <= 0) return 'ritmo';
    return vaos.every((v, i) => Math.abs((v / total) * soma - padrao[i]) <= FOLGA) ? 'certo' : 'ritmo';
  }

  const api = { PADROES, PULSO, avaliar };
  if (typeof module !== 'undefined') module.exports = api; else raiz.Jogo = api;
})(typeof window !== 'undefined' ? window : globalThis);
