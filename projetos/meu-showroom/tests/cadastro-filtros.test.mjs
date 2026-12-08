import test from 'node:test';
import assert from 'node:assert/strict';
import { produtos, precoFinal, formatarPreco, descontoPercentual, especificacoes } from '../scripts/catalogo.mjs';
import { CAMPOS, validarArmacao, modeloPlanilha } from '../scripts/cadastro.mjs';
import {
  aplicarFiltros, contarOpcoes, alternarOpcao, totalEscolhido, ordenarProdutos,
  facetasVisiveis, opcoesDisponiveis, faixaDePreco,
} from '../scripts/filtros.mjs';

const porId = (id) => produtos.find((p) => p.id === id);
const ids = (lista) => lista.map((p) => p.id);

test('as 20 armações da demonstração seguem a estrutura de cadastro', () => {
  for (const produto of produtos) assert.deepEqual(validarArmacao(produto), [], produto.id);
});

test('validação aponta campo fora da lista, preço inválido e campos condicionais', () => {
  const base = { ...porId('EX-004') };
  assert.deepEqual(validarArmacao({ ...base, formato: 'Borboleta' }), ['Formato: "Borboleta" não está na lista (Redondo, Oval, Quadrado, Retangular, Gatinho, Aviador, Hexagonal, Esportivo, Máscara)']);
  assert.deepEqual(validarArmacao({ ...base, lente: '' }), ['Cor da lente (sol): obrigatório']);
  assert.deepEqual(validarArmacao({ ...base, preco: 0 }), ['Preço (R$): precisa ser um valor em reais maior que zero']);
  assert.deepEqual(validarArmacao({ ...base, promocao: 500 }), ['Preço promocional: precisa ser menor que o preço']);
  assert.deepEqual(validarArmacao({ ...porId('EX-003'), idade: undefined }), [], 'idade só é exigida no infantil');
  assert.deepEqual(validarArmacao({ ...porId('EX-006'), idade: '' }), ['Faixa de idade (infantil): obrigatório']);
});

test('planilha modelo tem uma coluna por campo e abre no Excel em português', () => {
  const linhas = modeloPlanilha().trimEnd().split('\r\n');
  assert.equal(linhas.length, 4);
  assert.equal(linhas[0].split(';').length, CAMPOS.length);
  assert.match(linhas[0], /^Código;Nome na vitrine;Categoria;Para quem;Marca;Preço \(R\$\);Preço promocional \(R\$\)/);
  assert.match(linhas[2], /Use: Grau \/ Sol \/ Infantil/);
});

test('preço: promocional vale, formato brasileiro e desconto arredondado', () => {
  assert.equal(precoFinal(porId('EX-002')), 279);
  assert.equal(precoFinal(porId('EX-001')), 389);
  assert.equal(formatarPreco(389), 'R$ 389');
  assert.equal(formatarPreco(1299.9), 'R$ 1.299,90');
  assert.equal(formatarPreco(undefined), 'Preço sob consulta');
  assert.equal(descontoPercentual(porId('EX-002')), 20);
  assert.equal(descontoPercentual(porId('EX-001')), 0);
  assert.equal(faixaDePreco(porId('EX-016')), 'Até R$ 300'); // 299 em promoção
  assert.equal(faixaDePreco(porId('EX-013')), 'Acima de R$ 800');
});

test('filtros somam dentro do grupo e cruzam entre grupos', () => {
  const douradoOuPrata = aplicarFiltros(produtos, { cor: ['Dourado', 'Prata'] });
  assert.deepEqual(ids(douradoOuPrata), ['EX-004', 'EX-008', 'EX-009', 'EX-013']);
  const soGrau = aplicarFiltros(produtos, { cor: ['Dourado', 'Prata'], formato: ['Redondo'] });
  assert.deepEqual(ids(soGrau), ['EX-008']);
  assert.deepEqual(ids(aplicarFiltros(produtos, { oferta: ['Em promoção'] })), ['EX-002', 'EX-009', 'EX-016', 'EX-020']);
  assert.equal(aplicarFiltros(produtos, {}).length, 20);
});

test('contagem de cada opção considera os outros grupos já escolhidos', () => {
  const cores = contarOpcoes(produtos, { formato: ['Redondo'], cor: ['Preto'] }, 'cor');
  assert.deepEqual(cores, { Transparente: 1, Dourado: 1, Marrom: 1 });
  assert.equal(contarOpcoes(produtos, {}, 'publico').Feminino, 4);
});

test('escolher e desfazer opções, e contar o total escolhido', () => {
  let selecao = alternarOpcao({}, 'cor', 'Preto');
  selecao = alternarOpcao(selecao, 'publico', 'Feminino');
  assert.equal(totalEscolhido(selecao), 2);
  selecao = alternarOpcao(selecao, 'cor', 'Preto');
  assert.deepEqual(selecao, { publico: ['Feminino'] });
});

test('ordenar por preço usa o promocional e mantém a ordem nos empates', () => {
  const menor = ordenarProdutos(produtos, 'menor-preco');
  assert.deepEqual(ids(menor).slice(0, 3), ['EX-019', 'EX-006', 'EX-020']); // 219, 229, 229 (promo): empate fica na ordem do catálogo
  assert.equal(ordenarProdutos(produtos, 'maior-preco')[0].id, 'EX-013');
  assert.deepEqual(ids(ordenarProdutos(produtos)), ids(produtos));
  const semPreco = [{ id: 'A' }, { id: 'B', preco: 100 }];
  assert.deepEqual(ids(ordenarProdutos(semPreco, 'maior-preco')), ['B', 'A']);
});

test('grupo sem variedade no catálogo não aparece; marca só quando a loja manda', () => {
  const visiveis = facetasVisiveis(produtos).map((f) => f.id);
  assert.ok(visiveis.includes('cor') && visiveis.includes('preco') && visiveis.includes('oferta'));
  assert.ok(!visiveis.includes('marca'), 'demonstração não atribui marca');
  const comMarca = [{ ...porId('EX-001'), marca: 'Zeta' }, { ...porId('EX-003'), marca: 'Alfa' }];
  assert.deepEqual(opcoesDisponiveis(comMarca, 'marca'), ['Alfa', 'Zeta']);
  assert.deepEqual(opcoesDisponiveis(produtos, 'material'), ['Acetato', 'Metal', 'Titânio', 'TR90', 'Policarbonato', 'Acetato e metal']);
});

test('ficha técnica mostra detalhes e público adulto', () => {
  const ficha = Object.fromEntries(especificacoes(porId('EX-020')));
  assert.equal(ficha.Detalhes, 'Flexível · Ponteiras de silicone');
  assert.equal(Object.fromEntries(especificacoes(porId('EX-001')))['Indicada para'], 'Adultos · feminino');
  assert.equal(Object.fromEntries(especificacoes(porId('EX-002')))['Indicada para'], 'Adultos');
});
