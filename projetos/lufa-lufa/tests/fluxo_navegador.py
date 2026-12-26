"""Percorre a experiência no Chrome (emulação) e confere o que o briefing pede.

Uso, a partir da pasta do projeto:
    python tests/fluxo_navegador.py [pasta-das-capturas] [grupos]

Grupos (opcional, separados por vírgula): fluxo, lacos, luz, noite, mesa, robustez, entrada, csp, teclado.

Requer Python com Playwright e o Chrome instalado. Sobe o servidor de tests/servidor.js
numa porta local e não acessa nada fora dele. As capturas ficam fora do repositório.
"""
import json
import subprocess
import sys
import time
from datetime import date, timedelta
from pathlib import Path

from playwright.sync_api import sync_playwright

PROJETO = Path(__file__).resolve().parents[1]
PORTA = 8796
BASE = f"http://127.0.0.1:{PORTA}/"
CAPTURAS = Path(sys.argv[1]) if len(sys.argv) > 1 else None
TELAS = [(int(a), int(b)) for a, b in (t.split("x") for t in sys.argv[3].split(","))] if len(sys.argv) > 3 else [(320, 568), (390, 844), (768, 1024), (900, 700), (1440, 900)]
HOJE = date(2026, 12, 25)  # o relógio da página é simulado: os testes não dependem da hora real
DIA = "2026-12-25T10:00:00"
NOITE = "2026-12-25T21:00:00"
falhas = []
feitos = []
trafego = {}


def confere(cond, nome):
    (feitos if cond else falhas).append(nome)
    print(("  ok   " if cond else "  FALHA ") + nome)


def foto(page, nome):
    if CAPTURAS:
        CAPTURAS.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(CAPTURAS / f"{nome}.png"))


def nova(browser, w, h, erros, hora=DIA, semente=None, **extra):
    # A CSP da página proíbe eval, que o Playwright usa em wait_for_function. A automação a contorna;
    # o cenário "CSP ativa" abaixo roda com ela valendo e confere que nada é bloqueado.
    extra.setdefault("bypass_csp", True)
    ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=2 if w == 390 else 1,
                              has_touch=w < 800, is_mobile=w < 800, service_workers="block", **extra)
    ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(BASE) or r.request.url.startswith(("data:", "blob:")) else r.abort())
    page = ctx.new_page()
    if hora:
        page.clock.install(time=hora)
    if semente is not None:
        page.add_init_script("if (!sessionStorage.getItem('__semeado')) { sessionStorage.setItem('__semeado', '1'); localStorage.setItem('lufa-lufa:v1', %s); }" % json.dumps(json.dumps(semente)))
    page.on("console", lambda m: erros.append(f"console {m.type}: {m.text}") if m.type in ("error", "warning") else None)
    page.on("pageerror", lambda e: erros.append(f"pageerror: {e}"))
    page.on("requestfailed", lambda r: erros.append(f"falhou: {r.url}") if "ERR_ABORTED" not in (r.failure or "") else None)
    return ctx, page


def na_sala(page, limite=9000):
    page.wait_for_function("!document.querySelector('#sala').hidden", timeout=limite)


def estado(page):
    return page.evaluate("JSON.parse(localStorage.getItem('lufa-lufa:v1'))")


def dentro(page, seletor, margem=0):
    return page.evaluate("""([s, m]) => { const r = document.querySelector(s).getBoundingClientRect();
        return r.left >= -m && r.top >= -m && r.right <= innerWidth + m && r.bottom <= innerHeight + m && r.width > 0; }""", [seletor, margem])


def alinhado(page):
    """Cada ponto e cada segredo fica na fração certa do retângulo da própria mídia."""
    return page.evaluate("""() => { const D = LufaLufaDados.CENAS.sala.pontos; const v = document.querySelector('[data-palco=sala] .fundo--dia img').getBoundingClientRect();
      const vid = document.querySelector('#video-sala').getBoundingClientRect();
      let pior = Math.max(Math.abs(v.left - vid.left), Math.abs(v.top - vid.top), Math.abs(v.width - vid.width), Math.abs(v.height - vid.height));
      for (const [n, p] of Object.entries(D)) { const r = document.querySelector('.ponto--' + n + ', .segredo--' + n).getBoundingClientRect();
        pior = Math.max(pior, Math.abs(r.left + r.width / 2 - (v.left + v.width * p.x)), Math.abs(r.top + r.height / 2 - (v.top + v.height * p.y))); }
      return { pior, razao: v.width / v.height, n: Object.keys(D).length }; }""")


def camera_solta(page):
    return page.evaluate("""() => [...document.querySelectorAll('.palco')].every(p => { const t = getComputedStyle(p).transform; return !p.classList.contains('camera') && (t === 'none' || t === 'matrix(1, 0, 0, 1, 0, 0)'); })""")


def sem_aviso(page):
    """O aviso some sozinho; o teste não espera por ele."""
    page.evaluate("document.querySelector('#aviso').classList.remove('visivel')")
    page.wait_for_timeout(380)


def no_ambiente(page, nome, limite=5000):
    page.wait_for_function("n => window.__lufa.ambiente() === n && !document.querySelector('#cozinha').classList.contains('chegando') && !document.querySelector('#cozinha').classList.contains('saindo')", arg=nome, timeout=limite)
    page.wait_for_timeout(650)


def virada_pronta(page, limite=17000):
    page.wait_for_function("document.querySelectorAll('.legenda__texto p').length === 2 && !window.__lufa.cenaMesa()", timeout=limite)
    page.wait_for_timeout(700)


def descobertas(page):
    return page.evaluate("window.__lufa.estado().descobertas")


SENTADO = {"v": 1, "entrou": True, "sentou": True, "visitas": 1, "primeiraVisita": "2026-12-25"}
GUARDADO = {**SENTADO, "recadoLido": True, "lugarGuardado": True, "lugarGuardadoEm": "2026-12-25"}


def ate_o_recado(page):
    """Da sala (já sentado) até o recado principal aberto no mural."""
    page.locator(".ponto--mural").click()
    page.wait_for_selector("#folha-mural[open]")
    page.locator("[data-recado=primeiro-dia]").click()
    page.wait_for_timeout(250)


def fluxo_completo(browser, w, h):
    print(f"\n== {w} x {h} ==")
    erros = []
    ctx, page = nova(browser, w, h, erros)
    fase = {"nome": "1 entrada"}
    pedidos = []

    def anota(r):
        try:
            tam = int(r.headers.get("content-length") or 0)
        except ValueError:
            tam = 0
        pedidos.append((fase["nome"], r.url.split("/")[-1], tam))
    page.on("response", anota)
    page.goto(BASE)
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(900)
    por_nome = {}
    for _, n, t in pedidos:
        por_nome[n] = por_nome.get(n, 0) + t
    # o vídeo chega em pedaços (206); cada arquivo conta no máximo o próprio tamanho
    disco = {a.name: a.stat().st_size for a in PROJETO.rglob("*") if a.is_file() and "tests" not in a.parts}
    peso = sum(min(t, disco.get(n, t)) for n, t in por_nome.items())
    iniciais = list(por_nome)
    print(f"  peso até a entrada ficar pronta: {peso // 1024} KB, vídeos: {[n for n in iniciais if n.endswith('.mp4')]}")
    confere(peso < 1_800_000, "peso inicial abaixo de 1,8 MB sem compressão (já com o vídeo da entrada e o pôster da sala adiantados)")
    pesados = [n for n in iniciais if "noite" in n or "cozinha" in n or "mesa-guardar" in n or n.endswith(".mp4") and "entrada" not in n or n.endswith("-1350w.webp")]
    confere(not pesados, f"a entrada não baixa vídeo da sala, noite, cozinha nem a cena da mesa ({pesados or 'só o pôster da sala do período, para a chegada'})")
    confere(page.evaluate("document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight"), "sem rolagem na página")
    confere(page.evaluate("document.querySelector('#video-entrada').paused && !document.querySelector('#video-sala').getAttribute('src')"), "nenhum vídeo toca sozinho na entrada")
    confere(dentro(page, "#botao-texugo") and dentro(page, "#entrar-direto") and dentro(page, ".entrada__titulo h1") and dentro(page, ".aro"), "título, barril, texugo e atalho dentro da tela")
    t = page.evaluate("(() => { const r = document.querySelector('#botao-texugo').getBoundingClientRect(); return [r.width, r.height]; })()")
    confere(t[0] >= 48 and t[1] >= 48, f"texugo com área de toque {t[0]:.0f} x {t[1]:.0f}")
    foto(page, f"{w}-01-entrada")

    page.keyboard.press("Tab")
    confere(page.evaluate("document.activeElement.id") == "botao-texugo", "primeiro Tab foca o texugo")

    # toque duplo: uma única reprodução, e sem atraso para começar
    page.evaluate("""() => { window.__n = 0; const v = document.querySelector('#video-entrada'); const p = v.play.bind(v); v.play = () => { window.__n++; return p(); };
      window.__t0 = null; window.__t1 = null; v.addEventListener('timeupdate', () => { if (window.__t1 === null && v.currentTime > 0) window.__t1 = performance.now(); });
      window.__luz = null; const c = document.querySelector('#clarao');
      new MutationObserver(() => { if (c.classList.contains('aceso') && window.__luz === null) window.__luz = { t: v.currentTime, d: v.duration, salaOculta: document.querySelector('#sala').hidden }; }).observe(c, { attributes: true }); }""")
    page.evaluate("window.__t0 = performance.now(); const b = document.querySelector('#botao-texugo'); b.click(); b.click(); b.click();")
    page.wait_for_timeout(700)
    confere(page.evaluate("window.__n") == 1, "três toques seguidos iniciam o clipe uma vez só")
    atraso = page.evaluate("window.__t1 === null ? null : window.__t1 - window.__t0")
    confere(atraso is not None and atraso < 650, f"passagem do barril começa sem atraso ({'sem quadro' if atraso is None else f'{atraso:.0f} ms'} do toque ao primeiro quadro)")
    confere(page.evaluate("getComputedStyle(document.querySelector('.entrada__rodape')).pointerEvents === 'none' && !document.querySelector('#pular').hidden"), "controles da entrada ocultos e Pular disponível")
    foto(page, f"{w}-02-passagem")
    fase["nome"] = "2 sala de dia"
    na_sala(page)
    luz = page.evaluate("window.__luz")
    confere(luz and luz["salaOculta"] and 0.25 <= luz["d"] - luz["t"] <= 0.6, f"luz quente acende nos últimos 0,4 s do clipe (faltavam {luz['d'] - luz['t']:.2f} s)")
    page.wait_for_timeout(1700)
    confere(page.evaluate("getComputedStyle(document.querySelector('#clarao')).opacity") == "0", "luz baixa e revela a sala")
    confere(estado(page)["entrou"] is True, "entrada registrada no aparelho")
    page.wait_for_function("document.querySelector('#video-sala').classList.contains('pronto')", timeout=8000)
    confere(page.evaluate("window.__lufa.periodo() === 'dia' && !document.documentElement.classList.contains('noite') && document.querySelector('#video-sala').getAttribute('src').includes('sala-comunal-') && !document.querySelector('#video-sala').getAttribute('src').includes('noite')"), "às 10:00 a sala é a de dia")
    a = alinhado(page)
    confere(a["pior"] < 1.0 and abs(a["razao"] - 9 / 16) < 0.002, f"{a['n']} pontos e segredos no mesmo quadro 9:16 da mídia (desvio máximo {a['pior']:.2f} px)")
    for s in (".ponto--mesa", ".ponto--mural", ".ponto--cozinha", "#janela", ".segredo--caneca", ".segredo--lareira", ".doca", "#botao-som"):
        confere(dentro(page, s, 1), f"{s} dentro da tela")
    confere(page.evaluate("[...document.querySelectorAll('#sala .ponto, #sala .segredo, .doca__item, .topo .botao-redondo')].every(b => { const r = b.getBoundingClientRect(); return r.width >= 48 && r.height >= 48; })"), "pontos, segredos, doca e botões com 48 px ou mais")
    confere(page.evaluate("[...document.querySelectorAll('#sala .ponto__rotulo')].every(r => { const b = r.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth; })"), "rótulos dos pontos sem corte")
    separados = page.evaluate("""() => { const c = s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
      const topo = s => { const [x, y] = c(s); const e = document.elementFromPoint(x, y); return e && e.closest('button') === document.querySelector(s); };
      const r = document.querySelector('.ponto--mesa .ponto__rotulo').getBoundingClientRect(); const [cx, cy] = c('.segredo--caneca');
      return { caneca: topo('.segredo--caneca'), mesa: topo('.ponto--mesa'), texugo: topo('.segredo--texugo'), lareira: topo('.segredo--lareira'), rotuloLivre: !(cx > r.left && cx < r.right && cy > r.top && cy < r.bottom) }; }""")
    confere(all(separados.values()), f"caneca, bilhete, texugo e lareira são alvos separados ({separados})")
    page.wait_for_timeout(2600)
    foto(page, f"{w}-03-sala-dia")

    # bilhete: a câmera chega perto, Esc devolve o foco e a câmera volta
    page.locator(".ponto--mesa").click()
    page.wait_for_selector("#folha-mesa[open]")
    confere(page.evaluate("document.querySelector('[data-palco=sala]').classList.contains('camera') && getComputedStyle(document.querySelector('[data-palco=sala]')).transform !== 'none'"), "tocar na mesa aproxima a câmera antes do painel")
    confere("Guardei teu lugar." in page.inner_text("#corpo-mesa") and page.locator("#corpo-mesa .botao--principal").inner_text() == "Sentar à mesa", "bilhete abre com “Guardei teu lugar.” e “Sentar à mesa”")
    confere(page.evaluate("location.hash") == "#mesa", "link direto #mesa")
    page.wait_for_timeout(500)
    foto(page, f"{w}-04-bilhete")
    caixa = page.evaluate("(() => { const r = document.querySelector('#folha-mesa .folha__caixa').getBoundingClientRect(); return { l: r.left, r: innerWidth - r.right, b: innerHeight - r.bottom, t: r.top }; })()")
    if w >= 960:
        confere(abs(caixa["l"] - caixa["r"]) < 2 and caixa["b"] > 20 and caixa["t"] > 20, "painel centralizado no desktop")
    else:
        confere(abs(caixa["b"]) < 1 and caixa["l"] == 0, "painel inferior no celular")
    page.keyboard.press("Escape")
    page.wait_for_timeout(600)
    confere(page.evaluate("!document.querySelector('#folha-mesa').open && document.activeElement.classList.contains('ponto--mesa') && location.hash === ''"), "Esc fecha, limpa o link e devolve o foco ao bilhete")
    confere(camera_solta(page), "ao fechar, a câmera volta ao quadro inteiro")
    page.locator(".doca__item[data-abrir=mesa]").click()
    page.wait_for_selector("#folha-mesa[open]")
    page.go_back()
    page.wait_for_timeout(600)
    confere(page.evaluate("!document.querySelector('#folha-mesa').open") and camera_solta(page), "voltar do navegador fecha a folha e solta a câmera")
    page.locator(".ponto--mesa").click()
    page.locator("#corpo-mesa .botao--principal").click()
    page.wait_for_function("!document.querySelector('#folha-mesa').open")
    page.wait_for_timeout(700)
    confere(page.evaluate("!document.querySelector('.ponto__novo').hidden && !document.querySelector('.doca__novo').hidden") and estado(page)["sentou"], "depois de sentar, o mural sinaliza recado novo")
    confere(dentro(page, ".ponto__novo"), "selo de recado novo sem corte")
    sem_aviso(page)
    foto(page, f"{w}-05-mesa-antes")

    # mural e recado principal
    page.locator(".ponto--mural").click()
    page.wait_for_selector("#folha-mural[open]")
    confere(page.evaluate("document.querySelector('[data-palco=sala]').classList.contains('camera')"), "tocar no mural aproxima a câmera do quadro de recados")
    page.wait_for_timeout(450)
    foto(page, f"{w}-06-mural")
    confere(page.evaluate("!document.querySelector('#video-mesa').getAttribute('src')"), "a cena da mesa ainda não foi pedida")
    fase["nome"] = "3 cena da mesa"
    page.locator("[data-recado=primeiro-dia]").click()
    txt = page.inner_text("#corpo-mural")
    confere("É meu primeiro dia. Ainda não conheço ninguém por aqui. Alguém pode almoçar comigo?" in txt and "Guardar um lugar" in txt and "Voltar ao mural" in txt, "recado principal com as duas ações")
    confere(page.evaluate("document.querySelector('.ponto__novo').hidden"), "selo some depois de ler")
    confere(page.evaluate("(document.querySelector('#video-mesa').getAttribute('src') || '').includes('mesa-guardar-lugar')"), "com o pedido aberto, a cena da mesa já vem sendo carregada")
    page.wait_for_timeout(400)
    foto(page, f"{w}-07-recado")
    page.get_by_role("button", name="Voltar ao mural").last.click()
    confere(page.evaluate("document.activeElement.dataset.recado") == "primeiro-dia", "voltar ao mural devolve o foco ao recado")
    page.locator("[data-recado=primeiro-dia]").click()

    # guardar um lugar: registra uma vez e toca o clipe aprovado uma única vez
    page.evaluate("""() => { window.__m = 0; const v = document.querySelector('#video-mesa'); const p = v.play.bind(v); v.play = () => { window.__m++; return p(); };
      window.__grava = 0; const s = Storage.prototype.setItem; Storage.prototype.setItem = function (k, val) { if (k === 'lufa-lufa:v1' && JSON.parse(val).lugarGuardado) window.__grava++; return s.call(this, k, val); };
      const b = [...document.querySelectorAll('#corpo-mural button')].find(x => x.textContent.includes('Guardar um lugar')); b.click(); b.click(); b.click(); }""")
    page.wait_for_function("!document.querySelector('#folha-mural').open")
    page.wait_for_timeout(1500)
    durante = page.evaluate("""() => { const o = s => getComputedStyle(document.querySelector(s)); const v = document.querySelector('#video-mesa');
      return { cena: document.body.classList.contains('cena-mesa'), tocando: !v.paused && v.currentTime > 0, salaPausada: document.querySelector('#video-sala').paused,
        doca: o('.doca').visibility === 'hidden', topo: o('.topo').visibility === 'hidden', rotulos: o('.ponto--mural').visibility === 'hidden', aviso: !document.querySelector('#aviso').classList.contains('visivel'),
        pular: !document.querySelector('#pular-mesa').hidden, mural: !document.querySelector('#folha-mural').open, salvo: JSON.parse(localStorage.getItem('lufa-lufa:v1')).lugarGuardado === true }; }""")
    confere(all(durante.values()), f"durante a cena: clipe tocando, ambiente suspenso, rótulos, aviso e barra ocultos, Pular à mão ({[k for k, v in durante.items() if not v] or 'tudo certo'})")
    foto(page, f"{w}-08-cena-mesa-inicio")
    page.wait_for_timeout(2600)
    foto(page, f"{w}-09-cena-mesa-caneca")
    virada_pronta(page)
    leg = page.inner_text("#legenda")
    confere("Quando tu chegou, alguém guardou teu lugar. Agora foi a tua vez." in leg and "Na Lufa-Lufa, sempre cabe mais um." in leg, "as duas frases da virada aparecem, em duas etapas")
    confere(page.evaluate("window.__m") == 1, "o clipe da mesa tocou uma única vez, mesmo com três toques")
    confere(page.evaluate("document.body.classList.contains('lugar-guardado') && !document.body.classList.contains('cena-mesa') && getComputedStyle(document.querySelector('#segundo-lugar')).opacity === '1'"), "a cena devolve a sala com o segundo lugar posto")
    confere(page.evaluate("document.querySelector('#segundo-lugar').naturalWidth") == 346, "camada do segundo lugar carregada")
    pos = page.evaluate("""() => { const s = LufaLufaDados.CENAS.sala.segundoLugar; const v = document.querySelector('[data-palco=sala] .fundo--dia img').getBoundingClientRect(); const r = document.querySelector('#segundo-lugar').getBoundingClientRect();
      return Math.max(Math.abs(r.left - (v.left + v.width * s.x)), Math.abs(r.top - (v.top + v.height * s.y)), Math.abs(r.width - v.width * s.largura)); }""")
    confere(pos < 1.2, f"segundo lugar na posição e escala medidas no último quadro do clipe (desvio {pos:.2f} px)")
    confere(camera_solta(page) and page.evaluate("!document.querySelector('#video-sala').paused"), "a câmera recua e o ambiente volta a tocar")
    livre = page.evaluate("""() => { const l = document.querySelector('#legenda').getBoundingClientRect(); const fora = s => { const r = document.querySelector(s).getBoundingClientRect(); return l.right < r.left || l.left > r.right || l.bottom < r.top || l.top > r.bottom; };
      return fora('#segundo-lugar') && fora('.segredo--caneca') && fora('.ponto--mesa .ponto__brasa'); }""")
    confere(livre, "as frases não cobrem a mesa")
    confere(dentro(page, "#legenda") and page.evaluate("document.activeElement.id") == "legenda-fechar", "legenda inteira na tela, com o foco em “Continuar na sala”")
    foto(page, f"{w}-10-virada")
    page.locator("#legenda-fechar").click()
    page.wait_for_timeout(400)
    confere(page.evaluate("document.activeElement.classList.contains('ponto--mesa') && document.querySelector('.ponto--mesa').getAttribute('aria-label') === 'Mesa: dois lugares postos'"), "Continuar na sala devolve o foco à mesa, agora com dois lugares")
    foto(page, f"{w}-11-mesa-depois")
    fase["nome"] = "4 sala (depois)"

    # explorar, iluminação, favoritos e pedidos de ajuda
    page.locator(".doca__item[data-abrir=explorar]").click()
    page.wait_for_selector("#folha-explorar[open]")
    confere(page.locator("#folha-explorar .roteiro button").count() == 6, "Explorar lista Mesa, Mural, Cozinha, Pedidos de ajuda, Diário e Sobre")
    confere(page.evaluate("document.querySelector('input[name=luz]:checked').value === 'auto' && document.querySelector('#luz-nota').textContent.includes('Automático segue o horário do teu aparelho') && document.querySelector('#luz-agora').textContent.includes('dia')"), "Iluminação da sala começa em Automático e diz que agora é dia")
    page.wait_for_timeout(400)
    confere(page.evaluate("[...document.querySelectorAll('.luz__opcoes label')].every(l => { const r = l.getBoundingClientRect(); return r.height >= 48 && r.width >= 48; })"), "opções de iluminação com 48 px")
    foto(page, f"{w}-12-explorar-iluminacao")
    page.locator("#folha-explorar [data-abrir=pedidos]").click()
    page.wait_for_selector("#folha-mural[open]")
    confere(page.evaluate("location.hash === '#pedidos' && !document.querySelector('#folha-explorar').open && document.querySelector('.chip[aria-pressed=true]').textContent === 'Pedidos de ajuda'"), "Pedidos de ajuda abre o mural filtrado, com link próprio")
    page.locator("[data-recado=samambaias]").click()
    page.get_by_role("button", name="Favoritar").click()
    page.get_by_role("button", name="Conta comigo").click()
    page.get_by_role("button", name="Voltar ao mural").last.click()
    page.get_by_role("button", name="Favoritos").click()
    confere(page.locator("#corpo-mural .recado").count() == 1 and estado(page)["favoritos"] == ["samambaias"] and estado(page)["ajudas"] == ["samambaias"], "favorito e “conta comigo” salvos e filtráveis")
    page.locator("#folha-mural [data-fechar]").click()
    page.wait_for_function("!document.querySelector('#folha-mural').open")
    confere(page.evaluate("document.activeElement.dataset.abrir") == "explorar", "ao fechar depois de trocar de folha, o foco volta ao botão de origem")
    page.wait_for_timeout(500)

    # segredos da sala
    for i, nome in enumerate(("lareira", "caneca", "poltrona", "samambaia"), start=1):
        sem_aviso(page)
        page.locator(f".segredo--{nome}").click()
        page.wait_for_timeout(350)
        if nome == "caneca":
            confere(page.evaluate("document.querySelector('#vapor').classList.contains('subindo') && !document.querySelector('#folha-mesa').open"), "a caneca solta um fio de vapor e não abre o bilhete")
            foto(page, f"{w}-13-caneca-vapor")
        if nome == "lareira":
            confere(page.evaluate("document.body.classList.contains('lareira-viva')"), "a lareira responde com brilho")
        confere(descobertas(page)[-1] == nome and len(descobertas(page)) == i and f"Descoberta {i} de 8" in page.inner_text("#aviso"), f"{nome}: descoberta {i} de 8, com mensagem")
    page.wait_for_timeout(1000)
    page.locator(".segredo--lareira").click()
    page.wait_for_timeout(300)
    confere(len(descobertas(page)) == 4 and page.evaluate("document.body.classList.contains('lareira-viva')"), "repetir um segredo não conta de novo: fica a resposta visual")
    sem_aviso(page)
    page.locator(".segredo--texugo").click()
    page.wait_for_selector("#bilhete-texugo[open]")
    confere(page.evaluate("!document.querySelector('#folha-sobre').open") and "descoberta 5 de 8" in page.inner_text("#bilhete-texugo").lower(), "o texugo entrega um bilhete escondido, sem abrir o Sobre no mesmo toque")
    page.wait_for_timeout(350)
    foto(page, f"{w}-14-bilhete-do-texugo")
    page.locator("#bilhete-texugo [data-abrir=sobre]").click()
    page.wait_for_selector("#folha-sobre[open]")
    confere(page.evaluate("!document.querySelector('#bilhete-texugo').open && location.hash === '#sobre'"), "do bilhete, o caminho para o Sobre continua")
    page.keyboard.press("Escape")
    page.wait_for_timeout(500)

    # cozinha: um cômodo, não um painel
    fase["nome"] = "5 cozinha"
    page.locator(".ponto--cozinha").click()
    no_ambiente(page, "cozinha")
    page.wait_for_function("document.querySelector('#video-cozinha').classList.contains('pronto')", timeout=8000)
    confere(page.evaluate("location.hash === '#cozinha' && !document.querySelector('dialog[open]') && !document.querySelector('#cozinha').hidden && document.querySelector('#sala').hidden"), "o arco leva à cozinha em tela cheia, sem painel por cima")
    confere(page.evaluate("!document.querySelector('#video-cozinha').paused && document.querySelector('#video-sala').paused"), "o ambiente da cozinha toca e o da sala pausa")
    confere(dentro(page, "#voltar-sala") and dentro(page, "#abrir-livro") and dentro(page, ".ponto--livro .ponto__rotulo") and dentro(page, ".segredo--forno") and dentro(page, ".segredo--mel"), "Voltar à sala, livro, forno e ingrediente dentro da tela")
    confere(page.evaluate("""[...document.querySelectorAll('#cozinha button')].every(b => { const r = b.getBoundingClientRect(); return r.width >= 48 && r.height >= 48; })
      && (() => { const D = LufaLufaDados.CENAS.cozinha.pontos; const v = document.querySelector('[data-palco=cozinha] img').getBoundingClientRect();
        return ['livro', 'forno', 'mel'].every(n => { const r = document.querySelector('.ponto--' + n + ', .segredo--' + n).getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - (v.left + v.width * D[n].x)) < 1 && Math.abs(r.top + r.height / 2 - (v.top + v.height * D[n].y)) < 1; }); })()"""), "controles da cozinha com 48 px e presos aos objetos da cena")
    page.wait_for_timeout(1500)
    foto(page, f"{w}-15-cozinha")
    page.locator(".segredo--forno").click()
    page.wait_for_timeout(350)
    confere("forno" in descobertas(page) and page.evaluate("document.body.classList.contains('forno-vivo')"), "o forno responde e entra no diário")
    sem_aviso(page)
    page.locator("#abrir-livro").click()
    page.wait_for_selector("#folha-livro[open]")
    confere(page.evaluate("location.hash === '#livro' && window.__lufa.ambiente() === 'cozinha'") and page.locator(".humor").count() == 5 and page.inner_text("#livro-pagina") == "Página 1 de 6" and page.locator("#livro-anterior").is_disabled(), "o livro abre no índice com cinco humores, página 1 de 6")
    page.wait_for_timeout(450)
    foto(page, f"{w}-16-livro-indice")
    page.locator("#livro-proxima").click()
    page.wait_for_timeout(450)
    confere(page.inner_text("#livro-pagina") == "Página 2 de 6" and page.evaluate("document.activeElement.classList.contains('pagina__titulo') || !!document.activeElement.closest('#folha-livro')"), "Próxima folheia para a página 2, com o foco dentro do livro")
    page.keyboard.press("ArrowLeft")
    page.wait_for_timeout(450)
    confere(page.inner_text("#livro-pagina") == "Página 1 de 6", "seta do teclado volta a página")
    page.locator("[data-humor=saudade]").click()
    page.wait_for_timeout(450)
    r = page.inner_text("#folha-livro")
    confere("Torta de abóbora" in r and "Ingredientes" in r and "Preparo" in r, "humor leva à receita, em HTML, com ingredientes e preparo")
    page.get_by_role("button", name="Salvar").click()
    page.wait_for_timeout(300)
    foto(page, f"{w}-17-livro-receita")
    confere(page.evaluate("[...document.querySelectorAll('#folha-livro button')].filter(b => b.offsetParent).every(b => { const r = b.getBoundingClientRect(); return r.height >= 48 || r.width >= 48 && r.height >= 44; })"), "controles do livro com 48 px")
    voltas = 0
    sempre_cozinha = True
    while page.evaluate("document.querySelector('#folha-livro').open") and voltas < 4:
        page.go_back()
        page.wait_for_timeout(500)
        voltas += 1
        sempre_cozinha = sempre_cozinha and page.evaluate("window.__lufa.ambiente()") == "cozinha"
    confere(sempre_cozinha and voltas <= 2 and page.evaluate("location.hash") == "#cozinha", f"voltar do navegador fecha o livro antes de sair da cozinha ({voltas} passo(s))")
    confere(camera_solta(page), "fechado o livro, a câmera da cozinha volta ao quadro inteiro")
    page.go_back()
    no_ambiente(page, "sala")
    page.wait_for_timeout(700)
    confere(page.evaluate("location.hash === '' && !document.querySelector('#sala').hidden && document.querySelector('#cozinha').hidden && document.querySelector('#video-cozinha').paused && !document.querySelector('#video-sala').paused"), "mais um voltar chega à sala; a cozinha oculta fica pausada")
    confere(camera_solta(page) and page.evaluate("getComputedStyle(document.querySelector('.ponto--mesa')).opacity === '1'"), "de volta à sala, câmera solta e pontos visíveis")
    page.locator(".doca__item[data-abrir=cozinha]").click()
    no_ambiente(page, "cozinha")
    page.locator("#abrir-livro").click()
    page.locator("[data-humor=saudade]").click()
    page.get_by_role("button", name="Servir à mesa").click()
    no_ambiente(page, "sala")
    page.wait_for_timeout(900)
    e = estado(page)
    confere(e["receitasSalvas"] == ["torta-de-abobora"] and e["receitaServida"] == "torta-de-abobora", "receita salva e servida")
    cobre = page.evaluate("""() => { const s = document.querySelector('#servido svg:not([hidden])').getBoundingClientRect(); const fora = q => { const r = document.querySelector(q).getBoundingClientRect(); return s.right < r.left || s.left > r.right || s.bottom < r.top || s.top > r.bottom; };
      return { visivel: s.width > 20, livre: fora('.ponto--mesa .ponto__brasa') && fora('#segundo-lugar'), dois: getComputedStyle(document.querySelector('#segundo-lugar')).opacity === '1' }; }""")
    confere(all(cobre.values()), "servir volta à mesa com o prato e o segundo lugar, sem cobrir o bilhete")
    sem_aviso(page)
    foto(page, f"{w}-18-mesa-servida")

    # ingrediente dourado e receita secreta
    page.locator(".ponto--cozinha").click()
    no_ambiente(page, "cozinha")
    page.locator(".segredo--mel").click()
    page.wait_for_timeout(400)
    confere("mel" in descobertas(page) and page.inner_text("#aviso-acao") == "Abrir a página", "o ingrediente dourado libera uma página do livro")
    page.locator("#aviso-acao").click()
    page.wait_for_selector("#folha-livro[open]")
    page.wait_for_timeout(450)
    confere(page.inner_text("#livro-pagina") == "Página 7 de 7" and "Bolo de mel" in page.inner_text("#corpo-livro") and page.locator("#livro-proxima").is_disabled(), "a receita secreta é a página 7 de 7")
    foto(page, f"{w}-19-receita-secreta")
    page.get_by_role("button", name="Salvar").click()
    page.get_by_role("button", name="Servir à mesa").click()
    no_ambiente(page, "sala")
    e = estado(page)
    confere(e["receitaServida"] == "bolo-de-mel-da-casa" and "bolo-de-mel-da-casa" in e["receitasSalvas"] and page.evaluate("document.querySelector('#servido svg:not([hidden])').dataset.servido") == "bolo-de-mel-da-casa", "a receita secreta pode ser salva e servida")
    sem_aviso(page)

    # janela: alterna, salva como manual e oferece a volta ao automático
    fase["nome"] = "6 sala à noite"
    page.locator("#janela").click()
    page.wait_for_function("window.__lufa.periodo() === 'noite'")
    confere(estado(page)["prefs"]["luz"] == "noite" and "Anoiteceu" in page.inner_text("#aviso") and page.inner_text("#aviso-acao") == "Voltar ao automático" and len(descobertas(page)) == 8, "a janela anoitece a sala, salva como escolha manual e completa as 8 descobertas")
    page.wait_for_function("(document.querySelector('#video-sala').getAttribute('src') || '').includes('noite') && document.querySelector('#video-sala').classList.contains('pronto')", timeout=8000)
    confere(page.evaluate("getComputedStyle(document.querySelector('.fundo--noite')).opacity !== '0' && document.querySelector('.fundo--noite img').naturalWidth > 0 && document.querySelector('#janela').getAttribute('aria-label').includes('é noite')"), "pôster e clipe noturnos no lugar, janela anuncia o estado")
    page.wait_for_timeout(1800)
    foto(page, f"{w}-20-sala-noite-janela")
    sem_aviso(page)
    foto(page, f"{w}-21-sala-noite")
    page.locator(".doca__item[data-abrir=explorar]").click()
    page.wait_for_selector("#folha-explorar[open]")
    confere(page.evaluate("document.querySelector('input[name=luz]:checked').value === 'noite' && document.querySelector('#luz-agora').textContent.includes('por escolha tua')"), "o seletor mostra Noite como escolha manual")
    page.wait_for_timeout(350)
    foto(page, f"{w}-22-seletor-noite")
    page.locator("#folha-explorar [data-abrir=diario]").click()
    page.wait_for_selector("#folha-diario[open]")
    confere(page.locator("#corpo-diario .diario__item--achado").count() == 8 and "8 de 8" in page.inner_text("#corpo-diario") and page.evaluate("location.hash") == "#diario", "diário com as 8 descobertas, sem pontuação")
    page.wait_for_timeout(350)
    foto(page, f"{w}-23-diario")
    page.keyboard.press("Escape")
    page.wait_for_timeout(450)
    page.locator(".ponto--cozinha").click()
    no_ambiente(page, "cozinha")
    confere(page.evaluate("getComputedStyle(document.querySelector('.cozinha-noite')).opacity === '1'"), "à noite a cozinha recebe iluminação interior quente")
    page.wait_for_timeout(1300)
    foto(page, f"{w}-24-cozinha-noite")
    page.locator("#voltar-sala").click()
    no_ambiente(page, "sala")
    confere(page.evaluate("document.activeElement.classList.contains('ponto--cozinha') || document.activeElement.id === 'titulo-sala'"), "Voltar à sala devolve o foco à sala")
    page.locator(".doca__item[data-abrir=explorar]").click()
    page.locator(".luz__opcoes label").first.click()
    page.wait_for_function("window.__lufa.periodo() === 'dia'")
    confere(estado(page)["prefs"]["luz"] == "auto", "voltar ao Automático amanhece a sala às 10:00, mesmo com o menu aberto")
    page.keyboard.press("Escape")
    page.wait_for_timeout(1600)

    # sobre
    fase["nome"] = "7 resto"
    page.locator(".doca__item[data-abrir=sobre]").click()
    page.wait_for_selector("#folha-sobre[open]")
    s = " ".join(page.text_content("#folha-sobre").split())
    confere("Marcos Dev" in s and "Marca que Ganha Vida" in s and "sites interativos sob medida" in s and "sem vínculo oficial com a HBO ou a Warner Bros." in s, "Sobre apresenta a Marcos Dev e o aviso de conceito de fã")
    confere(page.get_attribute("#contato", "href").startswith("https://wa.me/5551980109047?text="), "contato oficial no botão")
    page.wait_for_timeout(400)
    foto(page, f"{w}-25-sobre")
    confere(page.evaluate("""() => [...document.querySelectorAll('dialog[open] button, dialog[open] a')].filter(b => b.offsetParent).every(b => { const r = b.getBoundingClientRect(); return r.height >= 48 || r.width >= 48 && r.height >= 44; })"""), "controles do painel com 48 px")
    for _ in range(14):
        page.keyboard.press("Tab")
    confere(page.evaluate("!!document.activeElement.closest('#folha-sobre')"), "Tab não escapa do painel aberto")
    page.locator("#chave-parada").click()
    confere(page.evaluate("document.querySelector('#video-sala').paused && !document.querySelector('#video-sala').classList.contains('pronto')") and estado(page)["prefs"]["cenaParada"], "“Cena parada” pausa o vídeo e mostra o pôster")
    page.locator("#chave-parada").click()
    page.keyboard.press("Escape")
    page.wait_for_timeout(500)

    # retorno: a cena nunca se repete
    page.reload()
    page.wait_for_timeout(900)
    confere(page.evaluate("!document.querySelector('#sala').hidden && document.querySelector('#entrada').hidden && document.body.classList.contains('lugar-guardado') && !document.body.classList.contains('cena-mesa') && !document.querySelector('#video-mesa').getAttribute('src') && document.querySelector('#legenda').hidden"), "na volta, entra direto na sala com a mesa como ficou, sem repetir a cena")
    page.locator(".ponto--mesa").click()
    page.wait_for_selector("#folha-mesa[open]")
    confere("Obrigado por guardar meu lugar." in page.inner_text("#corpo-mesa"), "retorno no mesmo dia")
    page.wait_for_timeout(400)
    foto(page, f"{w}-26-retorno")
    for dias, frase in ((1, "Obrigado por ontem. Hoje eu guardei teu lugar."), (5, "Que bom que tu voltou. Guardei teu lugar.")):
        quando = (HOJE - timedelta(days=dias)).isoformat()
        page.evaluate("d => { const e = JSON.parse(localStorage.getItem('lufa-lufa:v1')); e.lugarGuardadoEm = d; localStorage.setItem('lufa-lufa:v1', JSON.stringify(e)); }", quando)
        page.goto(BASE + "#mesa")
        page.reload()
        page.wait_for_selector("#folha-mesa[open]")
        confere(frase in page.inner_text("#corpo-mesa"), f"retorno {dias} dia(s) depois, por link direto")
    page.keyboard.press("Escape")
    page.goto(BASE + "#livro")
    page.reload()
    page.wait_for_selector("#folha-livro[open]")
    confere(page.evaluate("window.__lufa.ambiente() === 'cozinha' && !document.querySelector('#cozinha').hidden"), "link direto #livro abre o livro dentro da cozinha")
    page.keyboard.press("Escape")
    page.wait_for_timeout(500)
    confere(page.evaluate("window.__lufa.ambiente() === 'cozinha' && location.hash === '#cozinha'"), "Esc fecha o livro e fica na cozinha")
    page.locator("#voltar-sala").click()
    no_ambiente(page, "sala")

    # rever a entrada e reinício
    page.locator(".doca__item[data-abrir=sobre]").click()
    page.locator("#rever-entrada").click()
    page.wait_for_timeout(300)
    confere(page.evaluate("!document.querySelector('#entrada').hidden && document.activeElement.id === 'botao-texugo'") and estado(page)["lugarGuardado"], "Rever a entrada volta ao barril sem apagar nada")
    page.locator("#entrar-direto").click()
    na_sala(page)
    page.wait_for_timeout(1500)
    page.locator(".doca__item[data-abrir=sobre]").click()
    page.locator("#recomecar").click()
    page.wait_for_selector("#confirmar[open]")
    page.wait_for_timeout(350)
    foto(page, f"{w}-27-confirmar")
    page.locator("#confirmar-nao").click()
    confere(estado(page)["lugarGuardado"] is True, "“Manter tudo” não apaga")
    page.locator("#recomecar").click()
    page.locator("#confirmar-sim").click()
    page.wait_for_timeout(400)
    e = estado(page)
    confere(page.evaluate("!document.querySelector('#entrada').hidden && !document.body.classList.contains('lugar-guardado')") and not e["entrou"] and not e["sentou"] and e["favoritos"] == [] and e["receitaServida"] is None and e["descobertas"] == [] and e["prefs"]["luz"] == "auto", "reinício confirmado apaga tudo, inclusive descobertas e iluminação, e volta ao barril")

    confere(not erros, "console e rede sem erros" + (": " + " | ".join(erros[:4]) if erros else ""))
    if w == 390:
        for f, n, t in pedidos:
            trafego.setdefault(f, {})
            trafego[f][n] = trafego[f].get(n, 0) + t
    ctx.close()


def laco_do_video(browser):
    print("\n== emenda dos loops (390 x 844) ==")
    for hora, nome in ((DIA, "sala de dia"), (NOITE, "sala à noite")):
        erros = []
        ctx, page = nova(browser, 390, 844, erros, hora=hora, semente=SENTADO)
        page.goto(BASE)
        na_sala(page)
        page.wait_for_function("document.querySelector('#video-sala').classList.contains('pronto')", timeout=8000)
        page.evaluate("""() => { const v = document.querySelector('#video-sala'); window.__volta = { voltas: 0, parou: 0 }; let ant = v.currentTime;
          setInterval(() => { const t = v.currentTime; if (t < ant - 1) window.__volta.voltas++; if (v.paused) window.__volta.parou++; ant = t; }, 50); }""")
        page.wait_for_timeout(11500)
        v = page.evaluate("window.__volta")
        confere(v["voltas"] >= 2 and v["parou"] == 0, f"vídeo da {nome} repete sem parar ({v['voltas']} voltas em 11,5 s)")
        ctx.close()


def cenario(browser, nome, preparar=None, verificar=None, clicar="#botao-texugo", limite=9000, **extra):
    print(f"\n== {nome} ==")
    erros = []
    ctx, page = nova(browser, 390, 844, erros, **extra)
    if preparar:
        preparar(ctx, page)
    page.goto(BASE)
    page.wait_for_timeout(500)
    t0 = time.time()
    page.locator(clicar).click()
    try:
        na_sala(page, limite)
        confere(True, f"chega à sala em {time.time() - t0:.1f} s")
    except Exception:
        confere(False, "chega à sala")
        ctx.close()
        return
    page.wait_for_timeout(1600)
    confere(page.evaluate("getComputedStyle(document.querySelector('#clarao')).opacity") == "0", "sem tela presa na luz")
    page.locator(".ponto--mesa").click()
    page.locator("#corpo-mesa .botao--principal").click()
    page.wait_for_function("!document.querySelector('#folha-mesa').open")
    page.wait_for_timeout(500)
    ate_o_recado(page)
    page.get_by_role("button", name="Guardar um lugar").click()
    try:
        virada_pronta(page)
        confere(page.evaluate("document.body.classList.contains('lugar-guardado')"), "sentar e guardar um lugar funcionam até as duas frases")
    except Exception:
        confere(False, "sentar e guardar um lugar funcionam até as duas frases")
    if verificar:
        verificar(page, erros)
    ctx.close()


def primeiro_quadro(browser):
    print("\n== dia e noite pelo horário do aparelho ==")
    for hora, esperado in (("05:59:00", "noite"), ("06:00:00", "dia"), ("17:59:00", "dia"), ("18:00:00", "noite"), ("00:00:00", "noite")):
        erros = []
        ctx, page = nova(browser, 390, 844, erros, hora=f"2026-12-25T{hora}", semente=SENTADO)
        nomes = []
        page.on("request", lambda r: nomes.append(r.url.split("/")[-1]))
        page.add_init_script("document.addEventListener('DOMContentLoaded', () => { window.__primeiro = document.documentElement.classList.contains('noite') ? 'noite' : 'dia'; });")
        page.goto(BASE)
        na_sala(page)
        page.wait_for_function("document.querySelector('#video-sala').classList.contains('pronto')", timeout=8000)
        outro = "sala-comunal-noite" if esperado == "dia" else "sala-comunal-"
        pedidos_errados = [n for n in nomes if n.startswith("sala-comunal") and (("noite" in n) != (esperado == "noite"))]
        confere(page.evaluate("window.__primeiro") == esperado and page.evaluate("window.__lufa.periodo()") == esperado and not pedidos_errados,
                f"{hora[:5]} abre de {esperado} já no primeiro quadro, sem baixar a outra cena" + (f" (baixou {pedidos_errados})" if pedidos_errados else ""))
        confere(not erros, f"{hora[:5]} sem erros" + (": " + " | ".join(erros[:3]) if erros else ""))
        ctx.close()

    print("\n== escolha manual persiste; automático volta ==")
    erros = []
    ctx, page = nova(browser, 390, 844, erros, semente=SENTADO)
    page.goto(BASE)
    na_sala(page)
    page.wait_for_timeout(1500)
    sem_aviso(page)
    page.locator("#janela").click()
    page.wait_for_function("window.__lufa.periodo() === 'noite'")
    page.reload()
    na_sala(page)
    page.wait_for_timeout(600)
    confere(page.evaluate("window.__lufa.periodo() === 'noite' && document.documentElement.classList.contains('noite')") and estado(page)["prefs"]["luz"] == "noite", "às 10:00, a noite escolhida pela janela continua depois de recarregar")
    page.clock.fast_forward("09:00:00")
    page.wait_for_timeout(500)
    confere(page.evaluate("window.__lufa.periodo()") == "noite", "escolha manual não muda com o relógio")
    page.clock.fast_forward("12:00:00")  # 07:00 do dia seguinte
    page.wait_for_timeout(500)
    confere(page.evaluate("window.__lufa.periodo()") == "noite", "nem na manhã seguinte")
    sem_aviso(page)
    page.locator("#janela").click()
    page.wait_for_function("window.__lufa.periodo() === 'dia'")
    confere(estado(page)["prefs"]["luz"] == "dia" and "Amanheceu" in page.inner_text("#aviso"), "a janela alterna de volta para o dia, ainda manual")
    page.locator("#aviso-acao").click()
    page.wait_for_timeout(400)
    confere(estado(page)["prefs"]["luz"] == "auto" and page.evaluate("document.activeElement.id") == "janela" and "automático" in page.inner_text("#aviso").lower(), "“Voltar ao automático” na confirmação devolve o controle ao horário")
    ctx.close()

    print("\n== virada às 18:00 com a sala aberta ==")
    erros = []
    ctx, page = nova(browser, 390, 844, erros, hora="2026-12-25T17:59:40", semente=SENTADO)
    page.goto(BASE)
    na_sala(page)
    page.wait_for_function("document.querySelector('#video-sala').classList.contains('pronto')", timeout=8000)
    confere(page.evaluate("window.__lufa.periodo()") == "dia", "17:59 ainda é dia")
    foto(page, "390-virada-1-antes")
    page.clock.fast_forward("00:00:25")
    page.wait_for_timeout(450)
    foto(page, "390-virada-2-dissolvendo")
    meio = page.evaluate("""() => { const o = s => parseFloat(getComputedStyle(document.querySelector(s)).opacity); return { dia: o('.fundo--dia'), noite: o('.fundo--noite') }; }""")
    confere(meio["dia"] == 1 and 0 < meio["noite"] <= 1, f"a troca dissolve sobre a cena anterior, sem tela preta (dia {meio['dia']:.2f}, noite {meio['noite']:.2f} a meio caminho)")
    page.wait_for_function("window.__lufa.periodo() === 'noite' && (document.querySelector('#video-sala').getAttribute('src') || '').includes('noite')", timeout=6000)
    page.wait_for_timeout(1800)
    confere(estado(page)["prefs"]["luz"] == "auto" and page.evaluate("document.querySelector('.fundo--noite img').naturalWidth > 0"), "às 18:00 a sala anoitece sozinha e a preferência continua Automático")
    foto(page, "390-virada-3-noite")
    ctx.close()

    print("\n== aba oculta atravessa a virada ==")
    erros = []
    ctx, page = nova(browser, 390, 844, erros, hora="2026-12-25T17:50:00", semente=SENTADO)
    page.goto(BASE)
    na_sala(page)
    page.wait_for_timeout(1200)
    page.clock.pause_at("2026-12-25T18:20:00")  # o relógio pula sem disparar o temporizador, como numa aba adormecida
    page.clock.resume()
    page.evaluate("document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus'));")
    try:
        page.wait_for_function("window.__lufa.periodo() === 'noite'", timeout=4000)
        confere(True, "ao voltar à aba depois das 18:00, a sala confere a hora e anoitece")
    except Exception:
        confere(False, "ao voltar à aba depois das 18:00, a sala confere a hora e anoitece")
    ctx.close()

    print("\n== a hora vira com a pessoa ocupada ==")
    erros = []
    ctx, page = nova(browser, 390, 844, erros, hora="2026-12-25T17:59:30", semente=SENTADO)
    page.goto(BASE)
    na_sala(page)
    page.wait_for_timeout(1200)
    ate_o_recado(page)
    page.get_by_role("button", name="Guardar um lugar").click()
    page.wait_for_function("window.__lufa.cenaMesa()")
    page.wait_for_timeout(800)
    page.clock.set_system_time("2026-12-25T18:00:20")
    page.evaluate("window.__lufa.conferirPeriodo()")
    page.wait_for_timeout(600)
    confere(page.evaluate("window.__lufa.periodo() === 'dia' && window.__lufa.cenaMesa()"), "18:00 no meio da cena da caneca: a sala espera")
    virada_pronta(page)
    confere(page.evaluate("window.__lufa.periodo()") == "dia" or page.evaluate("document.body.classList.contains('lugar-guardado')"), "a cena termina inteira")
    page.locator("#legenda-fechar").click()
    try:
        page.wait_for_function("window.__lufa.periodo() === 'noite'", timeout=5000)
        confere(page.evaluate("document.body.classList.contains('lugar-guardado')") and estado(page)["prefs"]["luz"] == "auto", "depois da cena, a sala anoitece com os dois lugares e segue no Automático")
    except Exception:
        confere(False, "depois da cena, a sala anoitece com os dois lugares e segue no Automático")
    ctx.close()

    erros = []
    ctx, page = nova(browser, 390, 844, erros, hora="2026-12-25T17:59:30", semente=SENTADO)
    page.goto(BASE + "#cozinha")
    page.wait_for_function("window.__lufa && window.__lufa.ambiente() === 'cozinha'")
    page.wait_for_timeout(900)
    page.clock.fast_forward("00:01:00")
    page.wait_for_timeout(700)
    confere(page.evaluate("window.__lufa.periodo()") == "dia", "18:00 dentro da cozinha: a troca espera")
    page.locator("#voltar-sala").click()
    try:
        page.wait_for_function("window.__lufa.periodo() === 'noite'", timeout=6000)
        confere(True, "ao voltar à sala, ela anoitece")
    except Exception:
        confere(False, "ao voltar à sala, ela anoitece")
    page.wait_for_timeout(1500)
    page.locator(".doca__item[data-abrir=explorar]").click()
    page.wait_for_selector("#folha-explorar[open]")
    page.clock.fast_forward("12:00:30")  # 06:01 do dia seguinte, com o menu aberto
    page.wait_for_timeout(700)
    confere(page.evaluate("window.__lufa.periodo()") == "noite", "06:00 com um painel aberto: a troca espera")
    page.keyboard.press("Escape")
    try:
        page.wait_for_function("window.__lufa.periodo() === 'dia'", timeout=6000)
        confere(True, "ao fechar o painel, a sala amanhece")
    except Exception:
        confere(False, "ao fechar o painel, a sala amanhece")
    ctx.close()


def cena_noturna(browser):
    print("\n== guardar um lugar à noite (390 x 844) ==")
    erros = []
    ctx, page = nova(browser, 390, 844, erros, hora=NOITE, semente=SENTADO)
    page.goto(BASE)
    na_sala(page)
    page.wait_for_function("document.querySelector('#video-sala').classList.contains('pronto')", timeout=8000)
    page.wait_for_timeout(1500)
    sem_aviso(page)
    foto(page, "390-noite-1-mesa-antes")
    ate_o_recado(page)
    page.get_by_role("button", name="Guardar um lugar").click()
    page.wait_for_function("window.__lufa.cenaMesa() && document.querySelector('#quadro-mesa').classList.contains('pronto') && document.querySelector('#video-mesa').currentTime > 0.6", timeout=8000)
    confere(page.evaluate("document.querySelector('[data-palco=sala]').classList.contains('camera') && getComputedStyle(document.querySelector('.quadro-mesa__noite')).opacity === '1' && window.__lufa.periodo() === 'noite'"), "à noite o clipe ganha a cor da sala e a câmera enquadra a mesa")
    foto(page, "390-noite-2-cena-inicio")
    page.wait_for_timeout(2800)
    foto(page, "390-noite-3-cena-caneca")
    virada_pronta(page)
    confere(page.evaluate("window.__lufa.periodo() === 'noite' && document.documentElement.classList.contains('noite') && document.body.classList.contains('lugar-guardado')") and estado(page)["prefs"]["luz"] == "auto", "a cena termina de volta à noite, com dois lugares, sem forçar a preferência Dia")
    confere(camera_solta(page) and page.evaluate("!document.body.classList.contains('lareira-acesa')"), "câmera solta e brilho da lareira apagado no fim")
    foto(page, "390-noite-4-virada")
    page.locator("#legenda-fechar").click()
    page.wait_for_timeout(500)
    foto(page, "390-noite-5-mesa-depois")
    confere(not erros, "sem erros" + (": " + " | ".join(erros[:3]) if erros else ""))
    ctx.close()


def falhas_da_mesa(browser):
    def roda(nome, preparar=None, semente=SENTADO, limite=17000, pular=False, hora=DIA, **extra):
        print(f"\n== cena da mesa: {nome} ==")
        erros = []
        ctx, page = nova(browser, 390, 844, erros, hora=hora, semente=semente, **extra)
        videos = []
        page.on("request", lambda r: videos.append(r.url.split("/")[-1]) if r.url.endswith(".mp4") else None)
        if preparar:
            preparar(ctx, page)
        page.goto(BASE)
        na_sala(page)
        page.wait_for_timeout(1200)
        ate_o_recado(page)
        t0 = time.time()
        page.get_by_role("button", name="Guardar um lugar").click()
        if pular:
            page.wait_for_timeout(1400)
            t0 = time.time()
            page.locator("#pular-mesa").click()
        try:
            virada_pronta(page, limite)
            dt = time.time() - t0
            ok = page.evaluate("document.body.classList.contains('lugar-guardado') && !document.body.classList.contains('cena-mesa') && getComputedStyle(document.querySelector('#segundo-lugar')).opacity === '1' && document.querySelector('#pular-mesa').hidden && document.activeElement.id === 'legenda-fechar'")
            confere(ok and camera_solta(page), f"mesmo desfecho: dois lugares, as duas frases e o foco em Continuar ({dt:.1f} s)")
        except Exception:
            confere(False, "mesmo desfecho: dois lugares, as duas frases e o foco em Continuar")
        page.locator("#legenda-fechar").click()
        page.wait_for_timeout(300)
        confere(page.evaluate("!document.querySelector('#video-sala').paused || document.querySelector('#video-sala').getAttribute('src') === null || !document.querySelector('#video-sala').classList.contains('pronto')") and estado(page)["lugarGuardado"], "a sala segue utilizável depois")
        return ctx, page, videos, erros

    ctx, page, videos, erros = roda("clipe não carrega (404)", preparar=lambda c, p: c.route("**/mesa-guardar-lugar-*.mp4", lambda r: r.fulfill(status=404, body="")), limite=9000)
    foto(page, "390-mesa-sem-clipe")
    ctx.close()
    ctx, page, videos, erros = roda("clipe trava sem resposta", preparar=lambda c, p: c.route("**/mesa-guardar-lugar-*.mp4", lambda r: None), limite=11000)
    ctx.close()
    ctx, page, videos, erros = roda("reprodução bloqueada", preparar=lambda c, p: p.add_init_script("const pl = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { return this.id === 'video-mesa' ? Promise.reject(new DOMException('bloqueado', 'NotAllowedError')) : pl.call(this); };"), limite=9000)
    ctx.close()
    ctx, page, videos, erros = roda("Pular no meio do clipe", pular=True, limite=6000)
    ctx.close()
    ctx, page, videos, erros = roda("Pular no meio do clipe, à noite", pular=True, limite=6000, hora=NOITE)
    confere(page.evaluate("window.__lufa.periodo()") == "noite", "continua noite depois de pular")
    ctx.close()
    ctx, page, videos, erros = roda("cena parada", semente={**SENTADO, "prefs": {"cenaParada": True}}, limite=6000)
    confere(not videos, f"com “Cena parada”, nenhum vídeo é baixado ({videos or 'nenhum'})")
    page.locator("#janela").click()
    page.wait_for_function("window.__lufa.periodo() === 'noite'")
    page.wait_for_timeout(1600)
    confere(page.evaluate("getComputedStyle(document.querySelector('.fundo--noite')).opacity === '1' && document.querySelector('.fundo--noite img').naturalWidth > 0") and not videos, "em cena parada, dia e noite ainda trocam os pôsteres")
    foto(page, "390-cena-parada-noite")
    ctx.close()

    print("\n== movimento reduzido ==")
    erros = []
    ctx, page = nova(browser, 390, 844, erros, reduced_motion="reduce")
    videos = []
    page.on("request", lambda r: videos.append(r.url.split("/")[-1]) if r.url.endswith(".mp4") else None)
    page.goto(BASE)
    page.wait_for_timeout(400)
    page.locator("#botao-texugo").click()
    na_sala(page, 4000)
    page.wait_for_timeout(600)
    page.locator(".ponto--mesa").click()
    page.wait_for_selector("#folha-mesa[open]", timeout=1500)
    confere(page.evaluate("!document.querySelector('[data-palco=sala]').classList.contains('camera')"), "o conteúdo abre direto, sem movimento de câmera")
    page.locator("#corpo-mesa .botao--principal").click()
    page.wait_for_function("!document.querySelector('#folha-mesa').open")
    ate_o_recado(page)
    page.get_by_role("button", name="Guardar um lugar").click()
    virada_pronta(page, 4000)
    confere("sempre cabe mais um" in page.inner_text("#legenda").lower() and page.evaluate("document.body.classList.contains('lugar-guardado')"), "as frases da virada e o segundo lugar aparecem sem animação")
    foto(page, "390-movimento-reduzido")
    page.locator("#legenda-fechar").click()
    page.locator(".ponto--cozinha").click()
    page.wait_for_function("window.__lufa.ambiente() === 'cozinha'", timeout=2000)
    page.locator("#abrir-livro").click()
    page.wait_for_selector("#folha-livro[open]", timeout=1500)
    page.locator("#livro-proxima").click()
    confere(page.inner_text("#livro-pagina") == "Página 2 de 6", "cozinha e livro funcionam sem animação")
    page.keyboard.press("Escape")
    page.locator("#voltar-sala").click()
    page.wait_for_function("window.__lufa.ambiente() === 'sala'", timeout=2000)
    page.wait_for_timeout(300)
    page.locator("#janela").click()
    page.wait_for_function("window.__lufa.periodo() === 'noite'")
    page.wait_for_timeout(900)
    confere(page.evaluate("getComputedStyle(document.querySelector('.fundo--noite')).opacity === '1'") and not videos, f"dia e noite trocam os pôsteres e nenhum vídeo é baixado ({videos or 'nenhum'})")
    confere(not erros, "sem erros" + (": " + " | ".join(erros[:3]) if erros else ""))
    ctx.close()


def robustez(browser):
    print("\n== estado salvo pela primeira versão ==")
    erros = []
    antigo = {"v": 1, "entrou": True, "sentou": True, "lugarGuardado": True, "lugarGuardadoEm": "2026-12-24", "recadoLido": True, "favoritos": ["samambaias"], "ajudas": [],
              "receitasSalvas": ["pao-da-amizade"], "receitaServida": "pao-da-amizade", "visitas": 3, "primeiraVisita": "2026-12-20", "prefs": {"som": False, "cenaParada": False}}
    ctx, page = nova(browser, 390, 844, erros, semente=antigo)
    page.goto(BASE)
    na_sala(page)
    page.wait_for_timeout(1500)
    e = page.evaluate("window.__lufa.estado()")
    confere(e["lugarGuardado"] and e["receitaServida"] == "pao-da-amizade" and e["favoritos"] == ["samambaias"] and e["descobertas"] == [] and e["prefs"]["luz"] == "auto", "o progresso de quem já visitou continua, com descobertas vazias e luz automática")
    confere(page.evaluate("document.body.classList.contains('lugar-guardado') && !document.querySelector('#video-mesa').getAttribute('src') && document.querySelector('#legenda').hidden && getComputedStyle(document.querySelector('#segundo-lugar')).opacity === '1' && !!document.querySelector('#servido svg:not([hidden])')"), "abre com os dois lugares e o prato, sem tocar a cena")
    page.locator(".ponto--mesa").click()
    page.wait_for_selector("#folha-mesa[open]")
    confere("Obrigado por ontem. Hoje eu guardei teu lugar." in page.inner_text("#corpo-mesa"), "mensagem de retorno preservada")
    page.keyboard.press("Escape")
    page.wait_for_timeout(500)

    print("\n== toque interrompido, rotação e voltar ==")
    page.locator(".ponto--mesa").click()
    page.wait_for_selector("#folha-mesa[open]")
    page.set_viewport_size({"width": 844, "height": 390})
    page.wait_for_timeout(500)
    confere(page.evaluate("document.querySelector('#folha-mesa').open && document.documentElement.scrollWidth <= innerWidth"), "girar o aparelho com o painel aberto não quebra a tela")
    page.keyboard.press("Escape")
    page.wait_for_timeout(600)
    confere(camera_solta(page), "depois de girar e fechar, a câmera não fica presa")
    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_timeout(400)
    page.locator(".ponto--cozinha").click()
    page.wait_for_timeout(120)
    page.go_back()  # desistiu no meio do caminho
    page.wait_for_timeout(1800)
    confere(page.evaluate("window.__lufa.ambiente() === 'sala' && !document.querySelector('#sala').hidden && document.querySelector('#cozinha').hidden && getComputedStyle(document.querySelector('.ponto--mesa')).opacity === '1'") and camera_solta(page), "voltar no meio da passagem para a cozinha devolve a sala inteira")
    page.evaluate("const p = document.querySelector('.ponto--cozinha'); p.click(); p.click(); document.querySelector('.ponto--mural').click();")
    page.wait_for_timeout(1800)
    confere(page.evaluate("window.__lufa.ambiente() === 'cozinha' && !document.querySelector('dialog[open]')") and camera_solta(page), "toques em sequência durante a passagem não abrem dois lugares")
    page.evaluate("const v = document.querySelector('#voltar-sala'); v.click(); v.click();")
    no_ambiente(page, "sala")
    page.wait_for_timeout(700)
    confere(page.evaluate("location.hash === ''") and camera_solta(page), "Voltar à sala tocado duas vezes chega uma vez só")
    page.go_forward()
    page.wait_for_timeout(1500)
    page.go_back()
    page.wait_for_timeout(1500)
    confere(page.evaluate("window.__lufa.ambiente() === 'sala' || window.__lufa.ambiente() === 'cozinha'") and camera_solta(page) and not page.evaluate("!!document.querySelector('dialog[open]')"), "avançar e voltar no histórico não cria ciclo nem câmera presa")
    confere(not erros, "sem erros" + (": " + " | ".join(erros[:3]) if erros else ""))
    ctx.close()

    print("\n== ambientes não carregam: ficam os pôsteres ==")
    erros = []
    ctx, page = nova(browser, 390, 844, erros, semente=SENTADO, hora=NOITE)
    ctx.route("**/sala-comunal-noite-*.mp4", lambda r: r.fulfill(status=404, body=""))
    ctx.route("**/cozinha-*.mp4", lambda r: r.fulfill(status=404, body=""))
    page.goto(BASE)
    na_sala(page)
    page.wait_for_timeout(1500)
    confere(page.evaluate("!document.querySelector('#video-sala').classList.contains('pronto') && document.querySelector('.fundo--noite img').naturalWidth > 0 && getComputedStyle(document.querySelector('.fundo--noite')).opacity === '1'"), "sala noturna sem vídeo mostra o pôster da noite")
    page.locator(".ponto--cozinha").click()
    no_ambiente(page, "cozinha")
    confere(page.evaluate("!document.querySelector('#video-cozinha').classList.contains('pronto') && document.querySelector('[data-palco=cozinha] img').naturalWidth > 0"), "cozinha sem vídeo mostra o pôster e segue explorável")
    page.locator("#abrir-livro").click()
    page.wait_for_selector("#folha-livro[open]")
    confere(page.locator(".humor").count() == 5, "o livro abre mesmo sem o ambiente animado")
    ctx.close()

    print("\n== zoom de 200 % (195 x 422 px úteis) ==")
    erros = []
    ctx, page = nova(browser, 195, 422, erros, semente=GUARDADO)
    page.goto(BASE)
    na_sala(page)
    page.wait_for_timeout(1200)
    confere(page.evaluate("document.documentElement.scrollWidth <= innerWidth") and all(dentro(page, s, 1) for s in (".doca__item[data-abrir=mesa]", ".doca__item[data-abrir=sobre]", ".doca__item[data-abrir=explorar]", "#botao-som")), "sala: barra e som inteiros, sem rolagem lateral")
    foto(page, "zoom200-1-sala")
    page.locator(".doca__item[data-abrir=cozinha]").click()
    no_ambiente(page, "cozinha")
    confere(dentro(page, "#voltar-sala", 1) and dentro(page, "#abrir-livro", 1), "cozinha: Voltar à sala e o livro alcançáveis")
    foto(page, "zoom200-2-cozinha")
    page.locator("#abrir-livro").click()
    page.wait_for_selector("#folha-livro[open]")
    page.locator("#livro-proxima").click()
    page.wait_for_timeout(400)
    confere(all(dentro(page, s, 1) for s in ("#livro-anterior", "#livro-proxima", "#folha-livro [data-fechar]")) and page.evaluate("(() => { const c = document.querySelector('#corpo-livro'); return c.scrollWidth <= c.clientWidth + 1; })()"), "livro: folhear e fechar na tela, texto sem corte lateral")
    foto(page, "zoom200-3-livro")
    page.keyboard.press("Escape")
    page.locator("#voltar-sala").click()
    no_ambiente(page, "sala")
    page.locator(".doca__item[data-abrir=explorar]").click()
    page.wait_for_selector("#folha-explorar[open]")
    page.locator("#seletor-luz").scroll_into_view_if_needed()
    confere(page.evaluate("[...document.querySelectorAll('.luz__opcoes label')].every(l => { const r = l.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1; })"), "seletor de iluminação cabe na largura")
    foto(page, "zoom200-4-iluminacao")
    ctx.close()


def main():
    servidor = subprocess.Popen(["node", str(PROJETO / "tests" / "servidor.js"), str(PORTA)], stdout=subprocess.DEVNULL)
    time.sleep(0.8)
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel="chrome", args=["--autoplay-policy=no-user-gesture-required"])
            so = set(sys.argv[2].split(",")) if len(sys.argv) > 2 else None
            quer = lambda n: so is None or n in so
            if quer("fluxo"):
                for w, h in TELAS:
                    fluxo_completo(browser, w, h)
            if quer("lacos"):
                laco_do_video(browser)
            if quer("luz"):
                primeiro_quadro(browser)
            if quer("noite"):
                cena_noturna(browser)
            if quer("mesa"):
                falhas_da_mesa(browser)
            if quer("robustez"):
                robustez(browser)
            if quer("entrada"):
                cenario(browser, "vídeo da entrada não carrega (404)", preparar=lambda c, p: c.route("**/entrada-barril-*.mp4", lambda r: r.fulfill(status=404, body="")))
                cenario(browser, "vídeo da entrada trava sem resposta", preparar=lambda c, p: c.route("**/entrada-barril-*.mp4", lambda r: None), limite=6000)
                cenario(browser, "reprodução bloqueada pelo navegador", preparar=lambda c, p: p.add_init_script("HTMLMediaElement.prototype.play = function () { return Promise.reject(new DOMException('bloqueado', 'NotAllowedError')); };"))
                cenario(browser, "vídeo da sala não carrega: fica o pôster", preparar=lambda c, p: c.route("**/sala-comunal-*.mp4", lambda r: r.fulfill(status=404, body="")),
                        verificar=lambda page, erros: confere(page.evaluate("!document.querySelector('#video-sala').classList.contains('pronto') && document.querySelector('[data-palco=sala] .fundo--dia img').naturalWidth > 0"), "pôster visível no lugar do vídeo"))
                cenario(browser, "Entrar sem animação", clicar="#entrar-direto", verificar=lambda page, erros: confere(page.evaluate("document.querySelector('#video-entrada').currentTime") == 0, "o clipe da entrada não toca"))

                def sem_storage(page, erros):
                    page.locator("#legenda-fechar").click()
                    page.locator(".segredo--lareira").click()
                    page.wait_for_timeout(300)
                    confere(page.evaluate("window.__lufa.estado().descobertas.length") == 1, "descobertas valem em memória")
                    sem_aviso(page)
                    page.locator("#janela").click()
                    page.wait_for_function("window.__lufa.periodo() === 'noite'")
                    page.locator(".doca__item[data-abrir=sobre]").click()
                    confere("Este navegador não deixou salvar" in page.inner_text("#folha-sobre"), "avisa que a visita vale só até fechar a página")
                cenario(browser, "localStorage bloqueado: segue em memória",
                        preparar=lambda c, p: p.add_init_script("Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('negado', 'SecurityError'); } });"), verificar=sem_storage)

                print("\n== Pular durante o clipe da entrada ==")
                erros = []
                ctx, page = nova(browser, 390, 844, erros)
                page.goto(BASE)
                page.wait_for_timeout(500)
                page.locator("#botao-texugo").click()
                page.wait_for_timeout(900)
                page.locator("#pular").click()
                t0 = time.time()
                na_sala(page, 2000)
                confere(time.time() - t0 < 1.2, "Pular leva à sala em menos de 1,2 s")
                ctx.close()

            if quer("csp"):
                print("\n== CSP ativa, sem contorno (390 x 844) ==")
                erros = []
                ctx, page = nova(browser, 390, 844, erros, bypass_csp=False, hora=None)
                page.goto(BASE)
                page.wait_for_timeout(600)
                page.locator("#botao-texugo").click()
                page.wait_for_timeout(7200)
                confere(page.locator("#sala").is_visible() and "pronto" in (page.get_attribute("#video-sala", "class") or ""), "entrada, transição e vídeo da sala funcionam com a CSP")
                page.locator(".ponto--mesa").click()
                page.locator("#corpo-mesa .botao--principal").click()
                page.wait_for_timeout(900)
                page.locator(".ponto--mural").click()
                page.locator("[data-recado=primeiro-dia]").click()
                page.get_by_role("button", name="Guardar um lugar").click()
                page.wait_for_timeout(13500)
                confere(page.locator("#legenda p").count() == 2 and page.locator("#segundo-lugar").is_visible(), "cena da mesa completa com a CSP")
                page.locator("#legenda-fechar").click()
                page.locator(".segredo--lareira").click()
                page.wait_for_timeout(2600)
                page.locator("#janela").click()
                page.wait_for_timeout(2500)
                page.locator(".ponto--cozinha").click()
                page.wait_for_timeout(2200)
                page.locator(".segredo--mel").click()
                page.wait_for_timeout(600)
                page.locator("#abrir-livro").click()
                page.locator("[data-humor=calma]").click()
                page.get_by_role("button", name="Servir à mesa").click()
                page.wait_for_timeout(2000)
                page.locator("#botao-som").click()
                page.wait_for_timeout(400)
                confere(page.get_attribute("#botao-som", "aria-pressed") == "true", "som ambiente liga pelo botão")
                confere(page.locator(".ponto--mesa").is_visible() and page.locator("#servido svg:not([hidden])").count() == 1, "segredos, janela, cozinha, livro e servir funcionam com a CSP")
                confere(not erros, "nenhuma violação de CSP nem erro de console" + (": " + " | ".join(erros[:3]) if erros else ""))
                ctx.close()

            if quer("teclado"):
                print("\n== teclado do começo ao fim (1440 x 900) ==")
                erros = []
                ctx, page = nova(browser, 1440, 900, erros)
                page.goto(BASE)
                page.keyboard.press("Tab")
                page.keyboard.press("Tab")
                confere(page.evaluate("document.activeElement.id") == "entrar-direto", "Tab alcança “Entrar sem animação”")
                page.keyboard.press("Enter")
                na_sala(page)
                page.wait_for_timeout(1700)
                ordem = []
                for _ in range(16):
                    page.keyboard.press("Tab")
                    ordem.append(page.evaluate("document.activeElement.dataset.abrir || document.activeElement.dataset.segredo || document.activeElement.id"))
                print("  ordem de foco:", ordem)
                confere(ordem[:4] == ["botao-som", "mesa", "mural", "cozinha"] or ordem[:3] == ["mesa", "mural", "cozinha"], "o foco passa primeiro por bilhete, mural e cozinha")
                confere(all(s in ordem for s in ("texugo", "janela", "lareira", "caneca", "poltrona", "samambaia")) and "explorar" in ordem, "todos os segredos e a doca são alcançáveis por Tab")
                page.locator("#janela").focus()
                foco = page.evaluate("(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle + ' ' + s.outlineWidth; })()")
                page.keyboard.press("Tab")
                page.keyboard.press("Shift+Tab")
                foco = page.evaluate("(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle + ' ' + s.outlineWidth; })()")
                confere(foco == "solid 3px", f"foco visível nos segredos ({foco})")
                foto(page, "1440-foco-janela")
                page.keyboard.press("Enter")
                page.wait_for_function("window.__lufa.periodo() === 'noite'")
                confere(True, "Enter na janela alterna a iluminação")
                page.locator(".ponto--cozinha").focus()
                page.keyboard.press("Enter")
                no_ambiente(page, "cozinha")
                confere(page.evaluate("document.activeElement.id === 'titulo-cozinha' || document.activeElement.id === 'abrir-livro' || document.activeElement.id === 'voltar-sala'"), f"ao entrar na cozinha o foco vai para ela ({page.evaluate('document.activeElement.id')})")
                page.locator("#abrir-livro").focus()
                page.keyboard.press("Enter")
                page.wait_for_selector("#folha-livro[open]")
                page.keyboard.press("PageDown")
                page.wait_for_timeout(400)
                confere(page.inner_text("#livro-pagina").startswith("Página 2"), "PageDown folheia o livro")
                page.keyboard.press("Tab")
                page.keyboard.press("Tab")
                foco = page.evaluate("(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle + ' ' + s.outlineWidth; })()")
                confere(foco == "solid 3px", f"foco visível no livro ({foco})")
                foto(page, "1440-foco-livro")
                page.keyboard.press("Escape")
                page.wait_for_timeout(500)
                confere(page.evaluate("document.activeElement.id") == "abrir-livro", "Esc fecha o livro e devolve o foco ao livro da bancada")
                confere(not erros, "sem erros" + (": " + " | ".join(erros[:3]) if erros else ""))
                ctx.close()
    finally:
        servidor.terminate()
    if trafego:
        print("\nTráfego por cena no celular (390 x 844, KB pelo content-length):")
        for f in sorted(trafego):
            itens = trafego[f]
            print(f"  {f}: {sum(itens.values()) // 1024} KB  " + ", ".join(f"{n} {t // 1024}" for n, t in sorted(itens.items(), key=lambda x: -x[1])[:5] if t > 20000))
    print(f"\n{len(feitos)} verificações passaram, {len(falhas)} falharam.")
    for f in falhas:
        print("  FALHA:", f)
    sys.exit(1 if falhas else 0)


if __name__ == "__main__":
    main()
