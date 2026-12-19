// Regras puras, sem tela: passeios do cavalo e mensagens do WhatsApp.
(function (raiz) {
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // Estabulagem: p vai de 0 (manhã) a 2 (noite). Tudo em alturas da cena: devolve onde o cavalo está na paisagem e quanto ela anda.
  const PASSEIO = { largura: 4288 / 1024, paradas: [768 / 1024, 2144 / 1024, 3520 / 1024] };
  const passeio = (p, tela) => {
    const q = lim(p, 0, 2), i = Math.min(1, Math.floor(q)), x = PASSEIO.paradas[i] + (PASSEIO.paradas[i + 1] - PASSEIO.paradas[i]) * (q - i);
    return { x, camera: lim(x - tela / 2, 0, Math.max(0, PASSEIO.largura - tela)) };
  };

  // O treino da tarde: perto do obstáculo ele galopa, salta e, parado na Tarde, fica no alto do salto. Longe dali devolve null (anda a passo).
  const TREINO = { perto: 0.86, vao: 0.46, alto: 0.1, passo: 0.12 };
  const treino = (x, sentido = 1) => {
    const d = (x - PASSEIO.paradas[1]) * sentido, u = d / TREINO.vao;
    if (Math.abs(d) >= TREINO.perto) return null;
    if (Math.abs(u) >= 1) return { y: 0, pose: ((Math.floor(d / TREINO.passo) % 4) + 4) % 4 };
    return { y: TREINO.alto * (1 - u * u), pose: u < -0.5 ? 4 : u < 0.3 ? 5 : u < 0.72 ? 6 : 7 };
  };

  // O cavalinho entre as seções. p vai de 0 (fora, à esquerda) a 1 (fora, à direita); sentido -1 = rolando para cima.
  // Medidas na escala da tira de poses. Poses: 0 a 3 galope, 4 decolagem, 5 alto, 6 descida, 7 aterrissagem.
  const SALTO = { vao: 250, alto: 104, largura: 400, passo: 62 };
  const cavalinho = (p, pista, sentido = 1) => {
    const x = -SALTO.largura / 2 + lim(p) * (pista + SALTO.largura), d = x - pista / 2, u = (d / SALTO.vao) * sentido;
    if (Math.abs(u) >= 1) return { x, y: 0, pose: ((Math.floor((d * sentido) / SALTO.passo) % 4) + 4) % 4 };
    const pose = u < -0.5 ? 4 : u < 0.3 ? 5 : u < 0.72 ? 6 : 7;
    return { x, y: Math.max(SALTO.alto * (1 - u * u), pose === 4 || pose === 7 ? 18 : 0), pose };
  };

  // Toda mensagem de interesse traz a linha "Categoria:", para a equipe separar as turmas.
  const textoAula = ({ quem, nivel, quando }) => ['Oi! Vim pelo site e quero marcar uma aula experimental.', '', nivel && `Categoria: ${nivel}`, quem && `Quem vai montar: ${quem}`, quando && `Melhor para mim: ${quando}`].filter((l) => l !== undefined && l !== null).join('\n');
  const textoPonei = ({ idade, dia, hora }) => ['Oi! Vim pelo site e quero saber do Clube do Pônei.', '', 'Categoria: Clube do Pônei', `Idade da criança: ${idade} anos`, `Dia: ${dia}`, `Horário: ${hora}`, '', 'Ainda tem vaga?'].join('\n');
  const textoCasa = () => 'Oi! Vim pelo site e quero visitar a estrutura para o meu cavalo.\n\nCategoria: Estabulagem\n\nQue dia posso ir?';
  const textoServico = (categoria, assunto) => `Oi! Vim pelo site e quero saber sobre ${assunto}.\n\nCategoria: ${categoria}\n\nComo funciona?`;
  const limpaNome = (n) => String(n || '').replace(/[^\p{L}\p{M}'’. -]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 18).trim();
  const textoEquipe = (nome) => `Oi! ${limpaNome(nome) ? `Aqui é ${limpaNome(nome)}. ` : ''}Conheci a equipe pelo site e quero fazer parte. Como começo?`;
  const textoCompetir = (nivel) => `Oi! Vi as conquistas da equipe no site e quero competir.\n\nCategoria: ${/^Competição/.test(nivel || '') ? nivel : 'Competição'}\n\nComo começo?`;
  const link = (numero, texto) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;

  const api = { lim, passeio, treino, cavalinho, textoAula, textoPonei, textoCasa, textoServico, limpaNome, textoEquipe, textoCompetir, link };
  if (typeof module !== 'undefined') module.exports = api; else raiz.Logica = api;
})(this);
