// Roteiro que percorre a demonstração dentro do próprio navegador (index.html?autoteste=1&mov=0).
// O resultado fica em <pre id="autoteste"> e em <html data-autoteste="ok|falhou">.
const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const espera = ms => new Promise(r => setTimeout(r, ms))
// espera por tempo, não por quadro: sem interface o navegador pode não desenhar quadros
const quadros = (n = 2) => espera(n * 40)
const visivel = el => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden'

export async function rodar() {
  const falhas = []
  let total = 0
  const confere = (nome, condicao, detalhe = '') => { total++; if (!condicao) falhas.push(detalhe ? `${nome} (${detalhe})` : nome) }
  const L = innerWidth, A = innerHeight
  const celular = L < 960

  try {
    await Promise.race([document.fonts.ready, espera(3000)])
    await espera(150)

    /* primeira tela */
    confere('fonte de títulos carregada', document.fonts.check('700 16px Manrope'))
    confere('sem rolagem horizontal', document.documentElement.scrollWidth <= L, document.documentElement.scrollWidth + ' > ' + L)
    const h1 = $('h1').getBoundingClientRect()
    confere('um único h1', $$('h1').length === 1)
    confere('título dentro da primeira tela', h1.top >= 0 && h1.left >= 0 && h1.right <= L && (A < 500 || h1.bottom <= A), JSON.stringify([h1.top, h1.bottom]))
    const contato = celular ? $('.doca__falar') : $('.hero__contato')
    const c = contato.getBoundingClientRect()
    confere('contato visível na primeira tela', visivel(contato) && c.top >= 0 && c.bottom <= A && c.left >= 0 && c.right <= L, JSON.stringify([c.top, c.bottom, c.right]))
    confere('contato diz "Falar com Jackson"', /Falar com Jackson/.test(contato.textContent))
    if (celular && A >= 560) {
      const conhecer = $('.hero__acoes a').getBoundingClientRect()
      confere('"Conhecer o trabalho" não fica sob a barra de contato', conhecer.bottom <= $('#doca').getBoundingClientRect().top, conhecer.bottom + ' > ' + $('#doca').getBoundingClientRect().top)
      const selo = $('.palco > .selo').getBoundingClientRect(), controle = $('.controle').getBoundingClientRect()
      confere('selo e controle não se sobrepõem', selo.right <= controle.left || selo.bottom <= controle.top)
    }
    const aparelho = $('.cena__aparelho').getBoundingClientRect(), palco = $('#palco').getBoundingClientRect()
    confere('aparelho inteiro dentro do quadro', aparelho.left >= palco.left && aparelho.right <= palco.right && aparelho.top >= palco.top && aparelho.bottom <= palco.bottom, JSON.stringify([aparelho.left, aparelho.right, aparelho.top]))
    confere('aviso de demonstração presente', /Demonstração independente/.test($('.faixa').textContent) && /Não é o site oficial/.test($('.rodape').textContent))

    /* ligar o ar */
    const controle = $('.controle')
    confere('ar começa desligado', $('#palco').dataset.ar === 'desligado' && controle.getAttribute('aria-pressed') === 'false')
    controle.click()
    await quadros()
    confere('ligar: estado, rótulo e visor', $('#palco').dataset.ar === 'ligado' && controle.getAttribute('aria-pressed') === 'true' && /Desligar/.test(controle.textContent) && $('[data-graus-lcd]').textContent === '23°')
    confere('ligar: linhas de ar desenhadas', $$('.cena__ar path').every(p => p.getAttribute('d').startsWith('M')))
    controle.click()
    confere('desligar volta ao início', $('#palco').dataset.ar === 'desligado' && /Ligar o ar/.test(controle.textContent) && $('[data-graus-lcd]').textContent === '--°')

    /* de perto */
    const pontos = $$('.ponto'), cartoes = $$('.detalhe')
    confere('quatro pontos e quatro detalhes', pontos.length === 4 && cartoes.length === 4)
    $('#de-perto').scrollIntoView()
    await quadros(3)
    const quadro = $('.planta__quadro').getBoundingClientRect()
    confere('pontos dentro da imagem', pontos.every(p => { const r = p.getBoundingClientRect(); return r.left >= quadro.left - 1 && r.right <= quadro.right + 1 && r.top >= quadro.top - 1 && r.bottom <= quadro.bottom + 1 }))
    confere('pontos não se sobrepõem', pontos.every((a, i) => pontos.every((b, j) => { if (i >= j) return true; const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return Math.hypot(ra.left - rb.left, ra.top - rb.top) >= 40 })))
    for (const i of [2, 3, 1, 0]) {
      pontos[i].click()
      await quadros(4)
      const ativo = cartoes[i].classList.contains('ativo') && pontos[i].getAttribute('aria-current') === 'true'
      const r = cartoes[i].getBoundingClientRect(), t = $('#detalhes').getBoundingClientRect()
      confere(`ponto ${i + 1}: mostra o detalhe certo`, ativo && Math.abs(r.left - t.left) < 3 && $('[data-detalhe-atual]').textContent === '0' + (i + 1), JSON.stringify([ativo, r.left, t.left]))
      confere(`ponto ${i + 1}: fio desenhado`, /^M[\d.-]+ [\d.-]+C/.test($('.fio path').getAttribute('d')))
    }
    const [anterior, proximo] = $$('[data-detalhe-passo]')
    confere('setas: anterior desativada no primeiro', anterior.disabled && !proximo.disabled)
    proximo.click()
    await quadros(4)
    confere('seta avança para o detalhe 2', cartoes[1].classList.contains('ativo') && !anterior.disabled)
    $('#detalhes').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
    await quadros(4)
    confere('teclado avança para o detalhe 3', cartoes[2].classList.contains('ativo'))
    confere('cada detalhe tem foto, título e legenda', cartoes.every(c => $('img', c) && $('h3', c).textContent && $('.detalhe__texto p:last-child', c).textContent.length > 30))

    /* serviços */
    const [abaInst, abaManut] = $$('.modo__tecla')
    confere('serviços: instalação aberta de início', !$('#painel-instalacao').hidden && $('#painel-manutencao').hidden)
    abaManut.click()
    confere('serviços: troca para manutenção', $('#servicos').dataset.modo === 'manutencao' && $('#painel-instalacao').hidden && !$('#painel-manutencao').hidden && abaManut.getAttribute('aria-selected') === 'true' && abaInst.tabIndex === -1)
    abaManut.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }))
    confere('serviços: setas do teclado alternam', $('#servicos').dataset.modo === 'instalacao' && document.activeElement === abaInst)
    confere('serviços: só os dois confirmados', $$('.servico').length === 2)

    /* ambientes e imagem ampliada */
    const ambientes = $$('.ambiente')
    confere('três ambientes com selo de imagem ilustrativa', ambientes.length === 3 && ambientes.every(a => /ilustrativa/i.test($('.selo', a).textContent)))
    $('#ambientes').scrollIntoView()
    $('#galeria').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
    await quadros(4)
    confere('galeria avança', Math.abs(ambientes[1].getBoundingClientRect().left - ambientes[0].getBoundingClientRect().left) > 100 && $('#galeria').scrollLeft > 50, String($('#galeria').scrollLeft))
    const ampliar = $('[data-ampliar]', ambientes[1])
    ampliar.focus()
    ampliar.click()
    await quadros()
    const visor = $('#visor')
    confere('ampliar abre a imagem', visor.open && $('#visor-titulo').textContent === 'Sala de estar' && /ambiente-sala/.test($('#visor-imagem').src))
    $('#visor-zoom').click()
    confere('aproximar a imagem', visor.classList.contains('zoom') && $('#visor-zoom').getAttribute('aria-pressed') === 'true')
    $('#visor-fechar').click()
    await quadros()
    confere('fechar devolve o foco', !visor.open && document.activeElement === ampliar)

    /* contato */
    const folha = $('#folha'), previa = () => $('#previa-mensagem').textContent
    const acao = $('.detalhe.ativo .detalhe__acao')
    acao.focus()
    acao.click()
    await quadros()
    confere('detalhe abre a mensagem com a referência', folha.open && /Vi de perto o detalhe: Unidade externa/.test(previa()) && !$('#referencia').hidden, previa())
    confere('folha cabe na tela', folha.getBoundingClientRect().bottom <= A + 1 && folha.getBoundingClientRect().top >= 0 && folha.getBoundingClientRect().right <= L + 1)
    confere('aviso de demonstração na folha', !$('#folha-aviso').hidden && /nada é enviado/.test($('#folha-aviso').textContent))
    const marcar = (nome, valor) => { const o = $(`input[name=${nome}][value=${valor}]`); o.checked = true; o.dispatchEvent(new Event('input', { bubbles: true })) }
    marcar('servico', 'manutencao')
    marcar('cidade', 'viamao')
    const obs = $('textarea[name=observacao]')
    obs.value = '  Dois aparelhos,\n segundo andar <b>  '
    obs.dispatchEvent(new Event('input', { bubbles: true }))
    confere('mensagem reúne serviço, cidade e observação', /orçamento de manutenção\./.test(previa()) && /Cidade: Viamão/.test(previa()) && /Observação: Dois aparelhos, segundo andar <b>$/.test(previa()), previa())
    confere('texto digitado não vira HTML', !$('#previa-mensagem b'))
    $('[data-referencia-remover]').click()
    confere('referência pode ser removida', $('#referencia').hidden && !/Vi de perto/.test(previa()))
    const antes = location.href
    $('#folha-abrir').click()
    confere('abrir no WhatsApp só simula', /Nada foi enviado/.test($('#folha-estado').textContent) && location.href === antes && folha.open)
    $('.seta--fecha').click()
    await quadros()
    confere('fechar a folha devolve o foco', !folha.open && document.activeElement === acao)
    $('[data-contato=servico][data-servico=instalacao]').click()
    await quadros()
    confere('botão do serviço já marca o serviço', folha.open && $('input[name=servico][value=instalacao]').checked && /orçamento de instalação/.test(previa()))
    folha.close()
    contato.click()
    await quadros()
    confere('contato direto abre a mensagem simples', folha.open && $('#referencia').hidden && /^Olá, Jackson! Vi o site da Cia Só Split/.test(previa()))
    const alvosFolha = $$('#folha button, #folha .opcao span').filter(visivel)
    confere('folha: alvos de toque de 44 px', alvosFolha.every(a => a.getBoundingClientRect().height >= 44 && a.getBoundingClientRect().width >= 44), alvosFolha.filter(a => a.getBoundingClientRect().height < 44 || a.getBoundingClientRect().width < 44).map(a => a.textContent.trim() || a.getAttribute('aria-label')).join('|'))
    folha.close()

    /* página inteira */
    const alvos = $$('main button, main a, .topo a, .topo button, .doca button').filter(a => visivel(a) && a.getAttribute('aria-hidden') !== 'true')
    const pequenos = alvos.filter(a => { const r = a.getBoundingClientRect(); return r.height < 44 || r.width < 44 })
    confere('alvos de toque de 44 px', pequenos.length === 0, pequenos.map(a => (a.textContent.trim() || a.getAttribute('aria-label') || a.className).slice(0, 30)).join('|'))
    const largos = $$('main > section, .topo, .rodape, .faixa').filter(s => s.getBoundingClientRect().right > L + 1 || s.getBoundingClientRect().left < -1)
    confere('seções dentro da largura', largos.length === 0, largos.map(s => s.className).join('|'))
    confere('sem rolagem horizontal depois de tudo', document.documentElement.scrollWidth <= L)
    // confere os arquivos que o navegador escolheu (AVIF ou WebP), sem depender de a imagem já ter sido desenhada
    const enderecos = [...new Set($$('img').map(i => i.currentSrc || i.getAttribute('src')).filter(Boolean).concat($$('img[data-grande]').map(i => i.dataset.grande)))]
    const respostas = await Promise.all(enderecos.map(e => fetch(e).then(r => r.ok && /^image\//.test(r.headers.get('content-type')), () => false)))
    confere('todas as imagens carregam', enderecos.length >= 11 && respostas.every(Boolean), enderecos.filter((e, n) => !respostas[n]).join('|'))
    confere('imagens com texto alternativo', $$('img').filter(i => i.id !== 'visor-imagem').every(i => i.alt.length > 20))
    const recursos = performance.getEntriesByType('resource').filter(r => !r.name.startsWith(location.origin))
    confere('nenhum recurso de fora', recursos.length === 0, recursos.map(r => r.name).join('|'))
    confere('nenhum link de WhatsApp real na demonstração', !$$('a').some(a => /wa\.me|whatsapp\.com/.test(a.href)))
    confere('prévia sem indexação', /noindex/.test($('meta[name=robots]').content))
    if (celular) {
      window.scrollTo(0, document.documentElement.scrollHeight)
      await quadros(3)
      const rodape = $('.rodape p:last-child').getBoundingClientRect()
      confere('rodapé legível acima da barra de contato', rodape.bottom <= $('#doca').getBoundingClientRect().top + 1, rodape.bottom + ' > ' + $('#doca').getBoundingClientRect().top)
    }
  } catch (erro) {
    falhas.push('erro no roteiro: ' + (erro && erro.stack || erro))
  }

  const saida = document.createElement('pre')
  saida.id = 'autoteste'
  saida.hidden = true
  saida.textContent = JSON.stringify({ largura: L, altura: A, total, falhas })
  document.body.append(saida)
  document.documentElement.dataset.autoteste = falhas.length ? 'falhou' : 'ok'
  window.scrollTo(0, 0)
}
