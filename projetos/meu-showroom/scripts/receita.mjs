// Leitor de receita: traduz os números do papel em linguagem simples.
// Adaptado do leitor criado para a prévia da Ótica D'Olho. Não guarda nada:
// os valores só saem do aparelho se o cliente mandar a mensagem para a loja.

export function lerNumero(valor) {
  if (valor === undefined || valor === null) return 0;
  const texto = String(valor).trim().toLowerCase().replace(/\s+/g, '').replace(',', '.');
  if (texto === '' || texto === 'pl' || texto === 'plano' || texto === '0') return 0;
  if (!/^[+-]?\d{1,2}(\.\d{1,2})?$/.test(texto)) return NaN;
  return Number(texto);
}

function intensidade(valor) {
  const absoluto = Math.abs(valor);
  if (absoluto === 0) return null;
  if (absoluto <= 3) return 'leve';
  if (absoluto <= 6) return 'moderado';
  return 'alto';
}

export function lerReceita({ od = {}, oe = {}, adicao } = {}) {
  const erros = [];
  const olhos = {};
  for (const [lado, nome, dados] of [['od', 'olho direito', od], ['oe', 'olho esquerdo', oe]]) {
    const esf = lerNumero(dados.esf);
    const cil = lerNumero(dados.cil);
    if (Number.isNaN(esf) || Math.abs(esf) > 20) erros.push(`Esférico do ${nome}: use um número como -1,25 ou +2,00.`);
    if (Number.isNaN(cil) || Math.abs(cil) > 8) erros.push(`Cilíndrico do ${nome}: use um número como -0,75.`);
    olhos[lado] = { nome, esf, cil };
  }
  const ad = lerNumero(adicao);
  if (Number.isNaN(ad) || ad < 0 || ad > 4) erros.push('Adição: use um número positivo, como +1,50.');
  if (erros.length) return { valido: false, erros, itens: [] };

  const vazio = ['od', 'oe'].every((lado) => olhos[lado].esf === 0 && olhos[lado].cil === 0) && ad === 0;
  if (vazio) return { valido: false, erros: [], itens: [], vazio: true };

  const juntar = (lados) => lados.map((lado) => olhos[lado].nome).join(' e ');
  const onde = (filtro) => ['od', 'oe'].filter((lado) => filtro(olhos[lado]));
  const itens = [];

  const miopes = onde((olho) => olho.esf < 0);
  if (miopes.length) {
    const pior = Math.min(...miopes.map((lado) => olhos[lado].esf));
    itens.push({ id: 'miopia', titulo: 'Miopia', grau: intensidade(pior),
      texto: `Sinal negativo no esférico (${juntar(miopes)}): dificuldade para enxergar de longe, como placas e a TV.` });
  }
  const hiper = onde((olho) => olho.esf > 0);
  if (hiper.length) {
    const pior = Math.max(...hiper.map((lado) => olhos[lado].esf));
    itens.push({ id: 'hipermetropia', titulo: 'Hipermetropia', grau: intensidade(pior),
      texto: `Sinal positivo no esférico (${juntar(hiper)}): o olho faz mais esforço para focar, principalmente de perto.` });
  }
  const astig = onde((olho) => olho.cil !== 0);
  if (astig.length) {
    const pior = Math.max(...astig.map((lado) => Math.abs(olhos[lado].cil)));
    itens.push({ id: 'astigmatismo', titulo: 'Astigmatismo', grau: intensidade(pior),
      texto: `Há valor no cilíndrico (${juntar(astig)}): a imagem pode ficar distorcida ou "esticada". O eixo diz a direção dessa correção.` });
  }
  if (ad > 0) {
    itens.push({ id: 'presbiopia', titulo: 'Presbiopia (vista cansada)', grau: null,
      texto: 'A adição é o reforço para enxergar de perto. Com ela, dá para fazer óculos de leitura ou multifocal.' });
  }

  const maiorGrau = Math.max(...['od', 'oe'].map((lado) => Math.max(Math.abs(olhos[lado].esf), Math.abs(olhos[lado].esf + olhos[lado].cil))));
  return { valido: true, erros: [], itens, olhos, adicao: ad, lenteFina: maiorGrau >= 4, multifocal: ad > 0 };
}

export const formatarGrau = (numero) => (numero > 0 ? `+${numero.toFixed(2)}` : numero.toFixed(2)).replace('.', ',');
