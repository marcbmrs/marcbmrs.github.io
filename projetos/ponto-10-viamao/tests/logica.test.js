const test = require('node:test'), ok = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const L = require('../scripts/logica.js'), D = require('../scripts/dados.js'), PECAS = require('../scripts/pecas.js');
const raiz = path.join(__dirname, '..'); const ler = (f) => fs.readFileSync(path.join(raiz, f), 'utf8');
const loja = D.LOJAS[0];

test('dinheiro em português', () => { ok.equal(L.reais(30), 'R$ 30,00'); ok.equal(L.reais(1234.5), 'R$ 1.234,50'); ok.equal(L.reais(0.1 + 0.2), 'R$ 0,30'); });

test('tamanhos das legendas viram botões', () => {
  ok.deepEqual(L.tamanhos('P ao GG'), ['P', 'M', 'G', 'GG']);
  ok.deepEqual(L.tamanhos('P ao G'), ['P', 'M', 'G']);
  ok.deepEqual(L.tamanhos('G1 ao G3'), ['G1', 'G2', 'G3']);
  ok.deepEqual(L.tamanhos('G1 ao G6'), ['G1', 'G2', 'G3', 'G4', 'G5', 'G6']);
  ok.deepEqual(L.tamanhos('1 ao 3'), ['1', '2', '3']);
  ok.deepEqual(L.tamanhos('4 ao 8'), ['4', '6', '8']);
  ok.deepEqual(L.tamanhos('10 ao 16'), ['10', '12', '14', '16']);
  ok.deepEqual(L.tamanhos('4 ao 14'), ['4', '6', '8', '10', '12', '14']);
  ok.deepEqual(L.tamanhos('24/25 ao 32/33'), ['24/25', '26/27', '28/29', '30/31', '32/33']);
  ok.deepEqual(L.tamanhos('Único '), ['Único']);
  for (const p of PECAS) ok.ok(L.tamanhos(p.tamanhos).length >= 1, p.id);
});

test('dia e hora são os de Viamão, não os de quem visita', () => {
  ok.deepEqual(L.agora(new Date('2026-12-19T02:30:00Z'), D.FUSO), { data: '2026-12-18', dia: 5, hora: 23.5 });
  ok.equal(L.proximoDia('2026-12-31'), '2027-01-01');
});

test('aberta, fechada e horário especial de dezembro', () => {
  ok.deepEqual(L.status({ data: '2026-12-18', dia: 5, hora: 19.5 }, loja), { aberta: true, texto: 'Aberta até as 20h' });
  ok.equal(L.status({ data: '2027-01-08', dia: 5, hora: 19.5 }, loja).texto, 'Abre amanhã às 9h');
  ok.equal(L.status({ data: '2027-01-08', dia: 5, hora: 8 }, loja).texto, 'Abre hoje às 9h');
  ok.equal(L.status({ data: '2026-12-20', dia: 0, hora: 10 }, loja).aberta, true);
  ok.equal(L.status({ data: '2027-01-02', dia: 6, hora: 20 }, loja).texto, 'Abre segunda às 9h');
});

test('cupom do Natal Premiado: um a cada R$ 100, só no período', () => {
  ok.deepEqual(L.cupom(85, 100), { cupons: 0, falta: 15 });
  ok.deepEqual(L.cupom(100, 100), { cupons: 1, falta: 100 });
  ok.deepEqual(L.cupom(245, 100), { cupons: 2, falta: 55 });
  ok.equal(L.promoAtiva(D.PROMO, '2026-12-27'), true);
  ok.equal(L.promoAtiva(D.PROMO, '2026-12-28'), false);
  ok.equal(L.promoAtiva(null, '2026-12-01'), false);
});

test('provador: peça inteira tira cima e baixo; tocar de novo despe', () => {
  const p = (id) => PECAS.find((x) => x.id === id);
  let l = L.vestir({}, p('blusa-suede-corrente')); l = L.vestir(l, p('legging-suplex'));
  ok.deepEqual(l, { cima: 'blusa-suede-corrente', baixo: 'legging-suplex' });
  l = L.vestir(l, p('vestido-poliamida')); ok.deepEqual(l, { inteira: 'vestido-poliamida' });
  l = L.vestir(l, p('babuche-botton-adulto')); l = L.vestir(l, p('regata-canelada')); ok.deepEqual(l, { pes: 'babuche-botton-adulto', cima: 'regata-canelada' });
  ok.deepEqual(L.vestir(l, p('regata-canelada')), { pes: 'babuche-botton-adulto' });
  ok.deepEqual(L.pecasDoLook({ cima: 'regata-canelada', pes: 'babuche-botton-adulto' }, PECAS).map((x) => x.slot), ['cima', 'pes']);
});

test('deslizar no espelho dá a volta na lista; sacola conta o que está sem tamanho', () => {
  const l = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  ok.equal(L.vizinha(l, 'a', 1), 'b'); ok.equal(L.vizinha(l, 'c', 1), 'a'); ok.equal(L.vizinha(l, 'a', -1), 'c');
  ok.equal(L.vizinha(l, null, 1), 'a'); ok.equal(L.vizinha(l, 'x', -1), 'c'); ok.equal(L.vizinha([], 'a', 1), null);
  ok.equal(L.semTamanho([{ id: 'a', tam: '', qtd: 1 }, { id: 'b', tam: 'M', qtd: 2 }]), 1);
});

test('cada público tem peça para montar o look inicial', () => {
  for (const para of D.PARA) {
    const look = D.LOOK_INICIAL[para.id];
    for (const [slot, id] of Object.entries(look)) { const x = PECAS.find((q) => q.id === id); ok.ok(x, id); ok.equal(x.slot, slot); ok.ok(L.doPublico(x, para.id), id); }
  }
});

test('sacola junta repetidos, limita e descarta lixo', () => {
  ok.deepEqual(L.limpar([{ id: 'regata-canelada', tam: 'M', qtd: 1 }, { id: 'regata-canelada', tam: 'M', qtd: '2' }, { id: 'xis', qtd: 1 }, { id: 'legging-suplex', tam: 'XXL', qtd: 1 }, null, { id: 'polo-juvenil', qtd: -3 }], PECAS),
    [{ id: 'regata-canelada', tam: 'M', qtd: 3 }, { id: 'legging-suplex', tam: '', qtd: 1 }]);
  ok.deepEqual(L.limpar('lixo', PECAS), []);
  let s = L.por([], 'regata-canelada', 'P'); s = L.por(s, 'regata-canelada', 'P'); ok.equal(s[0].qtd, 2);
  ok.deepEqual(L.por(s, 'regata-canelada', 'P', -2), []);
});

test('mensagem do WhatsApp leva peças, tamanhos, total e cupons', () => {
  const l = L.linhas([{ id: 'vestido-poliamida', tam: 'M', qtd: 2 }, { id: 'babuche-botton-adulto', tam: '', qtd: 1 }, { id: 'sumiu', tam: '', qtd: 1 }], PECAS);
  ok.equal(l.length, 2); ok.equal(L.total(l), 90);
  const t = L.texto(l, loja, D.PROMO);
  ok.match(t, /loja Santa Isabel/); ok.match(t, /2x Vestido de poliamida \(tam\. M\): R\$ 60,00/); ok.match(t, /tamanho a combinar/); ok.match(t, /Total: R\$ 90,00/); ok.doesNotMatch(t, /cupom/); ok.match(L.texto(L.linhas([{ id: 'vestido-poliamida', tam: 'M', qtd: 4 }], PECAS), loja, D.PROMO), /Natal Premiado, isso dá 1 cupom para/);
  ok.doesNotMatch(L.texto(l, loja, null), /cupom/);
  ok.match(L.link(loja.whatsapp, t), /^https:\/\/wa\.me\/5551993899407\?text=Oi/);
});

test('WhatsApp das lojas em E.164, só dígitos', () => { for (const j of D.LOJAS) ok.match(j.whatsapp, /^55\d{10,11}$/, j.id); });

test('presente: tamanhos do público, peça que serve e recado de presente na mensagem', () => {
  const ts = L.tamanhosDoPublico(PECAS, 'mulher'); ok.ok(ts.includes('M')); ok.ok(!ts.includes('Único'));
  ok.equal(L.tamanhosDoPublico(PECAS, 'menina')[0], '1');
  const v = PECAS.find((p) => p.id === 'vestido-poliamida');
  ok.equal(L.serve(v, 'M'), true); ok.equal(L.serve(v, 'G5'), false); ok.equal(L.serve(v, ''), true);
  const t = L.texto(L.linhas([{ id: 'vestido-poliamida', tam: 'M', qtd: 1 }], PECAS), loja, null, [{ nome: 'Mãe', pecas: 'Vestido de poliamida' }]);
  ok.match(t, /É para presente: Mãe \(Vestido de poliamida\)\. Vocês embrulham\?/);
  ok.doesNotMatch(L.texto(L.linhas([{ id: 'vestido-poliamida', tam: 'M', qtd: 1 }], PECAS), loja, null), /presente/);
});

test('presente: principal, mais em conta e combo dentro do valor', () => {
  for (const para of ['mulher', 'homem', 'menina', 'menino', 'bebe']) for (const teto of [20, 35, 60]) {
    const r = L.presente(PECAS, para, teto); if (!r) continue;
    ok.ok(r.principal.preco <= teto); if (r.conta) ok.ok(r.conta.preco <= r.principal.preco || r.principal.slot === 'pes');
    if (r.combo) { ok.ok(r.combo.total <= teto); ok.notEqual(r.combo.pecas[0].slot, r.combo.pecas[1].slot); }
  }
  const m = L.presente(PECAS, 'mulher', 60); ok.equal(m.combo.total, 60);
  ok.equal(L.presente(PECAS, 'homem', 5), null);
});

test('peças reais: preço da loja (R$ 10 a R$ 35), nome sem marca de terceiros', () => {
  const ids = new Set();
  for (const p of PECAS) {
    ok.ok(p.preco >= 10 && p.preco <= 35, p.id); ok.ok(!ids.has(p.id), p.id); ids.add(p.id);
    ok.match(p.post, /^[\w-]{11}$/); ok.ok(D.SLOTS.some((s) => s.id === p.slot), p.id);
    ok.doesNotMatch(p.nome, /crocs|disney|minnie|hello kitty|stitch|marvel/i, p.id);
  }
});

test('página avisa que é conceito e fica fora do Google', () => { const h = ler('index.html'); ok.match(h, /noindex/); ok.match(h, /Não é o site oficial/); });

test('imagens usadas existem', () => {
  const tem = (f) => fs.existsSync(path.join(raiz, f));
  const faltam = [...PECAS.flatMap((p) => [`assets/images/pecas/${p.id}.webp`, `assets/images/pecas/mini/${p.id}.webp`]), ...[...ler('index.html').matchAll(/(assets\/images\/[\w\/-]+\.(?:webp|avif|svg|png))/g)].map((m) => m[1]), ...[...ler('styles/main.css').matchAll(/url\(["']?\.\.\/(assets\/[\w\/.-]+)["']?\)/g)].map((m) => m[1])].filter((f) => !tem(f));
  ok.deepEqual(faltam, []);
});

test('dados estruturados batem com os dados das lojas', () => {
  const j = JSON.parse(ler('index.html').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const lojas = j['@graph'].filter((x) => x['@type'] === 'ClothingStore');
  ok.equal(lojas.length, D.LOJAS.length);
  for (const x of lojas) { const d = D.LOJAS.find((y) => x.address.streetAddress && d0(y, x)); ok.ok(d, x.name); ok.ok(!('aggregateRating' in x)); }
  function d0(y, x) { return y.endereco.startsWith(x.address.streetAddress) && x.telephone === y.telefone; }
});

test('total do look, adicional e cupom não contam vestido duas vezes', () => {
  const look = { inteira: 'vestido-saida-de-praia', pes: 'babuche-botton-adulto' };
  const bag = L.por([], look.inteira, 'M');
  const r = L.resumoLook(look, PECAS, bag);
  ok.equal(r.total, 50);
  ok.equal(r.adicional, 30);
  ok.equal(r.previsto, 50);
  ok.equal(L.resumoLook(look, PECAS, L.por(bag, look.pes, '35/36')).novas.length, 0);
});

test('orçamento respeita limite, público, grade e combinações sem duplicatas', () => {
  for (const {id} of D.PARA) for (const limite of [30,50,75,100]) {
    const opcoes = L.combinar(PECAS, id, limite);
    ok.ok(opcoes.length > 0);
    ok.equal(new Set(opcoes.map(x=>JSON.stringify(x))).size, opcoes.length);
    for (const look of opcoes) {
      const ps = L.pecasDoLook(look, PECAS);
      ok.ok(ps.every(p => L.doPublico(p,id)));
      ok.ok(ps.reduce((v,p)=>v+p.preco,0) <= limite);
      ok.ok(!look.inteira || !(look.cima || look.baixo));
      if (look.cima && look.baixo) {
        const [a,b] = ps;
        ok.ok(a.publico.some(x=>b.publico.includes(x)));
        ok.ok(L.tamanhos(a.tamanhos).some(x=>L.serve(b,x)));
      }
    }
  }
  ok.deepEqual(L.combinar(PECAS,'mulher',5), []);
  ok.ok(L.combinar(PECAS,'mulher',50).some(l=>l.inteira==='vestido-saida-de-praia' && l.pes));
});

test('comparação só restaura peças válidas e diferentes do catálogo', () => {
  const item = {para:'mulher',look:{inteira:'vestido-poliamida'}};
  ok.deepEqual(L.validarSalvos([null,item,item,{para:'homem',look:item.look},{para:'mulher',look:{pes:'xxx'}}],PECAS),[item]);
  ok.deepEqual(L.validarSalvos({},PECAS),[]);
});
