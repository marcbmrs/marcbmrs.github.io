// Regras puras da lista dos comportados: banco de perguntas, sorteio, pontuação e veredito.
// Cada resposta vale 2 (exemplar), 1 (meio-termo) ou 0 (suspeita). Todo resultado termina bem.

export const QUESTIONS = [
  { id: 'pizza', q: 'Você dividiu a última fatia de pizza?', a: ['Claro, até ofereci a maior parte.', 'Dividi comigo mesmo.', 'Que pizza?'], clue: 'Investigando o desaparecimento da última fatia de pizza…' },
  { id: 'vacuo', q: 'Você deixou alguém no vácuo este ano?', a: ['Jamais.', 'Só algumas pessoas.', 'Ainda estou digitando.'], clue: 'Conferindo mensagens visualizadas e não respondidas…' },
  { id: 'janeiro', q: 'Você cumpriu as promessas de janeiro?', a: ['Todas.', 'Algumas.', 'De qual ano?'], clue: 'Analisando suas promessas de janeiro…' },
  { id: 'chegando', q: 'Você disse “estou chegando” sem ter saído de casa?', a: ['Nunca.', 'Foi uma emergência.', 'Prefiro não responder.'], clue: 'Cruzando o “estou chegando” com a localização do sofá…' },
  { id: 'geladeira', q: 'Você comeu alguma coisa que estava guardada para outra pessoa?', a: ['Não.', 'Só um pedacinho.', 'Não existem provas.'], clue: 'Coletando digitais na porta da geladeira…' },
  { id: 'audio', q: 'Você mandou áudio de mais de três minutos?', a: ['Sou do time do texto.', 'Era uma história boa.', 'Era um podcast, na verdade.'], clue: 'Ouvindo seus áudios em velocidade 2x…' },
  { id: 'grupo', q: 'Você silenciou o grupo da família?', a: ['Jamais, leio tudo.', 'Só por oito horas.', 'Por um ano, renovável.'], clue: 'Consultando a tia que manda bom-dia no grupo…' },
  { id: 'academia', q: 'Você foi à academia depois de pagar a mensalidade?', a: ['Toda semana.', 'Fui conhecer.', 'Sou sócio-investidor.'], clue: 'Verificando a catraca da academia…' },
  { id: 'serie', q: 'Você assistiu ao episódio que prometeu ver junto?', a: ['Esperei direitinho.', 'Só o comecinho.', 'Fingi surpresa depois.'], clue: 'Revisando o histórico do “continuar assistindo”…' },
  { id: 'louca', q: 'Você lavou a louça sem ninguém pedir?', a: ['Sempre.', 'Deixei de molho.', 'A louça está de molho desde outubro.'], clue: 'Inspecionando a pia com lupa…' },
  { id: 'carregador', q: 'Você devolveu o carregador que pegou emprestado?', a: ['No mesmo dia.', 'Está em boas mãos.', 'Que carregador?'], clue: 'Rastreando um carregador desaparecido…' },
  { id: 'despertador', q: 'Você levantou no primeiro toque do despertador?', a: ['De primeira.', 'No terceiro “só mais cinco”.', 'O despertador desistiu de mim.'], clue: 'Contando quantos “só mais cinco minutinhos”…' },
  { id: 'presente', q: 'Você já reembrulhou um presente que ganhou para dar a outra pessoa?', a: ['Nunca faria isso.', 'Foi reaproveitamento.', 'Chamo de logística reversa.'], clue: 'Procurando etiquetas antigas em presentes novos…' },
  { id: 'vegetais', q: 'Você comeu salada sem reclamar?', a: ['Adoro salada.', 'Empurrei para o canto do prato.', 'Batata frita conta?'], clue: 'Perguntando para o brócolis o que ele achou…' }
];

export const ROUND = 5;

// Sorteia `n` perguntas diferentes. `rng` devolve número em [0, 1).
export function pick(rng = Math.random, n = ROUND) {
  const pool = [...QUESTIONS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}

// answers: índice escolhido (0, 1 ou 2) de cada pergunta. Devolve de 61 a 100.
export function score(answers) {
  const points = answers.reduce((n, a) => n + (2 - Math.min(2, Math.max(0, a | 0))), 0);
  const max = answers.length * 2 || 1;
  return Math.round(61 + (39 * points) / max);
}

export const VERDICTS = [
  { min: 97, title: 'Exemplo para os duendes', stamp: 'APROVADO COM LOUVOR', line: 'Os duendes pediram seu autógrafo e querem saber qual é o seu segredo.' },
  { min: 89, title: 'Comportado de primeira', stamp: 'APROVADO', line: 'Ficha quase impecável. O Papai Noel separou o papel de presente mais bonito.' },
  { min: 81, title: 'Aprovado com ressalvas', stamp: 'APROVADO COM RESSALVAS', line: 'O departamento de duendes ainda está investigando algumas atitudes de novembro.' },
  { min: 73, title: 'Sob investigação natalina', stamp: 'EM ANÁLISE', line: 'Nada grave. Os duendes só querem ouvir a sua versão dos fatos.' },
  { min: 66, title: 'Salvo pelo espírito de Natal', stamp: 'SALVO PELO NATAL', line: 'A rena Faísca depôs a seu favor e o caso foi encerrado com chocolate quente.' },
  { min: 0, title: 'Advogado dos duendes solicitado', stamp: 'RECURSO ACEITO', line: 'Seu advogado duende foi brilhante. O Papai Noel riu e mandou liberar.' }
];
export function verdict(percent) {
  return VERDICTS.find(v => percent >= v.min) || VERDICTS[VERDICTS.length - 1];
}

// Nome de exibição: só o primeiro nome ou apelido, sem caracteres de controle.
export function cleanName(text) {
  const s = String(text ?? '').replace(/[\u0000-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim();
  return Array.from(s).slice(0, 18).join('');
}
