import { CATEGORIAS } from './cadastro.mjs';

// Catálogo fictício da demonstração. Nenhum item representa estoque de uma ótica.
// Especificações e preços também são de exemplo: mostram ao lojista o que cada ficha pode trazer.
// Os campos seguem a estrutura de cadastro em cadastro.mjs (listas fechadas para os filtros).
// preco: preço normal da armação, sem lentes. promocao: preço promocional, quando houver.
// medidas: [largura da lente, ponte, haste] em mm, como vem gravado na haste da armação.
// soFrente480: fotos de frente antigas, que só existem em 480 px.
export const produtos = [
  { id: 'EX-001', nome: 'Gatinho vinho', categoria: 'Grau', publico: 'Feminino', estilo: 'Marcante', cor: 'Vinho', corBase: 'Vermelho', imagem: 'gatinho-vinho', destaque: true, soFrente480: true,
    preco: 389, material: 'Acetato', formato: 'Gatinho', aro: 'Fechado', medidas: [52, 17, 140] },
  { id: 'EX-002', nome: 'Redonda cristal', categoria: 'Grau', publico: 'Unissex', estilo: 'Leve', cor: 'Transparente', corBase: 'Transparente', imagem: 'redonda-cristal', destaque: true, soFrente480: true,
    preco: 349, promocao: 279, material: 'Acetato', formato: 'Redondo', aro: 'Fechado', medidas: [48, 20, 145] },
  { id: 'EX-003', nome: 'Retangular preta', categoria: 'Grau', publico: 'Masculino', estilo: 'Clássico', cor: 'Preto fosco', corBase: 'Preto', imagem: 'retangular-preta', soFrente480: true,
    preco: 329, material: 'Acetato', formato: 'Retangular', aro: 'Fechado', medidas: [54, 18, 145] },
  { id: 'EX-004', nome: 'Aviador grafite', categoria: 'Sol', publico: 'Unissex', estilo: 'Clássico', cor: 'Dourado', corBase: 'Dourado', imagem: 'sol-aviador', soFrente480: true,
    preco: 459, material: 'Metal', formato: 'Aviador', aro: 'Fechado', medidas: [58, 14, 140], lente: 'Verde-escura' },
  { id: 'EX-005', nome: 'Quadrada tartaruga', categoria: 'Sol', publico: 'Unissex', estilo: 'Marcante', cor: 'Tartaruga', corBase: 'Tartaruga', imagem: 'sol-quadrada', soFrente480: true,
    preco: 389, material: 'Acetato', formato: 'Quadrado', aro: 'Fechado', medidas: [53, 19, 145], lente: 'Marrom' },
  { id: 'EX-006', nome: 'Infantil azul', categoria: 'Infantil', publico: 'Unissex', estilo: 'Colorido', cor: 'Azul', corBase: 'Azul', imagem: 'infantil-azul', soFrente480: true,
    preco: 229, material: 'TR90', detalhes: ['Flexível'], formato: 'Retangular', aro: 'Fechado', medidas: [44, 15, 125], idade: '5 a 8 anos' },
  { id: 'EX-007', nome: 'Oval rosé', categoria: 'Grau', publico: 'Feminino', estilo: 'Leve', cor: 'Rosé translúcido', corBase: 'Rosa', imagem: 'oval-rose', soFrente480: true,
    preco: 359, material: 'Acetato', formato: 'Oval', aro: 'Fechado', medidas: [50, 18, 140] },
  { id: 'EX-008', nome: 'Redonda dourada', categoria: 'Grau', publico: 'Unissex', estilo: 'Clássico', cor: 'Dourado', corBase: 'Dourado', imagem: 'redonda-dourada', soFrente480: true,
    preco: 429, material: 'Metal', formato: 'Redondo', aro: 'Fio de metal', medidas: [49, 21, 145] },
  { id: 'EX-009', nome: 'Hexagonal dourada', categoria: 'Grau', publico: 'Feminino', estilo: 'Marcante', cor: 'Dourado', corBase: 'Dourado', imagem: 'hexagonal-dourada',
    preco: 489, promocao: 419, material: 'Metal', formato: 'Hexagonal', aro: 'Fio de metal', medidas: [51, 20, 145] },
  { id: 'EX-010', nome: 'Tartaruga clássica', categoria: 'Grau', publico: 'Unissex', estilo: 'Clássico', cor: 'Tartaruga', corBase: 'Tartaruga', imagem: 'tartaruga-classica',
    preco: 399, material: 'Acetato', formato: 'Quadrado', detalhes: ['Cantos suaves'], aro: 'Fechado', medidas: [51, 19, 145] },
  { id: 'EX-011', nome: 'Meio aro preta', categoria: 'Grau', publico: 'Masculino', estilo: 'Clássico', cor: 'Preto e prata', corBase: 'Preto', imagem: 'meio-aro-preta',
    preco: 449, material: 'Acetato e metal', formato: 'Retangular', aro: 'Meio aro', medidas: [54, 18, 145] },
  { id: 'EX-012', nome: 'Quadrada oliva', categoria: 'Grau', publico: 'Masculino', estilo: 'Marcante', cor: 'Verde-oliva', corBase: 'Verde', imagem: 'quadrada-oliva',
    preco: 379, material: 'Acetato', formato: 'Quadrado', aro: 'Fechado', medidas: [53, 19, 145] },
  { id: 'EX-013', nome: 'Fio prata', categoria: 'Grau', publico: 'Unissex', estilo: 'Leve', cor: 'Prata', corBase: 'Prata', imagem: 'fio-prata',
    preco: 890, material: 'Titânio', detalhes: ['Muito leve'], formato: 'Retangular', aro: 'Fio de metal', medidas: [53, 17, 145] },
  { id: 'EX-014', nome: 'Redonda âmbar', categoria: 'Sol', publico: 'Unissex', estilo: 'Clássico', cor: 'Âmbar', corBase: 'Marrom', imagem: 'redonda-ambar',
    preco: 419, material: 'Acetato', formato: 'Redondo', aro: 'Fechado', medidas: [49, 21, 145], lente: 'Marrom' },
  { id: 'EX-015', nome: 'Gatinho tartaruga', categoria: 'Sol', publico: 'Feminino', estilo: 'Marcante', cor: 'Tartaruga', corBase: 'Tartaruga', imagem: 'gatinho-tartaruga',
    preco: 439, material: 'Acetato', formato: 'Gatinho', aro: 'Fechado', medidas: [54, 18, 140], lente: 'Marrom' },
  { id: 'EX-016', nome: 'Esportiva espelhada', categoria: 'Sol', publico: 'Unissex', estilo: 'Marcante', cor: 'Grafite', corBase: 'Cinza', imagem: 'esportiva-espelhada',
    preco: 359, promocao: 299, material: 'TR90', detalhes: ['Flexível'], formato: 'Esportivo', aro: 'Meio aro', medidas: [64, 14, 125], lente: 'Azul espelhada' },
  { id: 'EX-017', nome: 'Máscara preta', categoria: 'Sol', publico: 'Unissex', estilo: 'Marcante', cor: 'Preto brilhante', corBase: 'Preto', imagem: 'mascara-preta',
    preco: 529, material: 'Policarbonato', formato: 'Máscara', detalhes: ['Lente única'], aro: 'Fechado', medidas: [140, 0, 135], lente: 'Cinza', tamanho: 'G' },
  { id: 'EX-018', nome: 'Infantil vermelha', categoria: 'Infantil', publico: 'Unissex', estilo: 'Colorido', cor: 'Vermelho', corBase: 'Vermelho', imagem: 'infantil-vermelha',
    preco: 239, material: 'TR90', detalhes: ['Flexível'], formato: 'Retangular', aro: 'Fechado', medidas: [46, 16, 130], idade: '6 a 9 anos' },
  { id: 'EX-019', nome: 'Infantil rosa', categoria: 'Infantil', publico: 'Unissex', estilo: 'Leve', cor: 'Rosa translúcido', corBase: 'Rosa', imagem: 'infantil-rosa',
    preco: 219, material: 'TR90', detalhes: ['Flexível'], formato: 'Oval', aro: 'Fechado', medidas: [43, 15, 125], idade: '4 a 7 anos' },
  { id: 'EX-020', nome: 'Infantil verde esportiva', categoria: 'Infantil', publico: 'Unissex', estilo: 'Colorido', cor: 'Verde', corBase: 'Verde', imagem: 'infantil-verde-esportiva',
    preco: 269, promocao: 229, material: 'TR90', detalhes: ['Flexível', 'Ponteiras de silicone'], formato: 'Retangular', aro: 'Fechado', medidas: [47, 16, 130], idade: '7 a 10 anos' },
];


export const categorias = CATEGORIAS;

// Preço que o cliente paga agora: o promocional, quando houver.
export const precoFinal = (produto) => produto.promocao ?? produto.preco ?? null;

export function formatarPreco(valor) {
  if (typeof valor !== 'number') return 'Preço sob consulta';
  const inteiro = Number.isInteger(valor);
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: inteiro ? 0 : 2, maximumFractionDigits: 2 }).replace(/\u00a0/g, ' ');
}

export function descontoPercentual(produto) {
  if (!produto.promocao || !produto.preco || produto.promocao >= produto.preco) return 0;
  return Math.round((1 - produto.promocao / produto.preco) * 100);
}

// Texto curto para mensagens: "Gatinho vinho (EX-001) · R$ 389".
export const rotuloComPreco = (produto) => `${produto.nome} (${produto.id}) · ${formatarPreco(precoFinal(produto))}`;

const normalizar = (valor) => String(valor ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLocaleLowerCase('pt-BR').trim();

export function filtrarProdutos(lista, { categoria = 'Todos', busca = '' } = {}) {
  const termo = normalizar(busca);
  return lista.filter((produto) =>
    (categoria === 'Todos' || produto.categoria === categoria) &&
    (!termo || [produto.nome, produto.id, produto.categoria, produto.cor, produto.corBase, produto.estilo, produto.material, produto.formato, produto.publico, produto.marca].some((campo) => normalizar(campo).includes(termo)))
  );
}

export function contarPorCategoria(lista) {
  const contagem = { Todos: lista.length };
  for (const categoria of categorias) contagem[categoria] = 0;
  for (const produto of lista) contagem[produto.categoria] = (contagem[produto.categoria] ?? 0) + 1;
  return contagem;
}

// Assistente "Me ajude a escolher": para quem → uso → impressão.
// Crianças só recebem armações infantis; adultos nunca recebem infantis.
export function sugerirArmacoes(lista, { para = 'mim', uso = 'Grau', impressao = 'Tanto faz' } = {}, limite = 3) {
  const categoria = para === 'crianca' ? 'Infantil' : uso;
  const pontuar = (produto) => (impressao !== 'Tanto faz' && produto.estilo === impressao ? 2 : 0) + (produto.destaque ? 1 : 0);
  return lista
    .filter((produto) => produto.categoria === categoria)
    .map((produto, ordem) => ({ produto, pontos: pontuar(produto), ordem }))
    .sort((a, b) => b.pontos - a.pontos || a.ordem - b.ordem)
    .slice(0, limite)
    .map(({ produto }) => produto);
}

// "Combina com": mesmo estilo vale mais que mesma categoria; infantil só combina com infantil.
export function combinaCom(lista, produto, limite = 2) {
  const infantil = produto.categoria === 'Infantil';
  return lista
    .filter((item) => item.id !== produto.id && (item.categoria === 'Infantil') === infantil)
    .map((item, ordem) => ({ item, pontos: (item.estilo === produto.estilo ? 2 : 0) + (item.categoria === produto.categoria ? 1 : 0), ordem }))
    .filter(({ pontos }) => pontos > 0)
    .sort((a, b) => b.pontos - a.pontos || a.ordem - b.ordem)
    .slice(0, limite)
    .map(({ item }) => item);
}

// Tamanho pela largura da lente (adulto): até 48 mm é P, até 53 mm é M, acima é G.
export function tamanhoDaArmacao(produto) {
  if (produto.tamanho) return produto.tamanho;
  if (produto.categoria === 'Infantil') return 'Infantil';
  const [lente] = produto.medidas ?? [];
  if (!lente) return null;
  return lente <= 48 ? 'P' : lente <= 53 ? 'M' : 'G';
}

// Linhas da ficha técnica, na ordem em que aparecem para o cliente.
export function especificacoes(produto) {
  const linhas = [
    ['Marca', produto.marca],
    ['Material', produto.material],
    ['Formato', produto.formato],
    ['Aro', produto.aro],
    ['Cor', produto.cor],
    ['Detalhes', produto.detalhes?.join(' · ')],
    produto.categoria === 'Sol'
      ? ['Lentes', `${produto.lente} · proteção UV400`]
      : ['Lentes', 'Pronta para lentes de grau'],
    ['Indicada para', produto.idade ? `Crianças de ${produto.idade}` : produto.publico && produto.publico !== 'Unissex' ? `Adultos · ${produto.publico.toLocaleLowerCase('pt-BR')}` : 'Adultos'],
    ['Código', produto.id],
  ];
  return linhas.filter(([, valor]) => valor);
}

// Quatro fotos por armação. As fotos de frente antigas só existem em 480 px.
export const vistas = [
  ['frente', 'Frente'],
  ['tres-quartos', 'Três-quartos'],
  ['lateral', 'Lateral'],
  ['detalhe', 'Detalhe'],
];

export function fotosDoProduto(produto) {
  return vistas.map(([id, rotulo]) => ({
    id,
    rotulo,
    base: id === 'frente' ? produto.imagem : `${produto.imagem}-${id}`,
    larguras: id === 'frente' && produto.soFrente480 ? [480] : [480, 960],
  }));
}

export function limparFavoritos(ids, lista) {
  const validos = new Set(lista.map((produto) => produto.id));
  return [...new Set(Array.isArray(ids) ? ids : [])].filter((id) => validos.has(id));
}

export function alternarFavorito(ids, id) {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
}

export function mensagemDeConsulta(produto) {
  if (!produto?.id || !produto?.nome) throw new Error('Produto inválido');
  return `Olá! Vi a armação ${rotuloComPreco(produto)} na vitrine de vocês. Gostaria de confirmar a disponibilidade e saber mais sobre esse modelo.`;
}

export function mensagemDeLista(lista, introducao = 'Separei estes modelos na vitrine de vocês:') {
  if (!Array.isArray(lista) || lista.length === 0) throw new Error('Lista vazia');
  if (lista.length === 1) return mensagemDeConsulta(lista[0]);
  const itens = lista.map((produto) => `• ${rotuloComPreco(produto)}`).join('\n');
  return `Olá! ${introducao}\n${itens}\nGostaria de confirmar a disponibilidade e saber mais sobre eles.`;
}

export const mensagemGeral = 'Olá! Vim pela vitrine de vocês e gostaria de tirar uma dúvida.';

export function linkWhatsApp(numero, produtoOuTexto) {
  if (!/^\d{10,15}$/.test(String(numero))) throw new Error('Número internacional inválido');
  const texto = typeof produtoOuTexto === 'string' ? produtoOuTexto : mensagemDeConsulta(produtoOuTexto);
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}
