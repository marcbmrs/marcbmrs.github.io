// Cenário de cada referência com elementos próprios, por ambiente. Imagens geradas, em assets/images.
// lugar é a associação com a natureza ou com o ambiente da linha, em validação pela loja. luz é a cor de destaque da tela.
// icone troca o símbolo da medalha quando a primeira ferramenta se repete entre Orixás.
// contas usa só a primeira opção quando o guia traz cores alternativas ("azul ou verde").
const cenas = {
  batuque:{
    capa:{arq:'batuque/batuque',efeito:'vagalume',luz:'#8bd6a1'},
    'Bará':{arq:'batuque/bara',lugar:'Encruzilhada',efeito:'brasa',luz:'#ff9a86'},
    Ogum:{arq:'batuque/ogum',lugar:'Ferro e estradas',efeito:'brasa',luz:'#f0a184'},
    'Oiá (Iansã)':{icone:'Raios',arq:'batuque/oia',lugar:'Ventos e tempestade',efeito:'vento',luz:'#f2b59a'},
    'Xangô':{arq:'batuque/xango',lugar:'Pedreira e fogo',efeito:'brasa',luz:'#ffa98f'},
    'Odé':{arq:'batuque/ode',lugar:'Mata',efeito:'vagalume',luz:'#a9c4f5'},
    Otim:{icone:'Bodoque',arq:'batuque/otim',lugar:'Mata',efeito:'vagalume',luz:'#f3b0cb'},
    'Obá':{icone:'Timão de navio',arq:'batuque/oba',lugar:'Águas agitadas',efeito:'nevoa',luz:'#f7b3cc'},
    Ossain:{arq:'batuque/ossain',lugar:'Folhas e ervas',efeito:'vagalume',luz:'#96dba6'},
    'Xapanã':{arq:'batuque/xapana',lugar:'Terra',efeito:'poeira',luz:'#d2aeea'},
    'Xangô Ibeji':{arq:'batuque/xango-ibeji',lugar:'Pedreira',efeito:'festa',luz:'#ffb199'},
    'Oxum Ibeji':{icone:'Doces',arq:'batuque/oxum-ibeji',lugar:'Cachoeira',efeito:'festa',luz:'#f8d967'},
    Oxum:{arq:'batuque/oxum',lugar:'Rios e cachoeiras',efeito:'ouro',luz:'#fbdc5e'},
    'Oxum Doko':{icone:'Vidro de mel',arq:'batuque/oxum-doko',lugar:'Rio',efeito:'ouro',luz:'#eeb450'},
    'Iemanjá':{arq:'batuque/iemanja',lugar:'Mar',efeito:'nevoa',luz:'#a9d4f7'},
    'Oxalá':{arq:'batuque/oxala',lugar:'Céu',efeito:'nevoa',luz:'#f3f0e8'},
    Orunmilaia:{icone:'Olhos',arq:'batuque/orunmilaia',lugar:'Céu estrelado',efeito:'poeira',luz:'#e6e6ea'},
    'Nãnã':{arq:'batuque/nana',lugar:'Águas paradas e lama',efeito:'nevoa',luz:'#cdb6ea'}
  },
  candomble:{
    'capa':{arq:'candomble/candomble',efeito:'poeira',luz:'#f3ead6'},
    'Exu':{arq:'candomble/exu',lugar:'Ruas e encruzilhadas',efeito:'brasa',luz:'#ff9a86'},
    'Ogum':{arq:'candomble/ogum',lugar:'Ferro e caminhos',efeito:'brasa',luz:'#a9bdf7',contas:'Azul-escuro'},
    'Oxóssi':{arq:'candomble/oxossi',lugar:'Mata e caça',efeito:'vagalume',luz:'#7fdde3',contas:'Azul-turquesa'},
    'Ossaim':{arq:'candomble/ossaim',lugar:'Folhas e ervas',efeito:'vagalume',luz:'#a5dfae'},
    'Omolu (Obaluaiê)':{arq:'candomble/omolu',lugar:'Terra e cura',efeito:'poeira',luz:'#e8c9a0'},
    'Oxumarê':{arq:'candomble/oxumare',lugar:'Arco-íris e chuva',efeito:'festa',luz:'#eadf6a'},
    'Nanã':{arq:'candomble/nana',lugar:'Lama e águas paradas',efeito:'nevoa',luz:'#cdb6ea',contas:'Lilás e branco'},
    'Xangô':{arq:'candomble/xango',lugar:'Fogo e trovão',efeito:'brasa',luz:'#ffa98f',contas:'Vermelho e branco'},
    'Iansã (Oiá)':{arq:'candomble/iansa',lugar:'Ventos e tempestade',efeito:'vento',luz:'#ff9f82',icone:'Raio',contas:'Vermelho'},
    'Obá':{arq:'candomble/oba',lugar:'Águas agitadas',efeito:'ouro',luz:'#f5c06a',icone:'Escudo'},
    'Oxum':{arq:'candomble/oxum',lugar:'Rios e cachoeiras',efeito:'ouro',luz:'#fbdc5e'},
    'Logunedé':{arq:'candomble/logunede',lugar:'Mata e rios',efeito:'ouro',luz:'#8fdfdc'},
    'Iemanjá':{arq:'candomble/iemanja',lugar:'Mar',efeito:'nevoa',luz:'#b5dcf7'},
    'Euá':{arq:'candomble/eua',lugar:'Neblina e horizonte',efeito:'nevoa',luz:'#f7b3a8',icone:'Arpão',contas:'Vermelho e amarelo'},
    'Ibeji':{arq:'candomble/ibeji',lugar:'Alegria e infância',efeito:'festa',luz:'#ffcf7a'},
    'Oxalá':{arq:'candomble/oxala',lugar:'Céu e criação',efeito:'nevoa',luz:'#f3f0e8'}
  },
  umbanda:{
    'capa':{arq:'umbanda/umbanda',efeito:'nevoa',luz:'#a5d2f3'},
    'Oxalá':{arq:'umbanda/oxala',lugar:'Céu e paz',efeito:'nevoa',luz:'#f3f0e8'},
    'Iemanjá':{arq:'umbanda/iemanja',lugar:'Mar',efeito:'nevoa',luz:'#b5dcf7'},
    'Oxum':{arq:'umbanda/oxum',lugar:'Cachoeiras',efeito:'ouro',luz:'#9fc8ff',contas:'Azul'},
    'Ogum':{arq:'umbanda/ogum',lugar:'Caminhos e lutas',efeito:'brasa',luz:'#ff9d92',contas:'Vermelho'},
    'Oxóssi':{arq:'umbanda/oxossi',lugar:'Mata',efeito:'vagalume',luz:'#96dba6'},
    'Xangô':{arq:'umbanda/xango',lugar:'Pedreira e justiça',efeito:'brasa',luz:'#e3b48c'},
    'Iansã':{arq:'umbanda/iansa',lugar:'Ventos e raios',efeito:'vento',luz:'#ffd45e',contas:'Amarelo'},
    'Obaluaê (Omolu)':{arq:'umbanda/obaluae',lugar:'Terra e cura',efeito:'poeira',luz:'#e9e3d6',icone:'Palha'},
    'Nanã':{arq:'umbanda/nana',lugar:'Lagos e chuva',efeito:'nevoa',luz:'#cfaef0',contas:'Roxo'},
    'Ibeji (Crianças)':{arq:'umbanda/ibeji',lugar:'Jardins',efeito:'festa',luz:'#ffb9d6'},
    'Caboclos':{arq:'umbanda/caboclos',lugar:'Mata',efeito:'vagalume',luz:'#96dba6',contas:'Verde'},
    'Pretos-Velhos':{arq:'umbanda/pretos-velhos',lugar:'Sabedoria e acolhimento',efeito:'poeira',luz:'#f0e6d2'},
    'Crianças (Erês)':{arq:'umbanda/criancas',lugar:'Alegria',efeito:'festa',luz:'#a9d9ff',icone:'Chupeta',contas:'Rosa e azul-claro'},
    'Baianos':{arq:'umbanda/baianos',lugar:'Nordeste',efeito:'ouro',luz:'#fbd65a',contas:'Amarelo'},
    'Boiadeiros':{arq:'umbanda/boiadeiros',lugar:'Sertão',efeito:'poeira',luz:'#e3b48c',contas:'Marrom'},
    'Marinheiros':{arq:'umbanda/marinheiros',lugar:'Mar',efeito:'nevoa',luz:'#a9ccff',icone:'Quepe'},
    'Ciganos':{arq:'umbanda/ciganos',lugar:'Estradas',efeito:'ouro',luz:'#f6cf6b',icone:'Leque'},
    'Malandros':{arq:'umbanda/malandros',lugar:'Ruas',efeito:'poeira',luz:'#ff9d92',contas:'Branco e vermelho'},
    'Exus e Pombagiras':{arq:'umbanda/exus',lugar:'Encruzilhada',efeito:'brasa',luz:'#ff9a86'}
  },
  // Contas dentro da regra geral da loja: Exus em preto e vermelho, Pombagiras em vermelho e dourado.
  quimbanda:{
    'capa':{arq:'quimbanda/quimbanda',efeito:'brasa',luz:'#f58a80'},
    'Cores gerais':{arq:'quimbanda/quimbanda',lugar:'Regra da loja',efeito:'brasa',luz:'#f58a80',icone:'Tridente',contas:'Preto e vermelho'},
    'Tranca Ruas':{arq:'quimbanda/tranca-ruas',lugar:'Reino das Encruzilhadas',efeito:'brasa',luz:'#ff9a86',contas:'Preto e vermelho'},
    'Sete Encruzilhadas':{arq:'quimbanda/sete-encruzilhadas',lugar:'Reino das Encruzilhadas',efeito:'brasa',luz:'#f6cf6b',icone:'Coroa',contas:'Preto e vermelho'},
    'Tiriri':{arq:'quimbanda/tiriri',lugar:'Reino das Encruzilhadas',efeito:'brasa',luz:'#ff9a86',icone:'Capa',contas:'Preto e vermelho'},
    'Marabô':{arq:'quimbanda/marabo',lugar:'Exu',efeito:'poeira',luz:'#f0a184',icone:'Charuto',contas:'Preto e vermelho'},
    'Exu Caveira':{arq:'quimbanda/exu-caveira',lugar:'Reino da Calunga',efeito:'nevoa',luz:'#e6e6ea',contas:'Preto e branco'},
    'Exu Veludo':{arq:'quimbanda/exu-veludo',lugar:'Exu',efeito:'poeira',luz:'#ff9a86',icone:'Cartola',contas:'Preto e vermelho'},
    'Exu Pantera':{arq:'quimbanda/exu-pantera',lugar:'Reino das Matas',efeito:'vagalume',luz:'#8fe0a5'},
    'Zé Pelintra':{arq:'quimbanda/ze-pelintra',lugar:'Reino da Lira',efeito:'ouro',luz:'#f0e6d2',contas:'Preto e vermelho'},
    'Maria Padilha':{arq:'quimbanda/maria-padilha',lugar:'Reino da Lira',efeito:'ouro',luz:'#ffb08a',contas:'Vermelho e dourado'},
    'Maria Mulambo':{arq:'quimbanda/maria-mulambo',lugar:'Pombagira',efeito:'poeira',luz:'#d2aeea',icone:'Saia'},
    'Maria Quitéria':{arq:'quimbanda/maria-quiteria',lugar:'Pombagira',efeito:'brasa',luz:'#ff9a86',contas:'Vermelho e dourado'},
    'Sete Saias':{arq:'quimbanda/sete-saias',lugar:'Pombagira',efeito:'festa',luz:'#f6cf6b',contas:'Vermelho e dourado'},
    'Rosa Caveira':{arq:'quimbanda/rosa-caveira',lugar:'Reino da Calunga',efeito:'nevoa',luz:'#ffb3c0',contas:'Preto e vermelho'},
    'Pombagira Cigana':{arq:'quimbanda/pombagira-cigana',lugar:'Pombagira',efeito:'ouro',luz:'#f6cf6b',contas:'Vermelho e dourado'},
    'Menina da Praia':{arq:'quimbanda/menina-da-praia',lugar:'Reino da Praia',efeito:'nevoa',luz:'#a9ccff'},
    'Reino das Encruzilhadas':{arq:'quimbanda/reino-encruzilhadas',lugar:'Sete Reinos',efeito:'brasa',luz:'#ff9a86',icone:'Encruzilhada',contas:'Preto e vermelho'},
    'Reino dos Cruzeiros':{arq:'quimbanda/reino-cruzeiros',lugar:'Sete Reinos',efeito:'nevoa',luz:'#e6e6ea',icone:'Cruz',contas:'Preto e vermelho'},
    'Reino das Matas':{arq:'quimbanda/reino-matas',lugar:'Sete Reinos',efeito:'vagalume',luz:'#8fe0a5',icone:'Folhas',contas:'Preto e vermelho'},
    'Reino da Calunga':{arq:'quimbanda/reino-calunga',lugar:'Sete Reinos',efeito:'nevoa',luz:'#e6e6ea',icone:'Portão',contas:'Preto e vermelho'},
    'Reino das Almas':{arq:'quimbanda/reino-almas',lugar:'Sete Reinos',efeito:'poeira',luz:'#f0e6d2',icone:'Vela',contas:'Preto e vermelho'},
    'Reino da Lira':{arq:'quimbanda/reino-lira',lugar:'Sete Reinos',efeito:'ouro',luz:'#f6cf6b',icone:'Lira',contas:'Preto e vermelho'},
    'Reino da Praia':{arq:'quimbanda/reino-praia',lugar:'Sete Reinos',efeito:'nevoa',luz:'#a9ccff',icone:'Mar',contas:'Preto e vermelho'}
  }
}
const arquivoCena=(arq,w)=>`assets/images/${arq}-${w}w.webp`
const cena=(nome,w,extra='')=>`<picture class="cena"><source type="image/avif" srcset="${arquivoCena(cenas[world][nome].arq,w).replace('.webp','.avif')}"><img src="${arquivoCena(cenas[world][nome].arq,w)}" alt="" ${extra}></picture>`

// Partículas leves sobre o cenário. Param sozinhas quando a tela sai da página.
const efeitos={
  brasa:{n:34,cor:['#ff9a4d','#ffd08a'],vx:.05,vy:-.55,r:1.7},
  vagalume:{n:26,cor:['#e6f59a','#b9f0a0'],vx:.12,vy:-.08,r:2.1},
  vento:{n:46,cor:['#ffe2c9'],vx:3.2,vy:.25,r:1.1,risco:11},
  nevoa:{n:9,cor:['#ffffff'],vx:.22,vy:0,r:120,alfa:.05},
  poeira:{n:44,cor:['#ffffff','#e7d6f2'],vx:.16,vy:-.05,r:1.1},
  ouro:{n:36,cor:['#ffe07a','#fff3c4'],vx:.04,vy:-.16,r:1.6},
  festa:{n:26,cor:['#ff8b8b','#ffe07a','#8fe0a5','#94c1ff','#ffb3d6'],vx:.08,vy:-.3,r:3.2,alfa:.6}
}
function particulas(canvas){
  const e=efeitos[canvas.dataset.efeito], ctx=canvas.getContext('2d'), k=Math.min(devicePixelRatio,2)
  let w=canvas.width=canvas.clientWidth*k, h=canvas.height=canvas.clientHeight*k, antes=0
  const lista=Array.from({length:e.n},()=>({x:Math.random()*w,y:Math.random()*h,r:e.r*k*(.5+Math.random()*.8),c:e.cor[Math.random()*e.cor.length|0],f:Math.random()*6,v:.6+Math.random()*.8}))
  const quadro=t=>{
    if(!canvas.isConnected||!canvas.closest('dialog')?.open&&canvas.closest('dialog'))return
    requestAnimationFrame(quadro)
    if(t-antes<30||document.hidden)return
    antes=t
    if(canvas.clientWidth*k!==w||canvas.clientHeight*k!==h){w=canvas.width=canvas.clientWidth*k;h=canvas.height=canvas.clientHeight*k}
    ctx.clearRect(0,0,w,h)
    for(const p of lista){
      p.x+=(e.vx+Math.sin(t/1400+p.f)*.25)*k*p.v*2;p.y+=e.vy*k*p.v*2
      const m=p.r+20
      if(p.x>w+m)p.x=-m;if(p.x<-m)p.x=w+m;if(p.y<-m)p.y=h+m;if(p.y>h+m)p.y=-m
      const a=(e.alfa||.9)*(e.alfa===.05?1:.45+.55*Math.sin(t/700*p.v+p.f))
      ctx.globalAlpha=Math.max(0,a)
      if(e.risco){ctx.strokeStyle=p.c;ctx.globalAlpha*=.4;ctx.lineWidth=p.r;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-e.risco*k*p.v*3,p.y-2*k);ctx.stroke();continue}
      const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*(e.r>50?1:2.4))
      g.addColorStop(0,p.c);g.addColorStop(.35,p.c+(e.r>50?'90':'70'));g.addColorStop(1,p.c+'00')
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,p.r*(e.r>50?1:2.4),0,7);ctx.fill()
    }
  }
  requestAnimationFrame(quadro)
}
