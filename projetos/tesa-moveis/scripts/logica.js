const rooms=['Sala','Jantar','Cozinha','Quarto']
const products=[

 [122,'Sofá cinza','sofa-cinza',0],[114,'Mesa com cadeiras escuras','mesa-com-cadeiras-escuras',1],
 [109,'Cozinha bicolor','cozinha-bicolor',2],[103,'Roupeiro com espelho','roupeiro-com-espelho',3],
 [120,'Sofá verde acinzentado','sofa-verde-acinzentado',0],[121,'Sofá escuro','sofa-escuro',0],
 [126,'Estante com painel','estante-com-painel',0],[115,'Mesa com cadeiras claras','mesa-com-cadeiras-claras',1],
 [116,'Mesa com cadeiras pretas','mesa-com-cadeiras-pretas',1],[108,'Cozinha branca','cozinha-branca',2],
 [110,'Cozinha escura','cozinha-escura',2],[102,'Roupeiro com portas de correr','roupeiro-com-portas-de-correr',3],
 [104,'Roupeiro branco','roupeiro-branco',3],
 [201,'Sofá Duna','sofa-duna',0],[202,'Mesa Aurora','mesa-aurora',1],
 [203,'Cozinha Oliva','cozinha-oliva',2],[204,'Roupeiro Serra','roupeiro-serra',3]
].map(([id,name,file,room])=>({id,name,file:id+'-'+file,room,demo:id>=200}))
// Simulação para apresentar o conceito. Nunca tratar como tabela da loja.
const exampleCents={
 102:189900,103:169900,104:129900,108:89900,109:119900,110:149900,
 114:239900,115:179900,116:99900,120:219900,121:249900,122:289900,126:139900,
 201:199900,202:229900,203:159900,204:209900
}
function money(cents){return (cents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
function priceLabel(p){return money(exampleCents[p.id])}
function total(ids){return money(selection(ids).reduce((sum,p)=>sum+exampleCents[p.id],0))}
const sheets={
 201:['Duna',{'Formato':'3 lugares · retrátil','Cores':'Terracota, creme, oliva e grafite','Largura':'220 cm','Altura':'90 cm','Profundidade':'95 cm fechado · 150 cm aberto'},'Creme','Oliva','Grafite'],
 202:['Aurora',{'Conjunto':'Mesa redonda e quatro cadeiras','Base':'Central com detalhe canelado','Diâmetro':'110 cm'},'Vista em perspectiva','Vista de cima','Cadeira em detalhe'],
 203:['Oliva',{'Frente':'Verde oliva com puxadores dourados','Organização':'Seis portas e nicho central','Largura × altura':'150 × 200 cm'},'Lateral direita','Lateral esquerda','Portas abertas'],
 204:['Serra',{'Frente':'Portas de correr e detalhe ripado','Interior':'Cabideiro, prateleiras e gavetas','Largura × altura':'210 × 220 cm'},'Lateral direita','Lateral esquerda','Interior'],
 122:['Sílicia',{'Mecanismo':'Retrátil e reclinável','Assento':'Molas ensacadas e Pillow 18','Encosto':'Fibra siliconada'},'Um lado aberto','Sofá aberto'],
 120:['Delta',{'Comprimento':'205 cm','Profundidade':'100 cm fechado · 150 cm aberto','Braços':'25 cm','Assento':'Espuma soft, molas pocket e Pillow 16'},'Um lado aberto','Sofá aberto'],
 121:['Grécia',{'Mecanismo':'Retrátil e reclinável','Assento':'Molas ensacadas','Encosto':'Fibra siliconada','Pés':'Silicone'},'Um lado aberto','Sofá aberto'],
 102:['Imperador',{'Portas':'Deslizantes','Organização':'6 gavetas','Material':'MDF'},'Interior esquerdo','Interior direito'],
 103:['Blumenau',{'Material':'MDF','Frente':'Portas de correr com espelho','Interior':'Gavetas e prateleiras'},'Interior esquerdo','Interior direito'],
 104:['Miami',{'Portas':'6 portas','Organização':'4 gavetas e prateleiras','Acabamento':'MDP'},'Interior'],
 108:['Sophia',{'Formato':'Cozinha compacta','Material':'MDF','Compartimentos':'Espaço para micro-ondas e forno'},'Portas abertas'],
 109:['Luisa',{'Material':'MDP','Portas':'8 portas','Composição':'Armário superior e balcão inferior'},'Portas abertas'],
 110:['Vitória',{'Material':'MDP com pintura UV','Organização':'5 portas e 3 gavetas','Cores':'Preto e avelã'},'Portas abertas'],
 114:['',{'Mesa':'MDF','Tampo':'Vidro','Na foto':'6 cadeiras de encosto alto'},'Base da mesa'],
 115:['',{'Mesa':'MDF','Tampo':'Vidro','Na foto':'4 cadeiras com costura em losangos'},'Base da mesa'],
 116:['',{'Tampo':'Retangular em tom de madeira','Na foto':'4 cadeiras cinza com pés pretos'},'Base da mesa'],
 126:['',{'Parte superior':'Nichos e portas com detalhe ripado','Parte inferior':'Duas gavetas centrais e compartimentos laterais'},'Ampliação superior','Ampliação inferior']
}
function selection(ids){return products.filter(p=>ids.includes(p.id))}
function message(ids){
 const list=selection(ids).map(p=>'• '+p.name+(p.demo?' (referência ilustrativa, procuro algo parecido)':'')).join('\n')
 return 'Oi, Tesa da Protásio! '+(list?'Gostei destes móveis:\n'+list+'\nVocês têm esses modelos na loja? Podem me passar medidas, preços e condições de entrega?':'Queria conhecer os móveis disponíveis na loja. Podem me ajudar?')
}
function opened(date){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Sao_Paulo',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(date).map(x=>[x.type,x.value]))
 const time=Number(parts.hour)*60+Number(parts.minute)
 return parts.weekday!=='Sun' && time>=540 && time<(parts.weekday==='Sat'?1050:1080)
}
if(typeof module!=='undefined')module.exports={products,selection,message,opened,sheets,priceLabel,total}
