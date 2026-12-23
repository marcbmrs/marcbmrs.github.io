const rooms=['Sala','Jantar','Cozinha','Quarto']
const products=[
 [122,'Sofá cinza','sofa-cinza',0],[114,'Mesa com cadeiras escuras','mesa-com-cadeiras-escuras',1],
 [109,'Cozinha bicolor','cozinha-bicolor',2],[103,'Roupeiro com espelho','roupeiro-com-espelho',3],
 [120,'Sofá verde acinzentado','sofa-verde-acinzentado',0],[121,'Sofá escuro','sofa-escuro',0],
 [126,'Estante com painel','estante-com-painel',0],[115,'Mesa com cadeiras claras','mesa-com-cadeiras-claras',1],
 [116,'Mesa com cadeiras pretas','mesa-com-cadeiras-pretas',1],[108,'Cozinha branca','cozinha-branca',2],
 [110,'Cozinha escura','cozinha-escura',2],[102,'Roupeiro com portas de correr','roupeiro-com-portas-de-correr',3],
 [104,'Roupeiro branco','roupeiro-branco',3]
].map(([id,name,file,room])=>({id,name,file:id+'-'+file,room}))
function selection(ids){return products.filter(p=>ids.includes(p.id))}
function message(ids){
 const list=selection(ids).map(p=>'• '+p.name).join('\n')
 return 'Oi, Tesa da Protásio! '+(list?'Gostei destes móveis:\n'+list+'\nVocês têm esses modelos na loja? Podem me passar medidas, preços e condições de entrega?':'Queria conhecer os móveis disponíveis na loja. Podem me ajudar?')
}
function opened(date){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Sao_Paulo',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(date).map(x=>[x.type,x.value]))
 const time=Number(parts.hour)*60+Number(parts.minute)
 return parts.weekday!=='Sun' && time>=540 && time<(parts.weekday==='Sat'?1050:1080)
}
if(typeof module!=='undefined')module.exports={products,selection,message,opened}
