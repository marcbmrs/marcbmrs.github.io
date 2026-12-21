const test = require('node:test');
const assert = require('node:assert/strict');
const { temas, lista, mensagem, whatsapp } = require('../scripts/logica');

test('Todas as opções oferecem lista e distinguem o atendimento familiar',()=>{
  assert.equal(temas.length,8);
  temas.forEach((tema,i)=>tema.opcoes.forEach((_,j)=>{
    assert.ok(lista(i,j).length>=2);
    assert.match(mensagem(i,true,j),/familiar/);
    assert.doesNotMatch(mensagem(i,false,j),/familiar/);
  }));
});
test('Documentos acompanham a escolha sem carregar itens da anterior',()=>{
  assert.match(lista(0,1).join(),/Guias/);
  assert.doesNotMatch(lista(0,2).join(),/Guias/);
  assert.match(lista(3,2).join(),/guarda/);
  assert.doesNotMatch(lista(3,2).join(),/nascimento/);
});
test('Mensagem preserva a edição e omite detalhes de saúde',()=>{
  const texto=mensagem(1,true,2)+' & dúvida #1?';
  assert.ok(!texto.includes(temas[1].opcoes[2]));
  assert.equal(new URL(whatsapp(texto)).searchParams.get('text'),texto);
});

const { marcos, CENA, centro, largura, posicaoMarco, pasta, orientacoes } = require('../scripts/logica');
test('Cada tema tem um marco na estrada, uma única vez',()=>{
  assert.deepEqual(marcos.map(m=>m.id).sort(),[0,1,2,3,4,5,6,7]);
  marcos.forEach(m=>{ assert.ok(m.cena.length>5); assert.ok(m.rotulo.length>3); });
  assert.equal(marcos.find(m=>m.id===4).cena,'Plantação ao amanhecer');
});
test('Marcos ficam dentro do desenho, alternam de lado e não pisam na estrada',()=>{
  marcos.forEach((_,i)=>{
    const p=posicaoMarco(i);
    assert.ok(p.x>60 && p.x<CENA.largura-60 && p.y<CENA.fim);
    if (i) assert.notEqual(p.lado,posicaoMarco(i-1).lado);
    const borda=centro(p.y)-p.lado*largura(p.y)/2;      // beira da estrada voltada ao marco
    assert.ok(Math.abs(p.x-borda)>=75,'marco '+i+' colado na estrada');
  });
});
test('A estrada abre do horizonte para perto e cabe na largura',()=>{
  assert.ok(largura(CENA.inicio)<12 && largura(CENA.fim)>70);
  for (let y=CENA.inicio;y<=CENA.fim;y+=10) {
    assert.ok(centro(y)-largura(y)/2>20 && centro(y)+largura(y)/2<CENA.largura-20);
  }
});
test('A pasta acompanha a etapa, a volta e o recomeço',()=>{
  assert.deepEqual(['topics','who','question','result'].map(v=>pasta(v).folhas),[0,1,2,3]);
  assert.equal(pasta('who').folhas,1);                      // entrada direta por um marco
  assert.equal(pasta('lists').folhas,0);
  assert.equal(pasta('contact',{id:4,opcao:2}).folhas,3);
  assert.equal(pasta('contact',{}).folhas,0);
});
test('Na lista, a pasta conta os itens marcados e só fecha completa com todos',()=>{
  assert.deepEqual(pasta('list',{marcados:0,total:4}),{folhas:0,rotulo:'0/4'});
  assert.equal(pasta('list',{marcados:3,total:4}).folhas,2);
  assert.deepEqual(pasta('list',{marcados:4,total:4}),{folhas:3,rotulo:'4/4'});
});
test('Roteiro de referência: campo, familiar e trabalho também na cidade',()=>{
  const j=temas[4].opcoes.indexOf('Também trabalhei na cidade');
  assert.ok(j>=0);
  assert.match(orientacoes[4][j],/campo.*cidade/);
  assert.match(mensagem(4,true,j),/familiar.*aposentadoria rural/);
  temas.forEach((t,i)=>assert.equal(orientacoes[i].length,t.opcoes.length));
});
