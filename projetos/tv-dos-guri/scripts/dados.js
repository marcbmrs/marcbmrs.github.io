/* Grade ao vivo simulada e obras ilustrativas. Disponibilidade não confirmada. */
(function (raiz) {
  const MARCA = {
    nome: 'TV dos Guri',
    instagram: 'https://www.instagram.com/tv_dosguri/',
    whatsapp: raiz.contatoTV || null,
  };

  const CATEGORIAS = {
    aovivo: { nome: 'Ao vivo', frase: 'os streams ao vivo' },
    filmes: { nome: 'Filmes', frase: 'os filmes' },
    series: { nome: 'Séries', frase: 'as séries' },
    infantil: { nome: 'Infantil', frase: 'a programação infantil' },
  };

  // id = nome do arquivo da capa em assets/images/telas.
  const TITULOS = [
    { id: 'jogo-aberto', cat: 'aovivo', titulo: 'Jogo Aberto', canal: 'Band', logo: 'band-192w.webp', info: 'Esportes', progresso: .38,
      sinopse: 'Renata Fan e os comentaristas debatem os lances da rodada, as decisões da arbitragem e os bastidores do futebol.' },
    { id: 'domingao', cat: 'aovivo', titulo: 'Domingão com Huck', canal: 'Globo', logo: 'globo.svg', info: 'Variedades', progresso: .62,
      sinopse: 'Luciano Huck recebe convidados no palco e apresenta desafios, atrações musicais e histórias de família.' },
    { id: 'domingo-legal', cat: 'aovivo', titulo: 'Domingo Legal', canal: 'SBT', logo: 'sbt.svg', largura: 638, info: 'Auditório', progresso: .2,
      sinopse: 'Celso Portiolli comanda as brincadeiras do auditório e a disputa entre equipes no Passa ou Repassa.' },
    { id: 'cidade-alerta', cat: 'aovivo', titulo: 'Cidade Alerta', canal: 'Record', logo: 'record-192w.webp', info: 'Jornalismo', progresso: .45,
      sinopse: 'Repórteres acompanham os acontecimentos do dia nas ruas e trazem novas informações sobre os casos em destaque.' },
    { id: 'a-tarde-e-sua', cat: 'aovivo', titulo: 'A Tarde É Sua', canal: 'RedeTV!', logo: 'redetv-192w.webp', largura: 778, info: 'Variedades', progresso: .1,
      sinopse: 'Sonia Abrão e a equipe da Roda da Fofoca comentam as novidades da televisão e os bastidores dos famosos.' },

    { id: 'interestelar', cat: 'filmes', titulo: 'Interestelar', canal: 'Ficção científica', info: '2014',
      sinopse: 'Com as colheitas da Terra ameaçadas, Cooper deixa a família para procurar um novo lar entre as estrelas.' },
    { id: 'top-gun', cat: 'filmes', titulo: 'Top Gun: Maverick', canal: 'Ação', info: '2022',
      sinopse: 'Maverick volta à escola de aviação para preparar jovens pilotos para uma missão que exige precisão absoluta.' },
    { id: 'barbie', cat: 'filmes', titulo: 'Barbie', canal: 'Comédia', info: '2023',
      sinopse: 'Uma falha na rotina perfeita de Barbie leva ela e Ken a uma viagem pelo mundo real.' },
    { id: 'duna', cat: 'filmes', titulo: 'Duna: Parte Dois', canal: 'Ficção científica', info: '2024',
      sinopse: 'Ao lado de Chani e dos Fremen, Paul enfrenta os inimigos de sua família nos desertos de Arrakis.' },
    { id: 'stranger-things', cat: 'series', titulo: 'Stranger Things', canal: 'Mistério', info: '2016',
      sinopse: 'Um menino desaparece em Hawkins. Durante a busca, os amigos encontram uma garota com poderes extraordinários.' },
    { id: 'wandinha', cat: 'series', titulo: 'Wandinha', canal: 'Mistério', info: '2022',
      sinopse: 'Na Escola Nunca Mais, Wandinha Addams investiga uma série de ataques e um segredo de família.' },
    { id: 'breaking-bad', cat: 'series', titulo: 'Breaking Bad', canal: 'Drama', info: '2008',
      sinopse: 'Um professor de química recebe um diagnóstico de câncer e se envolve no crime com um antigo aluno.' },
    { id: 'one-piece', cat: 'series', titulo: 'ONE PIECE: A Série', canal: 'Aventura', info: '2023',
      sinopse: 'Luffy reúne uma tripulação improvável e parte em busca de um tesouro lendário.' },
    { id: 'toy-story', cat: 'infantil', titulo: 'Toy Story: Um Mundo de Aventuras', canal: 'Animação', info: '1995',
      sinopse: 'A chegada do patrulheiro espacial Buzz Lightyear abala o posto de Woody como brinquedo favorito de Andy.' },
    { id: 'frozen', cat: 'infantil', titulo: 'Frozen: Uma Aventura Congelante', canal: 'Animação', info: '2013',
      sinopse: 'Anna cruza montanhas geladas em busca da irmã Elsa e de uma maneira de acabar com o inverno em Arendelle.' },
    { id: 'divertida-mente', cat: 'infantil', titulo: 'Divertida Mente 2', canal: 'Animação', info: '2024',
      sinopse: 'Riley chega à adolescência e a Ansiedade assume o controle bem no meio de um acampamento de hóquei.' },
    { id: 'nemo', cat: 'infantil', titulo: 'Procurando Nemo', canal: 'Animação', info: '2003',
      sinopse: 'Marlin e Dory atravessam o oceano à procura de Nemo, um pequeno peixe-palhaço levado para um aquário.' },
  ];

  const FILEIRAS = [
    { id: 'aovivo', titulo: 'Ao vivo agora' },
    { id: 'filmes', titulo: 'Filmes pra hoje', apoio: 'Da órbita da Terra às dunas de Arrakis.' },
    { id: 'series', titulo: 'Séries pra maratonar', apoio: 'Só mais um episódio.' },
    { id: 'infantil', titulo: 'Pra gurizada', apoio: 'Desenho pra todas as idades.' },
  ];

  // Capas que se revezam no destaque do topo.
  const DESTAQUES = ['interestelar', 'jogo-aberto', 'stranger-things', 'divertida-mente'];

  const PRODUTOS = [
    { id: 'box', nome: 'Aparelho Box', valor: raiz.precosTV?.box },
    { id: 'stick', nome: 'Fire Stick 3ª geração', valor: raiz.precosTV?.stick },
  ];

  const APARELHOS = [
    { id: 'smart', nome: 'Smart TV', frase: 'uma Smart TV' },
    { id: 'box', nome: 'TV Box', frase: 'uma TV Box' },
    { id: 'celular', nome: 'Celular', frase: 'um celular' },
    { id: 'computador', nome: 'Computador', frase: 'um computador' },
  ];

  // Tamanhos para comparar com o sofá. Medidas ilustrativas, sem modelo, preço ou estoque.
  const TAMANHOS = [32, 43, 50, 55, 65];
  const TV_PADRAO = 55;
  const SOFA_CM = 200;

  const api = { MARCA, CATEGORIAS, TITULOS, FILEIRAS, DESTAQUES, PRODUTOS, APARELHOS, TAMANHOS, TV_PADRAO, SOFA_CM };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.DADOS = api;
})(this);
