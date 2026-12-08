import test from 'node:test';
import assert from 'node:assert/strict';
import {
  produtos, filtrarProdutos, contarPorCategoria, sugerirArmacoes, combinaCom,
  limparFavoritos, alternarFavorito, mensagemDeConsulta, mensagemDeLista, linkWhatsApp,
  especificacoes, tamanhoDaArmacao, fotosDoProduto,
} from '../scripts/catalogo.mjs';
import { existsSync } from 'node:fs';
import { temas, resolverTema, temaPadrao } from '../scripts/temas.mjs';

test('filtros combinam categoria e busca sem depender de acentos', () => {
  assert.deepEqual(filtrarProdutos(produtos, { categoria: 'Grau', busca: 'rose' }).map((p) => p.id), ['EX-007']);
  assert.deepEqual(filtrarProdutos(produtos, { categoria: 'Sol', busca: 'aviador' }).map((p) => p.id), ['EX-004']);
  assert.deepEqual(filtrarProdutos(produtos, { categoria: 'Infantil', busca: 'vinho' }), []);
});

test('contagem por categoria soma o catálogo inteiro', () => {
  const contagem = contarPorCategoria(produtos);
  assert.deepEqual(contagem, { Todos: 20, Grau: 10, Sol: 6, Infantil: 4 });
  assert.deepEqual(contarPorCategoria([]), { Todos: 0, Grau: 0, Sol: 0, Infantil: 0 });
});

test('assistente respeita para quem, uso e impressão', () => {
  const leves = sugerirArmacoes(produtos, { para: 'mim', uso: 'Grau', impressao: 'Leve' });
  assert.equal(leves.length, 3);
  assert.equal(leves[0].id, 'EX-002', 'leve e em destaque vem primeiro');
  assert.ok(leves.slice(0, 2).every((p) => p.estilo === 'Leve'));
  assert.ok(leves.every((p) => p.categoria === 'Grau'));

  const sol = sugerirArmacoes(produtos, { para: 'mim', uso: 'Sol', impressao: 'Marcante' });
  assert.equal(sol.length, 3);
  assert.ok(sol.every((p) => p.categoria === 'Sol' && p.estilo === 'Marcante'));

  const crianca = sugerirArmacoes(produtos, { para: 'crianca', uso: 'Sol', impressao: 'Marcante' });
  assert.ok(crianca.length > 0 && crianca.every((p) => p.categoria === 'Infantil'), 'criança só recebe infantil');
});

test('combina com prioriza estilo e não mistura infantil com adulto', () => {
  const gatinho = produtos.find((p) => p.id === 'EX-001');
  const sugestoes = combinaCom(produtos, gatinho);
  assert.equal(sugestoes[0].id, 'EX-009', 'mesmo estilo e mesma categoria vêm primeiro');
  assert.ok(sugestoes.every((p) => p.estilo === 'Marcante'));
  assert.ok(sugestoes.every((p) => p.id !== 'EX-001' && p.categoria !== 'Infantil'));
  const infantil = produtos.find((p) => p.id === 'EX-006');
  const paraCriancas = combinaCom(produtos, infantil);
  assert.ok(paraCriancas.length > 0 && paraCriancas.every((p) => p.categoria === 'Infantil'));
});

test('favoritos descartam ids inválidos e repetidos e alternam', () => {
  assert.deepEqual(limparFavoritos(['EX-001', 'XX-999', 'EX-001', 'EX-004'], produtos), ['EX-001', 'EX-004']);
  assert.deepEqual(limparFavoritos('lixo', produtos), []);
  assert.deepEqual(alternarFavorito(['EX-001'], 'EX-002'), ['EX-001', 'EX-002']);
  assert.deepEqual(alternarFavorito(['EX-001', 'EX-002'], 'EX-001'), ['EX-002']);
});

test('consulta identifica o modelo escolhido e prepara link internacional', () => {
  const produto = produtos[0];
  const mensagem = mensagemDeConsulta(produto);
  assert.match(mensagem, /Gatinho vinho \(EX-001\) · R\$ 389 na vitrine/);
  const url = new URL(linkWhatsApp('5551980109047', produto));
  assert.equal(url.host, 'wa.me');
  assert.equal(url.pathname, '/5551980109047');
  assert.equal(url.searchParams.get('text'), mensagem);
  assert.throws(() => linkWhatsApp('+55 51 98010-9047', produto), /Número internacional inválido/);
});

test('mensagem de lista reúne vários modelos numa única conversa', () => {
  const mensagem = mensagemDeLista(produtos.slice(0, 2));
  assert.match(mensagem, /• Gatinho vinho \(EX-001\) · R\$ 389\n• Redonda cristal \(EX-002\) · R\$ 279\n/);
  assert.equal(mensagemDeLista([produtos[0]]), mensagemDeConsulta(produtos[0]));
  assert.throws(() => mensagemDeLista([]), /Lista vazia/);
  const url = new URL(linkWhatsApp('5551980109047', mensagem));
  assert.equal(url.searchParams.get('text'), mensagem);
});

test('temas são seis lojas completas e valor desconhecido cai no padrão', () => {
  assert.deepEqual(Object.keys(temas), ['luxuosa', 'acolhedora', 'moderna', 'classica', 'vibrante', 'fresca']);
  assert.equal(new Set(Object.values(temas).map((t) => t.loja)).size, 6, 'cada tema é uma loja diferente');
  for (const tema of Object.values(temas)) {
    assert.ok(tema.loja && tema.rotulo && tema.titulo.length === 2 && tema.texto);
    assert.ok(produtos.some((p) => p.id === tema.heroProduto));
    assert.match(tema.corTema, /^#[0-9A-F]{6}$/i);
  }
  assert.equal(resolverTema('moderna'), 'moderna');
  assert.ok(Object.values(temas).every((t) => !/d.?olho/i.test(t.loja)), 'nenhum tema usa o nome de cliente real');
  assert.equal(resolverTema('__proto__'), temaPadrao);
  assert.equal(resolverTema(null), temaPadrao);
});

test('catálogo tem 20 armações com códigos únicos e ficha técnica completa', () => {
  assert.equal(produtos.length, 20);
  assert.equal(new Set(produtos.map((p) => p.id)).size, 20);
  for (const produto of produtos) {
    assert.ok(produto.material && produto.formato && produto.aro, `${produto.id} sem material, formato ou aro`);
    assert.equal(produto.medidas.length, 3, `${produto.id} sem medidas`);
    if (produto.categoria === 'Sol') assert.ok(produto.lente, `${produto.id} sem cor de lente`);
    if (produto.categoria === 'Infantil') assert.ok(produto.idade, `${produto.id} sem faixa de idade`);
  }
});

test('tamanho sai da largura da lente e respeita infantil e exceções', () => {
  const porId = (id) => produtos.find((p) => p.id === id);
  assert.equal(tamanhoDaArmacao(porId('EX-002')), 'P'); // lente 48
  assert.equal(tamanhoDaArmacao(porId('EX-001')), 'M'); // lente 52
  assert.equal(tamanhoDaArmacao(porId('EX-003')), 'G'); // lente 54
  assert.equal(tamanhoDaArmacao(porId('EX-006')), 'Infantil');
  assert.equal(tamanhoDaArmacao(porId('EX-017')), 'G'); // máscara: lente única
});

test('ficha técnica mostra lentes de sol e público certo', () => {
  const sol = Object.fromEntries(especificacoes(produtos.find((p) => p.id === 'EX-014')));
  assert.equal(sol.Lentes, 'Marrom · proteção UV400');
  assert.equal(sol['Indicada para'], 'Adultos');
  const infantil = Object.fromEntries(especificacoes(produtos.find((p) => p.id === 'EX-019')));
  assert.equal(infantil.Lentes, 'Pronta para lentes de grau');
  assert.equal(infantil['Indicada para'], 'Crianças de 4 a 7 anos');
});

test('cada armação tem quatro fotos e todos os arquivos existem', () => {
  for (const produto of produtos) {
    const fotos = fotosDoProduto(produto);
    assert.deepEqual(fotos.map((f) => f.id), ['frente', 'tres-quartos', 'lateral', 'detalhe']);
    for (const foto of fotos) for (const largura of foto.larguras) for (const formato of ['avif', 'webp']) {
      const arquivo = new URL(`../assets/images/${foto.base}-${largura}w.${formato}`, import.meta.url);
      assert.ok(existsSync(arquivo), `falta ${foto.base}-${largura}w.${formato}`);
    }
  }
});
