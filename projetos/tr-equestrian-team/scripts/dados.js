// Textos e fatos do site. Tudo lido no perfil público @trequestrianteam em 16/12/2026.
// WhatsApp, e-mail, endereço e CNPJ passados por Marcos em 19/12/2026 (os três últimos ficam no final do index.html). Preços não foram confirmados.
const DADOS = {
  whatsapp: '5551991663566',
  instagram: 'https://www.instagram.com/trequestrianteam/',
  aula: {
    quem: ['Eu', 'Meu filho ou filha', 'Nós dois'],
    nivel: ['Clube do Pônei', 'Iniciante', 'Competição'], // categorias e alturas passadas por Marcos em 19/12/2026
    altura: ['0,60 m', '0,80 m', '0,90 m', '1,00 m', '1,10 m', '1,20 m', '1,30 m'], // só aparece em Competição
    quando: ['Durante a semana', 'No fim de semana'],
    quandoPonei: ['Terça a sexta', 'Sábado'], // domingo saiu porque lota; segunda a hípica fecha
  },
  // Post de dezembro de 2025 sobre o Clube do Pônei. Falta a equipe confirmar se segue valendo.
  ponei: {
    'Terça a sexta': ['Manhã', 'Tarde'], // a equipe combina a hora na conversa
    Sábado: ['8h às 11h', '14h às 16h'],
  },
  casa: [
    { hora: 'Manhã', titulo: 'Piquete todo dia', texto: 'Espaço para ele se soltar, com pasto e água à vontade.' },
    { hora: 'Tarde', titulo: 'Picadeiro coberto', texto: 'Choveu ou o sol está forte demais? O treino continua embaixo do telhado.' },
    { hora: 'Noite', titulo: 'Baia para descansar', texto: 'Cocheira espaçosa para o teu cavalo dormir bem depois do treino.' },
  ],
  conquistas: [
    { numero: '10', rotulo: 'anos de equipe', texto: 'A festa foi em março de 2026, com prova em casa.' },
    { numero: '9', rotulo: 'medalhas', texto: 'No Campeonato Brasileiro de 2023, no Rio de Janeiro.' },
    { numero: '6º', rotulo: 'lugar no Brasil', texto: 'Na série principal de escolas, no mesmo campeonato.' },
    { numero: '2', rotulo: 'etapas em casa', texto: 'A 1ª e a 5ª da Copa Rio Grande de Hipismo de 2026.' },
  ],
};
if (typeof module !== 'undefined') module.exports = DADOS;
