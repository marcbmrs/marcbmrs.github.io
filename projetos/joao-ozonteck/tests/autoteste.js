// Roteiro que roda dentro da página quando a URL traz ?autoteste=1 (usar junto com mov=0).
// Percorre a experiência com cliques reais e grava o resultado em <pre id="autoteste">.
// ?ate=<etapa> para no meio do roteiro, para capturas de tela.
const $ = s => document.querySelector(s)
const $$ = s => [...document.querySelectorAll(s)]
const pausa = (ms = 60) => new Promise(r => setTimeout(r, ms))
const resultados = []
const ok = (nome, condicao, detalhe = '') => resultados.push({ nome, ok: !!condicao, detalhe: condicao ? '' : String(detalhe) })
const sem3d = new URLSearchParams(location.search).get('sem3d') === '1'
const visivel = e => !!e && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden'

function dentroDaTela(e, margem = 1) {
  const r = e.getBoundingClientRect()
  const fundo = innerWidth >= 960 ? innerHeight : $('.abas').getBoundingClientRect().top
  return r.width > 0 && r.left >= -margem && r.right <= innerWidth + margem && r.top >= -margem && r.bottom <= fundo + margem
}

async function ir(vista) {
  location.hash = '#' + vista
  await pausa(120)
}

function conferirTela(nome) {
  const doc = document.documentElement
  ok(`${nome}: sem rolagem horizontal`, doc.scrollWidth <= innerWidth && document.body.scrollWidth <= innerWidth, `${doc.scrollWidth} > ${innerWidth}`)
  const tela = $(`[data-tela="${document.body.dataset.vista}"]`)
  const alvo = tela.querySelector('[data-alvo]').getBoundingClientRect()
  ok(`${nome}: palco 3D com espaço`, alvo.height >= 118 && alvo.width >= 200, `${Math.round(alvo.width)}x${Math.round(alvo.height)}`)
  const pequenos = [], fora = []
  for (const e of [...tela.querySelectorAll('button, a'), ...$$('.abas a')]) {
    if (!visivel(e) || e.classList.contains('rotulo-no') || e.classList.contains('toque-caixa')) continue
    const r = e.getBoundingClientRect()
    const rotulo = (e.textContent.trim() || e.getAttribute('aria-label') || e.id).slice(0, 28)
    if (r.height < 40 || r.width < 40) pequenos.push(`${rotulo} ${Math.round(r.width)}x${Math.round(r.height)}`)
    if (!e.closest('.trilho') && (r.left < -1 || r.right > innerWidth + 1)) fora.push(rotulo)
  }
  ok(`${nome}: alvos de toque com 40 px ou mais`, pequenos.length === 0, pequenos.join('; '))
  ok(`${nome}: nada cortado nas laterais`, fora.length === 0, fora.join('; '))
}

const etapas = {
  async inicio() {
    await ir('inicio')
    if (sem3d) ok('sem WebGL: página segue sem a cena 3D', !window.__previa.cena && document.body.dataset.sem3d !== undefined)
    else ok('cena 3D criada', !!window.__previa.cena, 'WebGL indisponível neste navegador')
    ok('início: caixa fechada ao abrir', document.body.dataset.caixa === 'fechada')
    ok('início: título visível', visivel($('#t-inicio')) && dentroDaTela($('#t-inicio')))
    ok('início: "Toque para descobrir" visível sem rolar', dentroDaTela($('#abrirCaixa')))
    ok('início: "Pular animação" visível sem rolar', dentroDaTela($('#pularAbertura')))
    ok('início: atalhos para equipe e produtos visíveis', $$('[data-estado="fechada"] .atalhos a').every(a => dentroDaTela(a)))
    conferirTela('início')
  },
  async arrasto() {
    const cena = window.__previa.cena
    if (cena) { cena.arrastarTampa(1); ok('arrasto: a tampa acompanha o dedo', cena.estado.abertura > 0.4 && !cena.estado.aberta) }
  },
  async aberta() {
    const cena = window.__previa.cena
    if (cena) cena.soltarTampa()
    $('#abrirCaixa').click()
    await pausa(200)
    ok('abertura: caixa aberta', document.body.dataset.caixa === 'aberta')
    ok('abertura: produtos fora da caixa', !cena || (cena.estado.aberta && cena.estado.abertura === 1))
    ok('abertura: caminho da equipe visível sem rolar', dentroDaTela($('.caminho-principal')))
    ok('abertura: caminho de produtos visível sem rolar', dentroDaTela($$('#inicio .caminho')[1]))
    const [a, b] = $$('#inicio .caminho').map(c => c.getBoundingClientRect().height)
    ok('abertura: caminho da equipe tem mais destaque', a > b, `${a} x ${b}`)
    const atalhos = $$('[data-estado="aberta"] .atalhos a')
    // em telas muito baixas os atalhos ficam logo abaixo dos dois caminhos, ao rolar o painel
    ok('abertura: atalhos "Simular meus ganhos" e "Entender como funciona" visíveis', atalhos.length === 2 && atalhos.every(x => visivel(x)) && (innerHeight < 700 || atalhos.every(x => dentroDaTela(x))), atalhos.map(x => x.textContent).join('|'))
    conferirTela('caixa aberta')
  },
  async produtos() {
    await ir('produtos')
    ok('produtos: seis categorias', $$('#abasCategorias [role="tab"]').length === 6)
    ok('produtos: perfumaria primeiro', $('#abasCategorias [aria-selected="true"]').textContent === 'Perfumaria')
    conferirTela('produtos')
    $('#catProxima').click()
    await pausa()
    ok('produtos: seta avança a categoria', $('#abasCategorias [aria-selected="true"]').textContent === 'Cosméticos')
    ok('produtos: ação da categoria visível', visivel($('#fichaAcao')) && $('#fichaAcao').textContent === 'Quero conhecer os produtos')
    $('#catAnterior').click()
    await pausa()
  },
  async quiz() {
    $('#fichaAcao').click()
    await pausa()
    ok('fragrância: primeira pergunta', $('#quizTitulo').textContent === 'Qual estilo combina mais contigo?' && $$('.opcao').length === 5)
    conferirTela('fragrância, pergunta')
    for (const resposta of ['Elegante', 'Trabalho', 'Amadeirada']) {
      $$('.opcao').find(b => b.textContent === resposta).click()
      await pausa()
    }
    ok('fragrância: resultado mostra a família', visivel($('#quizResultado')) && $('#resNome').textContent === 'Família Amadeirada')
    conferirTela('fragrância, resultado')
  },
  async folha() {
    $('#resAcao').click()
    await pausa()
    const folha = $('#folhaContato')
    ok('mensagem: folha aberta', folha.open)
    ok('mensagem: leva o perfil olfativo', /meu perfil foi: família Amadeirada, estilo elegante, para o trabalho/.test($('#folhaMensagem').textContent))
    ok('mensagem: WhatsApp desativado na prévia', $('#folhaWhats').getAttribute('aria-disabled') === 'true' && !$('#folhaWhats').hasAttribute('href'))
    ok('mensagem: copiar disponível', visivel($('#folhaCopiar')))
    const r = folha.getBoundingClientRect()
    ok('mensagem: folha cabe na tela', r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && r.top >= 0, JSON.stringify(r))
  },
  async equipe() {
    if ($('#folhaContato').open) $('#folhaFechar').click()
    await ir('equipe')
    ok('equipe: convite para tocar no ponto', visivel($('#redeComecar')))
    conferirTela('equipe')
    $('#redeComecar').click()
    await pausa()
    ok('equipe: cinco passos', $$('#listaPassos button').length === 5 && visivel($('#listaPassos')))
    ok('equipe: sequência começa em "Você começa revendendo."', /01\. Você começa revendendo\./.test($('#cartaoNo').textContent), $('#cartaoNo').textContent)
    ok('equipe: explicação do passo', $('#cartaoNo').textContent.length > 40)
    const cena = window.__previa.cena
    ok('equipe: começa no primeiro passo', $('#listaPassos [aria-current]').textContent === '01')
    $('#redeAvancar').click()
    ok('equipe: avança sob comando', $('#listaPassos [aria-current]').textContent === '02')
    $$('#listaPassos button')[4].click()
    ok('equipe: rede completa', !cena || cena.estado.etapaRede === 5)
    await pausa(200)
    ok('equipe: último passo fala de bonificações conforme o plano', /Você pode receber bonificações conforme o plano\./.test($('#cartaoNo').textContent))
    if (cena) {
      cena.avancar(0.2)
      const rotulos = cena.rotulos()
      ok('equipe: seis pontos com rótulo', rotulos.filter(r => r.visivel).length === 6, JSON.stringify(rotulos))
    }
    ok('equipe: aviso de ilustração educativa', /não representa ganhos/.test($('#pRede .aviso').textContent))
    conferirTela('equipe, rede')
  },
  async ganhos() {
    $('#pRede [data-ir="equipe:abaGanhos"]').click()
    await pausa()
    ok('ganhos: "Entender como funciona" abre a aba de ganhos', $('#abaGanhos').getAttribute('aria-selected') === 'true' && visivel($('#pGanhos')))
    ok('ganhos: três caminhos', $$('#caminhosGanho button').map(b => b.textContent).join('|') === 'Venda direta|Primeiras compras|Recompras')
    ok('ganhos: venda direta explica dobro, acréscimo e margem', /100% sobre o custo · 50% da venda/.test($('#ganhoConta').textContent) && /dobro do custo/.test($('#ganhoDetalhe').textContent))
    ok('ganhos: conta da venda direta marcada como exemplo fictício', $('#ganhoConta .selo').textContent === 'Exemplo fictício')
    ok('ganhos: aviso do plano fala em pontos e não confirma', /sobre pontos, não sobre reais/.test($('#avisoPlano').textContent) && /ainda não confirmados pelo João/.test($('#avisoPlano').textContent) && /Não há garantia de ganhos/.test($('#avisoPlano').textContent))
    $('#regrasAbrir').click()
    await pausa()
    ok('ganhos: condições para receber', visivel($('#listaRegras')) && $$('#listaRegras li').length === 6 && /Cadastrar pessoas não gera ganho/.test($('#listaRegras').textContent))
    $('#regrasAbrir').click()
    $('#pGanhos').closest('.painel').scrollTop = 0
    await pausa()
    conferirTela('ganhos')
  },
  async niveis() {
    const cena = window.__previa.cena
    $$('#caminhosGanho button')[1].click()
    await pausa()
    const visiveis = () => $$('#listaNiveis button').filter(b => !b.hidden)
    ok('níveis: primeira compra vai até o 5º nível', visiveis().length === 5)
    ok('níveis: 1º nível da primeira compra', /^1º nível · primeira compra20%dos pontos da primeira compra/.test($('#cartaoNivel').textContent), $('#cartaoNivel').textContent)
    visiveis()[3].click()
    await pausa()
    ok('níveis: 4º nível da primeira compra', /5%dos pontos da primeira compra/.test($('#cartaoNivel').textContent))
    $$('#caminhosGanho button')[2].click()
    await pausa()
    ok('níveis: recompra vai até o 9º nível', visiveis().length === 9)
    const esperado = ['12%', '8%', '8%', '4%', '4%', '4%', '6%', '6%', '8%']
    const lidos = []
    for (const b of visiveis()) { b.click(); await pausa(20); lidos.push($('#cartaoNivel .pct').textContent) }
    ok('níveis: percentuais de recompra do manual', lidos.join() === esperado.join(), lidos.join())
    ok('níveis: 9º nível exige qualificação', /Ozon Platinum/.test($('#cartaoNivel').textContent))
    visiveis()[6].click()
    await pausa(200)
    ok('níveis: 7º nível exige Ozon Silver', /Exige a qualificação Ozon Silver/.test($('#cartaoNivel').textContent))
    ok('níveis: percentuais nunca viram reais', !/R\$/.test($('#ganhoNiveis').textContent) && /dos pontos/.test($('#cartaoNivel').textContent))
    if (cena) {
      cena.avancar(0.3)
      ok('níveis: anéis 3D acompanham o nível escolhido', cena.estado.niveis.ligado && cena.estado.niveis.nivel === 7 && cena.estado.niveis.alcance === 9 && cena.estado.preset === 'ganhos')
      ok('níveis: só "Você" fica rotulado', cena.rotulos().filter(r => r.visivel).map(r => r.id).join() === 'voce', JSON.stringify(cena.rotulos()))
    }
    $('#pGanhos').closest('.painel').scrollTop = 0
    conferirTela('ganhos, níveis')
  },
  async apoio() {
    const cena = window.__previa.cena
    $('#abaApoio').click()
    await pausa()
    if (cena) ok('apoio: rede volta aos pontos', !cena.estado.niveis.ligado && cena.estado.preset === 'apoio')
    const titulos = () => $$('#listaApoio button').map(b => b.textContent)
    ok('apoio: mensagem do João e cinco apoios dele', visivel($('#boasVindas')) && titulos().length === 5 && titulos()[0] === 'Acompanhamento pessoal', titulos().join('|'))
    ok('apoio: cartão diz quem oferece', /Oferecido pelo João/.test($('#cartaoApoio').textContent))
    ok('apoio: sem foto inventada (monograma)', !$('#retrato img') && $('#retrato').textContent === 'J')
    $$('#origensApoio button')[1].click()
    await pausa()
    ok('apoio: cinco recursos da empresa', titulos().length === 5 && titulos().includes('Treinamentos da Ozon Academy') && titulos().includes('Escritório virtual'), titulos().join('|'))
    $$('#listaApoio button')[4].click()
    await pausa()
    ok('apoio: benefício abre a explicação', /Plano de carreira e incentivos/.test($('#cartaoApoio').textContent) && /Disponibilizado pela Ozonteck/.test($('#cartaoApoio').textContent))
    $$('#origensApoio button')[0].click()
    await pausa()
    conferirTela('apoio')
  },
  async simular() {
    $('#abaGanhos').click()
    $$('#caminhosGanho button')[0].click()
    await pausa()
    $('#ganhoVenda [data-ir="comecar:abaSimular"]').click()
    await pausa(150)
    ok('simulação: "Simular meus ganhos" leva à calculadora', document.body.dataset.vista === 'comecar' && $('#abaSimular').getAttribute('aria-selected') === 'true' && visivel($('#pSimular')))
    ok('simulação: título e subtítulo', $('#t-comecar').textContent === 'Quanto você pode ganhar revendendo?' && /descubra como as vendas podem se encaixar na sua rotina/.test($('#pSimular').textContent))
    const valores = () => [$('#simQtd'), $('#simCusto'), $('#simFaturamento'), $('#simLucro'), $('#simFinal')].map(e => e.textContent).join(' | ')
    const mover = async q => { const c = $('#simQuantidade'); c.value = q; c.dispatchEvent(new Event('input', { bubbles: true })); await pausa(30) }
    ok('simulação: começa em 10 perfumes', valores() === '10 perfumes | R$ 300,00 | R$ 600,00 | R$ 300,00 | R$ 300,00', valores())
    ok('simulação: selo de exemplo fictício', $('#simSelo').textContent === 'Exemplo fictício')
    const aviso = 'Simulação ilustrativa com valores fictícios. Os resultados dependem das vendas realizadas, dos custos e das condições comerciais vigentes. Não há garantia de ganhos.'
    ok('simulação: aviso permanente junto aos resultados', $('#simResultado').contains($('#simAviso')) && $('#simAviso').textContent.trim() === aviso && visivel($('#simAviso')))
    await mover(0)
    ok('simulação: zero perfumes', valores() === '0 perfumes | R$ 0,00 | R$ 0,00 | R$ 0,00 | R$ 0,00', valores())
    ok('simulação: vitrine vazia com zero', $$('.frasco.aceso').length === 0)
    const atalho = async q => { $$('#simAtalhos button').find(b => b.textContent === String(q)).click(); await pausa(30) }
    await atalho(50)
    ok('simulação: atalho de 50', valores() === '50 perfumes | R$ 1.500,00 | R$ 3.000,00 | R$ 1.500,00 | R$ 1.500,00' && $('#simQuantidade').value === '50', valores())
    await atalho(100)
    ok('simulação: atalho de 100', valores() === '100 perfumes | R$ 3.000,00 | R$ 6.000,00 | R$ 3.000,00 | R$ 3.000,00', valores())
    ok('simulação: vitrine cheia com 100', $$('.frasco.aceso').length === 10)
    await mover(250)
    ok('simulação: controle não passa de 100', $('#simNumero').textContent === '100')
    await mover(30)
    ok('meta diária para 30 vendas', $('#simMeta').textContent.includes('1 perfume por dia'))
    ok('simulação: 30 perfumes como no briefing', valores() === '30 perfumes | R$ 900,00 | R$ 1.800,00 | R$ 900,00 | R$ 900,00', valores())
    ok('simulação: vitrine acompanha (3 de 10 frascos)', $$('.frasco.aceso').length === 3 && $('#vitrineNumero').textContent === '30')
    ok('simulação: vitrine visível no palco', visivel($('#vitrine')) && $('#vitrine').getBoundingClientRect().height >= 110)
    ok('simulação: controle anuncia o resultado', $('#simQuantidade').getAttribute('aria-valuetext') === '30 perfumes por mês, lucro bruto de R$ 900,00')
    ok('simulação: lucro bruto em destaque', parseFloat(getComputedStyle($('#simLucro')).fontSize) >= 2 * parseFloat(getComputedStyle($('#simFaturamento')).fontSize))
    ok('simulação: lucro bruto visível sem rolar', dentroDaTela($('#simLucro')) || innerHeight < 620, JSON.stringify($('#simLucro').getBoundingClientRect()))
    conferirTela('simulação')
  },
  async personalizar() {
    const digitar = async (id, texto) => { const c = $(id); c.value = texto; c.dispatchEvent(new Event('input', { bubbles: true })); await pausa(30) }
    const final = () => [$('#simCusto'), $('#simFaturamento'), $('#simLucro'), $('#simFinal')].map(e => e.textContent).join(' | ')
    $('#simPersonalizar').click()
    await pausa()
    ok('personalizar: campos aparecem', visivel($('#simCampos')) && $('#simCampoCusto').value === '30,00' && $('#simCampoPreco').value === '60,00' && $('#simCampoDespesas').value === '0,00')
    await digitar('#simCampoCusto', '42,50')
    await digitar('#simCampoPreco', '79,90')
    ok('personalizar: custo e preço próprios', final() === 'R$ 1.275,00 | R$ 2.397,00 | R$ 1.122,00 | R$ 1.122,00', final())
    await digitar('#simCampoDespesas', '122')
    ok('personalizar: despesas adicionais entram no resultado', $('#simFinal').textContent === 'R$ 1.000,00' && $('#simLucro').textContent === 'R$ 1.122,00', final())
    await digitar('#simCampoCusto', 'abc')
    ok('personalizar: texto inválido é barrado', $('#simCampoCusto').getAttribute('aria-invalid') === 'true' && /Use só números/.test($('#simErro').textContent) && $('#simLucro').textContent === 'R$ 1.122,00', final())
    await digitar('#simCampoCusto', '-5')
    ok('personalizar: valor negativo é barrado', $('#simCampoCusto').getAttribute('aria-invalid') === 'true' && $('#simLucro').textContent === 'R$ 1.122,00')
    $('#simRestaurar').click()
    await pausa()
    ok('personalizar: "Voltar ao exemplo" restaura', $('#simCampoCusto').value === '30,00' && !$('#simCampoCusto').hasAttribute('aria-invalid') && $('#simLucro').textContent === 'R$ 900,00' && $('#simErro').textContent === '')
    await digitar('#simCampoDespesas', '1.200')
    ok('personalizar: milhar sem vírgula e prejuízo em destaque', $('#simFinal').textContent === '-R$ 300,00 · prejuízo' && $('#simFinal').closest('.sim-destaque.prejuizo') && $('#simResumo').textContent.includes('-R$ 300,00'), $('#simFinal').textContent)
    await digitar('#simCampoPreco', '25')
    ok('personalizar: preço abaixo do custo dá lucro bruto negativo', $('#simLucro').textContent === '-R$ 150,00' && /cada venda sai no prejuízo/.test($('#simPorVenda').textContent), final())
    ok('personalizar: aviso continua na tela', $('#simAviso').textContent.trim().startsWith('Simulação ilustrativa com valores fictícios.'))
    ok('personalizar: nota sobre a tabela oficial', /não representam a tabela oficial da Ozonteck/.test($('#simCampos').textContent))
    conferirTela('simulação personalizada')
  },
  async mensagem() {
    $('#pSimular [data-contato="simulacao"]').focus()
    $('#pSimular [data-contato="simulacao"]').click()
    await pausa()
    ok('simulação → contato: folha aberta', $('#folhaContato').open && $('#folhaTitulo').textContent === 'Quero começar com o João')
    ok('simulação → contato: mensagem do briefing', $('#folhaMensagem').textContent === 'Olá, João! Fiz uma simulação de revenda de perfumes no seu site e gostaria de entender como posso começar a fazer parte da sua equipe.', $('#folhaMensagem').textContent)
    ok('simulação → contato: WhatsApp desativado', $('#folhaWhats').getAttribute('aria-disabled') === 'true' && !$('#folhaWhats').hasAttribute('href'))
    ok('simulação → contato: mensagem não leva valores', !/R\$|\d/.test($('#folhaMensagem').textContent))
  },
  async kit() {
    if ($('#folhaContato').open) $('#folhaFechar').click()
    $('#simRestaurar').click()
    $('#abaKit').click()
    await pausa(150)
    ok('kit: vitrine da simulação some', !visivel($('#vitrine')) && document.body.dataset.comecar === 'kit')
    conferirTela('como começar')
    $$('#itensKit button')[0].click()
    await pausa()
    ok('kit: item mostra a linha', /Perfumaria/.test($('#cartaoKit').textContent))
  },
  async custos() {
    $('#abaCustos').click()
    await pausa()
    const itens = $$('#listaCondicoes .condicao')
    ok('investimento: quatro condições', itens.length === 4)
    ok('investimento: todas marcadas "A confirmar"', itens.every(i => i.querySelector('.selo').textContent === 'A confirmar'))
    ok('investimento: nenhum valor em reais', !/R\$\s?\d/.test($('#pCustos').textContent))
    ok('investimento: "Quanto preciso para começar?"', /Quanto preciso para começar\?/.test($('#pCustos').textContent) && /não por uma taxa de serviço/.test($('#pCustos').textContent))
    $('#pCustos [data-contato="kits"]').click()
    await pausa()
    ok('investimento: consultar kits abre a mensagem', $('#folhaContato').open && /consultar os kits disponíveis/.test($('#folhaMensagem').textContent))
    $('#folhaFechar').click()
    await pausa()
    conferirTela('investimento')
  },
  async jornada() {
    $('#abaJornada').click()
    await pausa()
    const botoes = $$('#listaJornada button')
    ok('jornada: seis etapas', botoes.length === 6)
    ok('jornada: etapas do briefing', botoes[0].querySelector('.nome').textContent === 'Conheça os produtos' && botoes[5].querySelector('.nome').textContent === 'Comece a revender e desenvolver seu negócio')
    botoes[3].click()
    await pausa()
    ok('jornada: etapa abre ao toque', botoes[3].getAttribute('aria-expanded') === 'true' && botoes[0].getAttribute('aria-expanded') === 'false')
    ok('jornada: etapas anteriores ficam marcadas', $$('#listaJornada li.feito').length === 3)
    conferirTela('jornada')
  },
  async contato() {
    await ir('contato')
    ok('contato: dois caminhos', $$('#contato .caminho[data-contato]').length === 2)
    ok('contato: atalhos para simular e consultar kits', dentroDaTela($('#contato .atalhos a')) || $('#contato .painel').scrollHeight > $('#contato .painel').clientHeight)
    ok('contato: cadastro oficial desativado', $('#btnCadastro').getAttribute('aria-disabled') === 'true')
    ok('contato: avisos de prévia e independência', /Marcos Dev/.test($('.rodape').textContent) && /Não é o site oficial/.test($('.rodape').textContent))
    conferirTela('contato')
    $('#contato [data-contato="equipe"]').focus()
    $('#contato [data-contato="equipe"]').click()
    await pausa()
    ok('contato: mensagem da equipe', /como funciona a revenda, o investimento inicial e o acompanhamento da equipe/.test($('#folhaMensagem').textContent))
    $('#folhaFechar').click()
    await pausa()
    ok('contato: foco volta ao botão que abriu', document.activeElement === $('#contato [data-contato="equipe"]'))
  },
}

export async function rodar(ate) {
  // espera a cena 3D carregar (ou falhar)
  for (let i = 0; i < 100 && !window.__previa.cena && document.body.dataset.sem3d === undefined; i++) await pausa(50)
  for (const [nome, etapa] of Object.entries(etapas)) {
    try {
      await etapa()
    } catch (erro) {
      ok(`etapa ${nome} sem erro`, false, erro && erro.stack)
    }
    if (nome === ate) break
  }
  const falhas = resultados.filter(r => !r.ok)
  const saida = document.createElement('pre')
  saida.id = 'autoteste'
  saida.hidden = true
  saida.textContent = JSON.stringify({ largura: innerWidth, altura: innerHeight, total: resultados.length, falhas, resultados })
  document.body.append(saida)
  if (window.__previa.cena && window.__previa.cena.avancar) window.__previa.cena.avancar(0.5)
  document.documentElement.dataset.autoteste = falhas.length ? 'falhou' : 'ok'
}
