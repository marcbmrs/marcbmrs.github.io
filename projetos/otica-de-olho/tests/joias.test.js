// Rodar na pasta do projeto: node --test tests/
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const J = require('../scripts/joias-logica.js');
const raiz = path.join(__dirname, '..');

test('catálogo de exemplo é coerente', () => {
  const ids = new Set();
  for (const p of J.CATALOGO) {
    assert.ok(!ids.has(p.id), `id repetido: ${p.id}`); ids.add(p.id);
    assert.ok(J.TIPOS[p.tipo], p.id);
    assert.ok(J.ESTILOS[p.estilo], p.id);
    assert.ok(p.preco > 0, p.id);
    assert.ok(p.perfis.length && p.perfis.every((x) => J.PERFIS[x]), p.id);
  }
  // Todo perfil tem ao menos 3 peças para o assistente montar o trio.
  for (const perfil of Object.keys(J.PERFIS)) assert.ok(J.CATALOGO.filter((p) => p.perfis.includes(perfil)).length >= 3, perfil);
});

test('assistente sugere peça na faixa, opção em conta e upgrade', () => {
  assert.equal(J.sugerir({ para: 'x' }), null);
  for (const para of Object.keys(J.PERFIS)) {
    for (const estilo of [...Object.keys(J.ESTILOS), 'nao-sei']) {
      for (const impressao of Object.keys(J.IMPRESSOES)) {
        const s = J.sugerir({ para, estilo, impressao });
        assert.ok(s && s.recomendado, `${para}/${estilo}/${impressao}`);
        assert.ok(s.recomendado.perfis.includes(para));
        if (s.emConta) assert.ok(s.emConta.preco < s.recomendado.preco);
        if (s.inesquecivel) assert.equal(s.diferenca, s.inesquecivel.preco - s.recomendado.preco);
        const usados = [s.recomendado, s.emConta, s.inesquecivel].filter(Boolean).map((p) => p.id);
        assert.equal(new Set(usados).size, usados.length);
      }
    }
  }
  const mae = J.sugerir({ para: 'mae', estilo: 'classico', impressao: 'surpreender' });
  assert.equal(mae.estilo, 'classico');
  assert.ok(mae.recomendado.preco > 110 && mae.recomendado.preco <= 220);
  assert.equal(J.sugerir({ para: 'amor', estilo: 'nao-sei', impressao: 'carinho' }).estilo, 'classico');
  // Para ele só aparecem peças masculinas.
  const ele = J.sugerir({ para: 'ele', estilo: 'marcante', impressao: 'inesquecivel' });
  assert.ok([ele.recomendado, ele.emConta, ele.inesquecivel].filter(Boolean).every((p) => p.masculino));
});

test('complete o conjunto combina brinco com colar e respeita masculino', () => {
  assert.equal(J.combinarCom(J.porId('brinco-ponto-luz')).tipo, 'colar');
  assert.equal(J.combinarCom(J.porId('colar-medalha')).tipo, 'brinco');
  assert.equal(J.combinarCom(J.porId('conjunto-coracao')), null);
  assert.equal(J.combinarCom(J.porId('ele-anel-liso')), null); // não há brinco masculino no exemplo
});

test('catálogo filtra por faixa de preço, ordena e conta categorias', () => {
  const ate100 = J.filtrar({ faixa: 'ate-100' });
  assert.ok(ate100.length && ate100.every((p) => p.preco <= 100));
  const meio = J.filtrar({ tipo: 'brinco', faixa: '100-200' });
  assert.deepEqual(meio.map((p) => p.id).sort(), ['brinco-argola-larga', 'brinco-gota-azul']);
  assert.ok(J.filtrar({ faixa: 'acima-200' }).every((p) => p.preco > 200));
  // "Para ele" também respeita a faixa (antes ignorava).
  assert.deepEqual(J.filtrar({ tipo: 'ele', faixa: 'acima-200' }).map((p) => p.id), ['ele-corrente']);
  assert.equal(J.filtrar({ tipo: 'ele', faixa: 'ate-100' }).length, 0);
  // As três faixas cobrem o catálogo inteiro sem repetir peça.
  const soma = Object.keys(J.FAIXAS_PRECO).reduce((s, f) => s + J.filtrar({ faixa: f }).length, 0);
  assert.equal(soma, J.CATALOGO.length);
  assert.equal(J.filtrar({ faixa: 'inventada' }).length, J.CATALOGO.length);
  const menor = J.ordenar(J.CATALOGO, 'menor-preco');
  assert.ok(menor.every((p, i) => !i || menor[i - 1].preco <= p.preco));
  assert.equal(J.ordenar(J.CATALOGO, 'maior-preco')[0].id, 'conjunto-gota-festa');
  assert.deepEqual(J.ordenar(J.CATALOGO, 'destaques'), J.CATALOGO);
  const c = J.contarCategorias();
  assert.equal(Object.keys(J.TIPOS).reduce((s, k) => s + c[k], 0), J.CATALOGO.length);
  assert.equal(c.ele, 3);
});

test('medidor de aro usa circunferência − 40 e recusa medidas absurdas', () => {
  assert.equal(J.aroPorCircunferencia('56'), 16);
  assert.equal(J.aroPorCircunferencia('52,4'), 12);
  assert.equal(J.aroPorCircunferencia(30), null);
  assert.equal(J.aroPorDiametro('17,8'), 16); // π × 17,8 ≈ 55,9
  assert.equal(J.aroPorDiametro('abc'), null);
});

test('combinar joia com a cor da armação', () => {
  for (const cor of Object.keys(J.ARMACOES_COR)) {
    const c = J.combinarArmacao(cor);
    assert.ok(J.METAIS[c.metal]);
    assert.ok(c.pecas.length >= 3 && c.pecas.every((p) => !p.masculino));
  }
  assert.equal(J.combinarArmacao('dourada').metal, 'dourado');
  assert.equal(J.combinarArmacao('nada'), null);
});

test('seleção não duplica, guarda letra e aro e monta a mensagem', () => {
  let l = [];
  l = J.adicionar(l, { id: 'colar-inicial', metal: 'dourado', letra: 'm!' });
  l = J.adicionar(l, { id: 'colar-inicial', metal: 'dourado', letra: 'M' });
  l = J.adicionar(l, { id: 'anel-solitario', metal: 'prateado' });
  l = J.adicionar(l, { id: 'inexistente' });
  l = J.adicionar(l, { id: 'brinco-ponto-luz', metal: 'ouro-inventado' });
  assert.equal(l.length, 3);
  assert.equal(l[0].letra, 'M');
  assert.equal(l[2].metal, 'dourado');
  assert.equal(J.totalEstimado(l), 99 + 159 + 59);
  const msg = J.mensagemSelecao(l, { para: 'mae', embrulho: true, cartao: 'Te amo, mãe' });
  assert.match(msg, /Colar com inicial \(dourado, letra M\)/);
  assert.match(msg, /Anel solitário \(prateado, aro a confirmar\)/);
  assert.match(msg, /^Olá, Ótica D'Olho! Quero comprar estas joias/);
  assert.match(msg, /Colar com inicial \(dourado, letra M\) · R\$ 99/);
  assert.match(msg, /Total: R\$ 317/);
  assert.match(msg, /presente para: mãe/);
  assert.match(msg, /embalagem para presente/);
  assert.match(msg, /"Te amo, mãe"/);
  assert.match(msg, /disponibilidade/);
  // Pedido de compra, não pedido de fotos.
  assert.doesNotMatch(msg, /fotos e valores/);
  const uma = J.mensagemSelecao([l[1]], {});
  assert.match(uma, /Quero comprar esta joia/);
  assert.doesNotMatch(uma, /Total/);
  const peca = J.mensagemPeca({ id: 'anel-solitario', metal: 'rose', aro: 16 });
  assert.match(peca, /Quero comprar esta joia/);
  assert.match(peca, /Anel solitário \(rosé, aro 16\) · R\$ 159/);
  assert.match(J.mensagemPeca({ id: 'nada' }), /quero comprar/);
  assert.equal(J.remover(l, 0).length, 2);
  assert.match(J.linkWhatsApp('a b'), /^https:\/\/wa\.me\/5551998667380\?text=a%20b$/);
});

test('toda peça tem foto nas 3 cores e todo ícone usado pelo script existe', () => {
  const img = path.join(raiz, 'assets', 'images');
  for (const p of J.CATALOGO) {
    for (const m of Object.keys(J.METAIS)) {
      for (const ext of ['avif', 'webp']) assert.ok(fs.existsSync(path.join(img, 'joias', `${p.id}-${m}-480w.${ext}`)), `${p.id}-${m}.${ext}`);
    }
  }
  // Galeria: a foto principal vem primeiro; as extras existem nos 3 metais.
  assert.deepEqual(J.fotosDaPeca('anel-solitario', 'rose'), ['anel-solitario-rose', 'anel-solitario-rose-detalhe', 'anel-solitario-rose-caixa']);
  assert.deepEqual(J.fotosDaPeca('brinco-ponto-luz', 'inventado'), ['brinco-ponto-luz-dourado']);
  for (const p of J.CATALOGO) {
    for (const m of Object.keys(J.METAIS)) {
      for (const f of J.fotosDaPeca(p.id, m)) for (const ext of ['avif', 'webp']) assert.ok(fs.existsSync(path.join(img, 'joias', `${f}-480w.${ext}`)), `${f}.${ext}`);
    }
  }
  const icones = [
    ...Object.values(J.PERFIS).map((p) => p.icone),
    ...Object.values(J.ESTILOS).map((e) => e.icone),
    'estilo-nao-sei', ...Object.keys(J.IMPRESSOES).map((k) => `impressao-${k}`),
    'prazo-rapido', 'prazo-encomenda',
  ];
  for (const n of icones) for (const ext of ['avif', 'webp']) assert.ok(fs.existsSync(path.join(img, 'icones', `${n}-160w.${ext}`)), `${n}.${ext}`);
  for (const k of Object.keys(J.ARMACOES_COR)) for (const ext of ['avif', 'webp']) assert.ok(fs.existsSync(path.join(img, 'icones', `armacao-${k}-240w.${ext}`)), `armacao-${k}.${ext}`);
});

test('joias/index.html referencia arquivos existentes e se apresenta como exemplo', () => {
  const dir = path.join(raiz, 'joias');
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const refs = [...html.matchAll(/(?:src|href)="([^"#:]+?)"/g)].map((m) => m[1]).filter((r) => !r.startsWith('//'));
  assert.ok(refs.length >= 4);
  for (const r of refs) assert.ok(fs.existsSync(path.join(dir, r)), `arquivo ausente: ${r}`);
  for (const m of html.matchAll(/wa\.me\/([^?"]+)/g)) assert.match(m[1], /^55\d{10,11}$/);
  assert.match(html, /noindex/);
  assert.match(html, /exemplo/i);
  const abrir = new Set([...html.matchAll(/data-abrir="([^"]+)"/g)].map((m) => m[1]));
  const folhas = new Set([...html.matchAll(/data-folha="([^"]+)"/g)].map((m) => m[1]));
  for (const a of abrir) assert.ok(folhas.has(a), `folha ausente: ${a}`);
  // O site principal leva até o subsite.
  assert.match(fs.readFileSync(path.join(raiz, 'index.html'), 'utf8'), /href="joias\/"/);
});
