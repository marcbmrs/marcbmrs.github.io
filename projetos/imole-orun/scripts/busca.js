// Busca da loja: procura palavra por palavra, sem acento, aceitando plural, feminino, grafias comuns e pequenos erros.
// Usa products e tradicoes; não mexe na tela. O índice é montado na primeira busca.
const vazias=new Set('de da do das dos e em com para por o a os as um uma no na nos nas ou'.split(' '))
const grafias={yemanja:'iemanja',iansan:'iansa',yansa:'iansa',yansan:'iansa',oya:'oia',oshum:'oxum',osun:'oxum',shango:'xango',sango:'xango',eshu:'exu',esu:'exu',
  oshossi:'oxossi',oshala:'oxala',cordao:'colar',cordoes:'colar',bone:'chapeu',guia:'conta',guias:'conta'}
// "Anéis" e "anel", "vermelha" e "vermelho" chegam à mesma raiz.
function raiz(w){
  w=grafias[w]||w
  if(w.length<4)return w
  w=w.replace(/oes$/,'ao').replace(/eis$/,'el').replace(/uis$/,'ul').replace(/([rz])es$/,'$1').replace(/s$/,'')
  return w.length>4?w.replace(/[ao]$/,''):w
}
const separar=texto=>normalize(texto).replace(/pomba[ -]?giras?/g,'pombagira').split(/[^a-z0-9]+/).filter(w=>w&&!vazias.has(w))
// Tipos de peça só valem pelo nome e pela categoria: "anel" no detalhe de um broche não faz dele um anel.
const tiposDePeca=new Set('anel colar gargantilha pulseira bracelete brinco broche abotoadura prendedor chapeu cartola quepe joia semijoia'.split(' ').map(raiz))
const tambem={Gargantilha:'colar',Oxum:'colar',Bracelete:'pulseira'}
const indice=lista=>lista.map(([peso,texto])=>[peso,new Set(separar(texto).map(raiz))])
let fichasPecas, fichasEntidades, vocabulario
function preparar(){
if(fichasPecas)return
// As religiões se revezam na lista; a ordenação por nota mantém esse revezamento nos empates.
fichasPecas=alternar(products).map(p=>{
  const [t,nome]=p.refs[0].split(':')
  return {p,campos:indice([[4,p.name],[3,`${p.category} ${tambem[p.name.split(' ')[0]]||''}`],[3,nome||''],[2,tradicoes.find(x=>x.id===t).nome],[1,p.peca.resumo+' '+p.peca.detalhes.join(' ')]])}
})
fichasEntidades=tradicoes.flatMap(t=>t.grupos.flatMap(([,itens])=>itens.map(([nome,c])=>
  ({t,nome,c,campos:indice([[3,nome],[2,t.nome],[1,Object.values(c).join(' ')]])}))))
// Raiz de cada palavra da loja e como ela é escrita, para corrigir a digitação.
vocabulario=new Map([...products.map(p=>p.name+' '+p.category),...fichasEntidades.map(f=>[f.nome,f.t.nome,...Object.values(f.c)].join(' ')),
  ...products.map(p=>p.peca.resumo+' '+p.peca.detalhes.join(' '))].join(' ').split(/[^\p{L}\d]+/u).filter(Boolean).reverse().map(w=>[raiz(normalize(w)),w.toLowerCase()]))
}
function distancia(a,b){
  const d=Array.from({length:a.length+1},(_,i)=>[i])
  for(let j=1;j<=b.length;j++)d[0][j]=j
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
    d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]))
    if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)
  }
  return d[a.length][b.length]
}
function corrigir(q){
  if(q.length<4||[...vocabulario.keys()].some(w=>w.startsWith(q)))return q
  const limite=q.length>7?2:1
  return [...vocabulario.keys()].map(w=>[distancia(q,w),w]).filter(([n,w])=>n<=limite&&w.length>3&&(n<2||w[0]===q[0])).sort((a,b)=>a[0]-b[0])[0]?.[1]||q
}
// Palavra inteira vale mais que começo de palavra. "Guia" procura conta, e não contorno: só a palavra inteira.
const inteiras=new Set(['conta'].map(raiz))
function nota(campos,q){
  let melhor=0
  for(const [peso,palavras] of campos){
    if(peso===1&&tiposDePeca.has(q))continue
    if(palavras.has(q))melhor=Math.max(melhor,peso)
    else if(q.length>1&&!inteiras.has(q)&&[...palavras].some(w=>w.startsWith(q)))melhor=Math.max(melhor,peso*.6)
  }
  return melhor
}
function procurar(texto){
  preparar()
  const escritas=separar(texto).map(raiz), termos=escritas.map(corrigir)
  const corrigida=termos.some((q,i)=>q!==escritas[i])?termos.map(q=>vocabulario.get(q)||q).join(' '):''
  const pontuar=(fichas,qs)=>fichas.map(f=>{const n=qs.map(q=>nota(f.campos,q));return {f,certas:n.filter(Boolean).length,soma:n.reduce((a,b)=>a+b,0)}})
  const porNota=(a,b)=>b.certas-a.certas||b.soma-a.soma
  const todas=pontuar(fichasPecas,termos)
  let pecas=todas.filter(r=>r.certas===termos.length).sort(porNota), parcial=false
  const tipos=termos.filter(q=>tiposDePeca.has(q)), resto=termos.filter(q=>!tiposDePeca.has(q))
  const entidades=resto.length?pontuar(fichasEntidades,resto).filter(r=>r.certas===resto.length).sort(porNota).map(r=>r.f):[]
  // Quem procura um símbolo ou uma cor também vê as outras peças daquelas entidades.
  const donas=new Set(entidades.map(f=>f.t.id+':'+f.nome)), achadas=new Set(pecas.map(r=>r.f.p))
  const outras=fichasPecas.filter(f=>!achadas.has(f.p)&&f.p.refs.some(r=>donas.has(r))&&tipos.every(q=>nota(f.campos,q))).map(f=>f.p)
  if(!pecas.length&&!entidades.length&&termos.length>1){
    const melhor=Math.max(...todas.map(r=>r.certas))
    if(melhor){parcial=true;pecas=todas.filter(r=>r.certas===melhor).sort(porNota)}
  }
  return {pecas:pecas.map(r=>r.f.p),entidades,outras,parcial,corrigida}
}
