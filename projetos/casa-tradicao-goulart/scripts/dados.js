// Fatos públicos da Casa (lidos em 20/12/2026) e opções do montador.
export const CASA = {
  nome: 'Casa Tradição Goulart',
  desde: 1991,
  lugar: 'Águas Claras, Viamão, RS-040',
  capacidade: 100, // "até 100 pessoas", página de eventos
  whatsapp: '555134981004', // o mesmo do site oficial (wa.me, lido em 20/12/2026); Marcos pediu no conceito em 20/12/2026
};

// Ocasiões citadas na página de eventos da Casa. "forma" é a montagem ilustrativa da maquete.
export const OCASIOES = [
  { id: 'palestra', nome: 'Palestra', forma: 'auditorio', montagem: 'Cadeiras em fila, de frente para o telão' },
  { id: 'curso', nome: 'Curso ou workshop', forma: 'trabalho', montagem: 'Mesas de trabalho, todos virados para a frente' },
  { id: 'premiacao', nome: 'Premiação', forma: 'rodas', palco: true, montagem: 'Mesas redondas, com palco na ponta' },
  { id: 'coquetel', nome: 'Coquetel', forma: 'bistro', montagem: 'Mesas altas, gente em pé circulando' },
  { id: 'festa', nome: 'Festa ou confraternização', forma: 'rodas', montagem: 'Mesas redondas, todo mundo se vendo' },
];

export const PERIODOS = [
  { id: 'manha', nome: 'Manhã' },
  { id: 'tarde', nome: 'Tarde' },
  { id: 'noite', nome: 'Noite' },
];
