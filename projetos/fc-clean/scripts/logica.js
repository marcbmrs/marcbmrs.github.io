/* FC Clean • regras puras da prévia (sem DOM). Testes em tests/logica.test.js */
const servicos = {
  sofa:     {nome:'Sofá',            plural:'sofás',            dica:'Por lugares ou por medida'},
  cama:     {nome:'Colchão',         plural:'colchões',         dica:'Do solteiro ao king'},
  poltrona: {nome:'Poltrona',        plural:'poltronas',        dica:'É só dizer quantas'},
  cadeira:  {nome:'Cadeira',         plural:'cadeiras',         dica:'É só dizer quantas'},
  tapete:   {nome:'Tapete',          plural:'tapetes',          dica:'Medida aproximada, se souber'},
  rolo:     {nome:'Cortina de rolo', plural:'cortinas de rolo', dica:'Somente o modelo de rolo'},
  carro:    {nome:'Automóvel',       plural:'automóveis',       dica:'Sob consulta'}
}

/* Pontos em % da imagem: [x, y, raio x, raio y] */
const ambientes = [
  {id:'sala',   nome:'Sala',   icone:'sofa',    alt:'Sala ilustrativa com sofá azul, poltrona, tapete e cortina de rolo',
   pontos:{sofa:[43,55,36,21], poltrona:[87,62,15,22], tapete:[40,86,52,15], rolo:[11.5,15,13,20]}},
  {id:'quarto', nome:'Quarto', icone:'cama',    alt:'Quarto ilustrativo com colchão sobre a cama e cortina de rolo na janela',
   pontos:{cama:[50,70,42,26], rolo:[88.5,13,11,18]}},
  {id:'jantar', nome:'Jantar', icone:'cadeira', alt:'Sala de jantar ilustrativa com cadeiras estofadas e tapete',
   pontos:{cadeira:[66,56,22,34], tapete:[88.5,70,12,14]}},
  {id:'carro',  nome:'Carro',  icone:'carro',   alt:'Interior ilustrativo de um carro com bancos de tecido',
   pontos:{carro:[56,60,34,36]}}
]

const cores = {Branco:'#e9e6df', Bege:'#d8c6a8', Cinza:'#8d959e', Marrom:'#8b5b45', Preto:'#34363d',
  Azul:'#4f8fc8', Verde:'#6d8f6b', Vermelho:'#b04a42'}

const opcoes = {
  formato:   ['Reto','Em L'],
  lado:      ['Esquerdo','Direito'],
  lugares:   ['2','3','4','5 ou mais'],
  assento:   ['Fixo','Retrátil','Não sei'],
  almofadas: ['Fixas','Removíveis','Não sei'],
  cor:       [...Object.keys(cores),'Outra','Não sei'],
  tecido:    ['Suede','Linho','Veludo','Chenille','Outro','Não sei'],
  tamanho:   ['Solteiro','Solteiro e meio','Casal','Queen','King','Outro','Não sei']
}

/* Etapas do assistente por serviço. Cada etapa lista as chaves que pergunta. */
const etapas = {
  sofa: [
    {titulo:'Formato e tamanho', chaves:['formato','lado','lugares','medida']},
    {titulo:'Assento e almofadas', chaves:['assento','almofadas']},
    {titulo:'Cor e tecido', chaves:['cor','tecido']}
  ],
  cama: [{titulo:'Tamanho', chaves:['tamanho']}]
}

const limpo = v => String(v ?? '').replace(/\s+/g,' ').trim().slice(0,120)
const minusc = v => v.charAt(0).toLowerCase() + v.slice(1)
const lista = a => a.length < 2 ? a.join('') : a.slice(0,-1).join(', ') + ' e ' + a.at(-1)
const sabe = v => v && v !== 'Não sei' && v !== 'Outra' && v !== 'Outro'

/* Frase natural de um item, como alguém escreveria no WhatsApp. */
function frase(item){
  const s = servicos[item.tipo], q = Math.max(1, item.qtd|0 || 1)
  let t = q > 1 ? q + ' ' + s.plural : s.nome
  const partes = [], duvidas = []
  if(item.tipo === 'sofa'){
    if(item.formato === 'Em L') t += ' em L'
    if(item.lugares) t += ' de ' + item.lugares + ' lugares'
    if(item.formato === 'Em L' && item.lado) partes.push('chaise do lado ' + minusc(item.lado))
    if(limpo(item.medida)) partes.push('medida aproximada ' + limpo(item.medida))
    if(item.assento === 'Retrátil') partes.push('retrátil')
    if(item.assento === 'Fixo') partes.push('não retrátil')
    if(item.almofadas === 'Removíveis') partes.push('com almofadas removíveis')
    if(item.almofadas === 'Fixas') partes.push('com almofadas fixas')
    if(sabe(item.cor)) partes.push('cor ' + minusc(item.cor))
    if(sabe(item.tecido)) partes.push('tecido ' + minusc(item.tecido))
    if(item.assento === 'Não sei') duvidas.push('se é retrátil')
    if(item.almofadas === 'Não sei') duvidas.push('se as almofadas saem')
    if(item.tecido === 'Não sei') duvidas.push('o tecido')
  }
  if(item.tipo === 'cama'){
    if(sabe(item.tamanho)) t += ' ' + minusc(item.tamanho)
    if(item.tamanho === 'Outro') partes.push('outro tamanho')
    if(item.tamanho === 'Não sei') duvidas.push('o tamanho')
  }
  if((item.tipo === 'tapete' || item.tipo === 'rolo') && limpo(item.medida)) partes.push('medida aproximada ' + limpo(item.medida))
  if(item.tipo === 'carro') partes.push('sob consulta')
  if(partes.length) t += ', ' + partes.join(', ')
  t += '.'
  if(duvidas.length) t += ' Não sei dizer ' + lista(duvidas) + '.'
  if(limpo(item.obs)) t += ' Obs.: ' + limpo(item.obs).replace(/\.?$/,'.')
  if(item.foto) t += ' Vou enviar foto.'
  return t
}

/* Detalhes curtos para a lista do pedido (sem o nome do serviço). */
function detalhes(item){
  const d = []
  if(item.formato === 'Em L') d.push('Em L' + (item.lado ? ', lado ' + minusc(item.lado) : ''))
  if(item.lugares) d.push(item.lugares + ' lugares')
  if(limpo(item.medida)) d.push(limpo(item.medida))
  if(item.assento === 'Retrátil') d.push('Retrátil')
  if(item.almofadas === 'Removíveis') d.push('Almofadas removíveis')
  if(sabe(item.cor)) d.push(item.cor)
  if(sabe(item.tecido)) d.push(item.tecido)
  if(item.tamanho) d.push(item.tamanho === 'Outro' ? 'Outro tamanho' : item.tamanho === 'Não sei' ? 'Tamanho a confirmar' : item.tamanho)
  if(item.tipo === 'carro') d.push('Sob consulta')
  if(item.foto) d.push('Com foto')
  return d
}

function mensagem(itens, foto = false){
  const ola = 'Olá! Gostaria de um orçamento de higienização.'
  const comFoto = foto || itens.some(i => i.foto)
  if(!itens.length) return comFoto ? ola + ' Vou mandar uma foto da peça por aqui.' : ola
  const semFoto = new Set(itens.filter(i => !i.foto).map(i => i.tipo))
  const corpo = itens.map(i => {
    const detalhe = i.foto && semFoto.has(i.tipo) ? ' (com foto)' : ''
    return '• ' + frase({...i, foto:false}) + detalhe
  }).join('\n')
  const fim = comFoto ? '\n\nVou mandar ' + (itens.filter(i => i.foto).length + (foto ? 1 : 0) > 1 ? 'as fotos' : 'a foto') + ' por aqui.' : ''
  return ola + '\n\n' + corpo + fim
}

/* Atalho por foto: a lista de tipos marcados passa a valer exatamente como está.
   - tipo marcado sem peça no pedido: entra uma peça só de foto (soFoto);
   - tipo recém-marcado: inclui as peças descritas desse tipo;
   - tipo que continua marcado: preserva a escolha individual de cada peça;
   - tipo desmarcado: sai a peça só de foto; a descrita fica, sem o aviso de foto.
   Sem nenhum tipo marcado, vale o pedido genérico por foto (foto: true). */
function conciliaFoto(itens, marcados){
  const quer = new Set(marcados)
  const antes = new Set(tiposComFoto(itens))
  const novo = itens.filter(i => !(i.soFoto && !quer.has(i.tipo))).map(i => {
    const item = {...i}
    if(!quer.has(i.tipo)) delete item.foto
    else if(!antes.has(i.tipo)) item.foto = true
    return item
  })
  for(const t of quer) if(servicos[t] && !novo.some(i => i.tipo === t)) novo.push({tipo:t, qtd:1, foto:true, soFoto:true})
  return {itens: novo, foto: quer.size === 0}
}
const tiposComFoto = itens => [...new Set(itens.filter(i => i.foto).map(i => i.tipo))]

/* Texto a mostrar na mensagem final. O rascunho guarda o que a pessoa escreveu e de qual
   texto automático ela partiu; se o pedido mudou depois, o rascunho continua valendo e
   o estado avisa que há uma versão automática mais nova. */
function textoMensagem(auto, rascunho){
  if(!rascunho || typeof rascunho.texto !== 'string' || rascunho.texto === auto) return {texto:auto, estado:'auto'}
  return {texto:rascunho.texto, estado: rascunho.base === auto ? 'editada' : 'desatualizada'}
}

const total = itens => itens.reduce((n, i) => n + Math.max(1, i.qtd|0 || 1), 0)
const contagem = (itens, tipo) => itens.filter(i => i.tipo === tipo).reduce((n, i) => n + i.qtd, 0)

/* Sugere peças que dividem ambiente com o que já está no pedido. Nunca sugere o que já entrou. */
function sugestoes(itens, max = 3){
  const tem = new Set(itens.map(i => i.tipo)), s = []
  for(const a of ambientes){
    const tipos = Object.keys(a.pontos)
    if(tipos.some(t => tem.has(t))) for(const t of tipos) if(!tem.has(t) && !s.includes(t)) s.push(t)
  }
  return s.slice(0, max)
}

/* Descrição falada do sofá em montagem, para a legenda e leitores de tela. */
function legendaSofa(d){
  const p = ['Sofá' + (d.formato === 'Em L' ? ' em L' : '')]
  if(d.lugares) p[0] += ' de ' + d.lugares + ' lugares'
  if(d.formato === 'Em L' && d.lado) p.push('chaise à ' + (d.lado === 'Direito' ? 'direita' : 'esquerda'))
  if(d.assento === 'Retrátil') p.push('retrátil')
  if(d.almofadas === 'Removíveis') p.push('almofadas removíveis')
  if(sabe(d.cor)) p.push(minusc(d.cor))
  if(sabe(d.tecido)) p.push(minusc(d.tecido))
  return p.join(' · ')
}

/* Tons do estofado a partir de uma cor base (#rrggbb): [luz, base, sombra, fundo, base escura]. */
function tons(hex){
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255]
  const mix = (alvo, f) => '#' + c.map(v => Math.round(v + (alvo - v) * f).toString(16).padStart(2,'0')).join('')
  return [mix(255,.34), hex, mix(0,.16), mix(0,.34), mix(0,.52)]
}

const api = {servicos, ambientes, cores, opcoes, etapas, frase, detalhes, mensagem, total, contagem, sugestoes, legendaSofa, tons, conciliaFoto, tiposComFoto, textoMensagem}
if(typeof module !== 'undefined') module.exports = api
