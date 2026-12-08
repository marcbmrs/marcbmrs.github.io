import test from 'node:test';
import assert from 'node:assert/strict';
import { recomendarLente, resumoDaLente, mensagemOrcamento } from '../scripts/orcamento.mjs';
import { lerReceita } from '../scripts/receita.mjs';
import { produtos } from '../scripts/catalogo.mjs';

test('lente sugerida muda com perfil, rotina e adição da receita', () => {
  assert.equal(recomendarLente({ perfil: 'x' }), null);
  assert.equal(recomendarLente({ perfil: 'adulto' }).base.id, 'visao-simples');
  assert.equal(recomendarLente({ perfil: '40mais' }).base.id, 'multifocal');
  assert.equal(recomendarLente({ perfil: 'adulto', adicao: 1.5 }).base.id, 'multifocal', 'adição na receita pede multifocal');
  assert.equal(recomendarLente({ perfil: 'crianca', adicao: 1.5 }).base.id, 'visao-simples');
  assert.ok(recomendarLente({ perfil: 'crianca' }).extra);

  const rotina = recomendarLente({ perfil: 'adulto', usos: ['telas', 'sol', 'dirigir', 'invalido'] });
  assert.deepEqual(rotina.tratamentos.map((t) => t.id), ['antirreflexo', 'filtro-azul', 'fotossensivel']);
  assert.deepEqual(rotina.usos, ['telas', 'sol', 'dirigir']);
  assert.equal(resumoDaLente(rotina), 'Lente de visão simples com antirreflexo, filtro de luz azul e fotossensível');
});

test('orçamento completo leva armação, lente e receita', () => {
  const receita = lerReceita({ od: { esf: '-2,25', cil: '-0,75' }, oe: { esf: '-1,75' }, adicao: '+1,5' });
  const lente = recomendarLente({ perfil: '40mais', usos: ['telas'], adicao: receita.adicao });
  const texto = mensagemOrcamento({ armacoes: [produtos[0]], lente, receita });
  assert.match(texto, /^Olá! Quero um orçamento de óculos\./);
  assert.match(texto, /Armação: Gatinho vinho \(EX-001\) · R\$ 389\n/);
  assert.match(texto, /Lente sugerida na vitrine: lente multifocal com antirreflexo e filtro de luz azul\./);
  assert.match(texto, /Para: mais de 40 anos\./);
  assert.match(texto, /Rotina: muito celular ou computador\./);
  assert.match(texto, /Olho direito: esf -2,25 \/ cil -0,75/);
  assert.match(texto, /Adição: \+1,50/);
  assert.doesNotMatch(texto, /foto da receita/);
  assert.doesNotMatch(texto, /d.?olho/i);
});

test('orçamento direto funciona sem nada preenchido e com favoritos', () => {
  const direto = mensagemOrcamento();
  assert.match(direto, /Quero um orçamento de óculos\.\n\nPosso mandar a foto da receita por aqui\.\n\nPodem me passar o orçamento\?$/);
  const comLista = mensagemOrcamento({ armacoes: produtos.slice(0, 2) });
  assert.match(comLista, /Armações que separei:\n• Gatinho vinho \(EX-001\) · R\$ 389\n• Redonda cristal \(EX-002\) · R\$ 279\n/);
  const receitaVazia = lerReceita();
  assert.match(mensagemOrcamento({ receita: receitaVazia }), /foto da receita/);
});
