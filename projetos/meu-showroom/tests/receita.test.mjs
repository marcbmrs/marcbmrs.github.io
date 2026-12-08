import test from 'node:test';
import assert from 'node:assert/strict';
import { lerNumero, lerReceita, formatarGrau } from '../scripts/receita.mjs';

test('leitor aceita vírgula, sinal e "plano"', () => {
  assert.equal(lerNumero('-1,25'), -1.25);
  assert.equal(lerNumero('+2'), 2);
  assert.equal(lerNumero(' plano '), 0);
  assert.equal(lerNumero(''), 0);
  assert.ok(Number.isNaN(lerNumero('abc')));
});

test('leitor identifica cada condição, intensidade e lente mais fina', () => {
  const leve = lerReceita({ od: { esf: '-2,00', cil: '-0,75' }, oe: { esf: '-1,50', cil: '0' }, adicao: '' });
  assert.equal(leve.valido, true);
  assert.deepEqual(leve.itens.map((i) => i.id), ['miopia', 'astigmatismo']);
  assert.equal(leve.itens[0].grau, 'leve');
  assert.match(leve.itens[1].texto, /olho direito\)/);
  assert.equal(leve.lenteFina, false);

  const alto = lerReceita({ od: { esf: '-3,50', cil: '-1,00' }, oe: { esf: '+1', cil: '' }, adicao: '+2,00' });
  assert.deepEqual(alto.itens.map((i) => i.id), ['miopia', 'hipermetropia', 'astigmatismo', 'presbiopia']);
  assert.equal(alto.lenteFina, true); // -3,50 + -1,00 = -4,50
  assert.equal(alto.multifocal, true);
});

test('receita vazia não habilita envio e valores absurdos viram erro', () => {
  assert.equal(lerReceita({ od: { esf: '' }, oe: {} }).vazio, true);
  assert.equal(lerReceita().valido, false);
  const erro = lerReceita({ od: { esf: '-25' }, oe: { cil: 'x' }, adicao: '-1' });
  assert.equal(erro.valido, false);
  assert.equal(erro.erros.length, 3);
});

test('grau formatado como na receita de papel', () => {
  assert.equal(formatarGrau(-1.25), '-1,25');
  assert.equal(formatarGrau(2), '+2,00');
  assert.equal(formatarGrau(0), '0,00');
});
