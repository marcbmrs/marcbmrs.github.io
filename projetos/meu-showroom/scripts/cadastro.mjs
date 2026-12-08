// Estrutura de cadastro das armações: é o que pedimos ao lojista e o que alimenta os filtros.
// Listas fechadas (formato, material, cor...) mantêm os filtros limpos: "Preto fosco" e
// "Preto brilhante" são a mesma cor no filtro, e o detalhe fica no campo livre "cor".

export const CATEGORIAS = ['Grau', 'Sol', 'Infantil'];
export const PUBLICOS = ['Feminino', 'Masculino', 'Unissex'];
export const ESTILOS = ['Leve', 'Clássico', 'Marcante', 'Colorido'];
export const FORMATOS = ['Redondo', 'Oval', 'Quadrado', 'Retangular', 'Gatinho', 'Aviador', 'Hexagonal', 'Esportivo', 'Máscara'];
export const MATERIAIS = ['Acetato', 'Metal', 'Titânio', 'TR90', 'Policarbonato', 'Acetato e metal'];
export const AROS = ['Fechado', 'Meio aro', 'Fio de metal', 'Sem aro'];

// Cor de filtro → amostra mostrada no botão.
export const CORES = {
  Preto: '#1d1d1f',
  Tartaruga: 'linear-gradient(135deg, #5a3417 0 30%, #b07a3c 30% 55%, #3d230f 55%)',
  Dourado: 'linear-gradient(135deg, #e6c878, #a8802e)',
  Prata: 'linear-gradient(135deg, #f1f2f4, #9da3aa)',
  Transparente: 'repeating-conic-gradient(#e7e9ec 0 25%, #ffffff 0 50%) 0 0 / 8px 8px',
  Vermelho: '#9e1f2c',
  Rosa: '#e7a4b6',
  Azul: '#2f5fae',
  Verde: '#4f6b3c',
  Marrom: '#8a5a2b',
  Cinza: '#6b6f75',
};

// Campos pedidos ao lojista, na ordem da planilha de cadastro.
export const CAMPOS = [
  { campo: 'id', rotulo: 'Código', obrigatorio: true, ajuda: 'Código ou referência da armação na loja.', exemplo: 'RB-3447' },
  { campo: 'nome', rotulo: 'Nome na vitrine', obrigatorio: true, ajuda: 'Formato + cor costuma funcionar bem. A Marcos Dev pode sugerir.', exemplo: 'Redonda dourada' },
  { campo: 'categoria', rotulo: 'Categoria', obrigatorio: true, valores: CATEGORIAS, ajuda: 'Infantil vale para grau e sol de criança.', exemplo: 'Grau' },
  { campo: 'publico', rotulo: 'Para quem', obrigatorio: true, valores: PUBLICOS, ajuda: 'Na dúvida, Unissex. Infantil também usa esta coluna.', exemplo: 'Unissex' },
  { campo: 'marca', rotulo: 'Marca', obrigatorio: false, ajuda: 'Deixe em branco se a loja não quiser mostrar.', exemplo: '' },
  { campo: 'preco', rotulo: 'Preço (R$)', obrigatorio: true, tipo: 'preco', ajuda: 'Preço normal da armação, sem lentes. Só número: 429 ou 429,90.', exemplo: '429' },
  { campo: 'promocao', rotulo: 'Preço promocional (R$)', obrigatorio: false, tipo: 'preco', ajuda: 'Só se estiver em promoção. Precisa ser menor que o preço.', exemplo: '' },
  { campo: 'formato', rotulo: 'Formato', obrigatorio: true, valores: FORMATOS, exemplo: 'Redondo' },
  { campo: 'material', rotulo: 'Material', obrigatorio: true, valores: MATERIAIS, exemplo: 'Metal' },
  { campo: 'aro', rotulo: 'Aro', obrigatorio: true, valores: AROS, exemplo: 'Fio de metal' },
  { campo: 'cor', rotulo: 'Cor (como a loja chama)', obrigatorio: true, ajuda: 'Texto livre: "Preto fosco", "Rosé translúcido".', exemplo: 'Dourado' },
  { campo: 'corBase', rotulo: 'Cor no filtro', obrigatorio: true, valores: Object.keys(CORES), exemplo: 'Dourado' },
  { campo: 'estilo', rotulo: 'Estilo', obrigatorio: true, valores: ESTILOS, ajuda: 'Usado no "Me ajude a escolher".', exemplo: 'Clássico' },
  { campo: 'medidas', rotulo: 'Medidas (lente-ponte-haste, mm)', obrigatorio: true, tipo: 'medidas', ajuda: 'Os três números gravados na haste.', exemplo: '49-21-145' },
  { campo: 'lente', rotulo: 'Cor da lente (sol)', obrigatorio: 'Sol', ajuda: 'Obrigatório para óculos de sol.', exemplo: '' },
  { campo: 'idade', rotulo: 'Faixa de idade (infantil)', obrigatorio: 'Infantil', ajuda: 'Obrigatório para infantil. Ex.: 5 a 8 anos.', exemplo: '' },
  { campo: 'detalhes', rotulo: 'Detalhes', obrigatorio: false, tipo: 'lista', ajuda: 'Separados por ponto e vírgula: Flexível; Plaquetas de silicone.', exemplo: '' },
  { campo: 'destaque', rotulo: 'Destaque', obrigatorio: false, tipo: 'sim-nao', ajuda: 'Sim para aparecer primeiro.', exemplo: 'Não' },
];

const precoValido = (valor) => typeof valor === 'number' && Number.isFinite(valor) && valor > 0;

// Confere uma armação já convertida (preço em número, medidas em lista) e devolve os problemas em português.
export function validarArmacao(produto) {
  const erros = [];
  for (const { campo, rotulo, obrigatorio, valores, tipo } of CAMPOS) {
    const valor = produto[campo];
    const vazio = valor === undefined || valor === null || valor === '' || (Array.isArray(valor) && valor.length === 0);
    const exigido = obrigatorio === true || obrigatorio === produto.categoria;
    if (vazio) {
      if (exigido) erros.push(`${rotulo}: obrigatório`);
      continue;
    }
    if (valores && !valores.includes(valor)) erros.push(`${rotulo}: "${valor}" não está na lista (${valores.join(', ')})`);
    if (tipo === 'preco' && !precoValido(valor)) erros.push(`${rotulo}: precisa ser um valor em reais maior que zero`);
    if (tipo === 'medidas' && !(Array.isArray(valor) && valor.length === 3 && valor.every((n) => Number.isInteger(n) && n >= 0))) erros.push(`${rotulo}: use três números, como 52-17-140`);
  }
  if (precoValido(produto.promocao) && precoValido(produto.preco) && produto.promocao >= produto.preco) erros.push('Preço promocional: precisa ser menor que o preço');
  return erros;
}

// Planilha modelo (CSV com ponto e vírgula, que o Excel em português abre direto).
export function modeloPlanilha() {
  const celula = (texto) => (/[;"\n]/.test(texto) ? `"${texto.replaceAll('"', '""')}"` : texto);
  const linha = (valores) => valores.map((valor) => celula(String(valor ?? ''))).join(';');
  const opcoes = (c) => (c.valores ? `Use: ${c.valores.join(' / ')}` : c.ajuda ?? '');
  return [
    linha(CAMPOS.map((c) => c.rotulo)),
    linha(CAMPOS.map((c) => (c.obrigatorio === true ? 'Obrigatório' : c.obrigatorio ? `Obrigatório para ${c.obrigatorio}` : 'Opcional'))),
    linha(CAMPOS.map(opcoes)),
    linha(CAMPOS.map((c) => c.exemplo)),
  ].join('\r\n') + '\r\n';
}
