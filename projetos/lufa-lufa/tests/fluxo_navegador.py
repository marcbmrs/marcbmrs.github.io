"""Percorre a experiência no Chrome (emulação) e confere o que o briefing pede.

Uso, a partir da pasta do projeto:
    python tests/fluxo_navegador.py [pasta-das-capturas]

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
TELAS = [(320, 568), (390, 844), (768, 1024), (900, 700), (1440, 900)]
falhas = []
feitos = []


def confere(cond, nome):
    (feitos if cond else falhas).append(nome)
    print(("  ok   " if cond else "  FALHA ") + nome)


def foto(page, nome):
    if CAPTURAS:
        CAPTURAS.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(CAPTURAS / f"{nome}.png"))


def nova(browser, w, h, erros, **extra):
    # A CSP da página proíbe eval, que o Playwright usa em wait_for_function. A automação a contorna;
    # o cenário "CSP ativa" abaixo roda com ela valendo e confere que nada é bloqueado.
    extra.setdefault("bypass_csp", True)
    ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=2 if w == 390 else 1,
                              has_touch=w < 800, is_mobile=w < 800, service_workers="block", **extra)
    ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(BASE) or r.request.url.startswith(("data:", "blob:")) else r.abort())
    page = ctx.new_page()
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
    """Cada ponto fica na fração certa do retângulo da própria mídia."""
    return page.evaluate("""() => { const D = LufaLufaDados.CENAS.sala.pontos; const v = document.querySelector('[data-palco=sala] .palco__midia img').getBoundingClientRect();
      const vid = document.querySelector('#video-sala').getBoundingClientRect();
      let pior = Math.max(Math.abs(v.left - vid.left), Math.abs(v.top - vid.top), Math.abs(v.width - vid.width), Math.abs(v.height - vid.height));
      for (const [n, p] of Object.entries(D)) { const r = document.querySelector('.ponto--' + n).getBoundingClientRect();
        pior = Math.max(pior, Math.abs(r.left + r.width / 2 - (v.left + v.width * p.x)), Math.abs(r.top + r.height / 2 - (v.top + v.height * p.y))); }
      return { pior, razao: v.width / v.height }; }""")


def fluxo_completo(browser, w, h):
    print(f"\n== {w} x {h} ==")
    erros = []
    ctx, page = nova(browser, w, h, erros)
    respostas = []
    page.on("response", lambda r: respostas.append(r))
    page.goto(BASE)
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(900)
    peso = 0
    for r in respostas:
        try:
            peso += len(r.body())
        except Exception:
            pass
    videos_iniciais = [r.url for r in respostas if r.url.endswith(".mp4")]
    print(f"  peso até a entrada ficar pronta: {peso // 1024} KB, vídeos pré-carregados: {[v.split('/')[-1] for v in videos_iniciais]}")
    confere(peso < 1_700_000, "peso inicial abaixo de 1,7 MB (já com o vídeo da entrada pré-carregado)")
    confere(page.evaluate("document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight"), "sem rolagem na página")
    confere(page.evaluate("document.querySelector('#video-entrada').paused && !document.querySelector('#video-sala').getAttribute('src')"), "nenhum vídeo toca sozinho na entrada")
    confere(dentro(page, "#botao-texugo") and dentro(page, "#entrar-direto") and dentro(page, ".entrada__titulo h1") and dentro(page, ".aro"), "título, barril, texugo e atalho dentro da tela")
    t = page.evaluate("(() => { const r = document.querySelector('#botao-texugo').getBoundingClientRect(); return [r.width, r.height]; })()")
    confere(t[0] >= 48 and t[1] >= 48, f"texugo com área de toque {t[0]:.0f} x {t[1]:.0f}")
    foto(page, f"{w}-1-entrada")

    # teclado: o primeiro Tab cai no texugo
    page.keyboard.press("Tab")
    confere(page.evaluate("document.activeElement.id") == "botao-texugo", "primeiro Tab foca o texugo")

    # toque duplo: uma única reprodução
    page.evaluate("""() => { window.__n = 0; const v = document.querySelector('#video-entrada'); const p = v.play.bind(v); v.play = () => { window.__n++; return p(); };
      window.__luz = null; const c = document.querySelector('#clarao');
      new MutationObserver(() => { if (c.classList.contains('aceso') && window.__luz === null) window.__luz = { t: v.currentTime, d: v.duration, salaOculta: document.querySelector('#sala').hidden }; }).observe(c, { attributes: true }); }""")
    page.evaluate("const b = document.querySelector('#botao-texugo'); b.click(); b.click(); b.click();")
    page.wait_for_timeout(700)
    confere(page.evaluate("window.__n") == 1, "três toques seguidos iniciam o clipe uma vez só")
    confere(page.evaluate("document.querySelector('#video-entrada').currentTime > 0"), "clipe já andando 0,7 s depois do toque")
    confere(page.evaluate("getComputedStyle(document.querySelector('.entrada__rodape')).pointerEvents === 'none' && !document.querySelector('#pular').hidden"), "controles da entrada ocultos e Pular disponível")
    foto(page, f"{w}-2-passagem")
    na_sala(page)
    luz = page.evaluate("window.__luz")
    confere(luz and luz["salaOculta"] and 0.25 <= luz["d"] - luz["t"] <= 0.6, f"luz quente acende nos últimos 0,4 s do clipe (faltavam {luz['d'] - luz['t']:.2f} s)")
    page.wait_for_timeout(1700)
    confere(page.evaluate("getComputedStyle(document.querySelector('#clarao')).opacity") == "0", "luz baixa e revela a sala")
    confere(estado(page)["entrou"] is True, "entrada registrada no aparelho")
    page.wait_for_function("document.querySelector('#video-sala').classList.contains('pronto')", timeout=8000)
    a = alinhado(page)
    confere(a["pior"] < 1.0 and abs(a["razao"] - 9 / 16) < 0.002, f"pontos e mídia no mesmo quadro 9:16 (desvio máximo {a['pior']:.2f} px)")
    for s in (".ponto--mesa", ".ponto--mural", ".ponto--cozinha", ".ponto--sobre", ".doca", "#botao-som"):
        confere(dentro(page, s, 1), f"{s} dentro da tela")
    confere(page.evaluate("[...document.querySelectorAll('.ponto, .doca__item, .topo .botao-redondo')].every(b => { const r = b.getBoundingClientRect(); return r.width >= 48 && r.height >= 48; })"), "pontos, doca e botões com 48 px ou mais")
    confere(page.evaluate("document.querySelector('.ponto__rotulo').getBoundingClientRect().left >= 0 && [...document.querySelectorAll('.ponto__rotulo')].every(r => { const b = r.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth; })"), "rótulos dos pontos sem corte")
    page.wait_for_timeout(2600)
    foto(page, f"{w}-3-sala")

    # bilhete: abre pelo objeto, Esc devolve o foco, sentar
    page.locator(".ponto--mesa").click()
    page.wait_for_selector("#folha-mesa[open]")
    confere("Guardei teu lugar." in page.inner_text("#corpo-mesa") and page.locator("#corpo-mesa .botao--principal").inner_text() == "Sentar à mesa", "bilhete abre com “Guardei teu lugar.” e “Sentar à mesa”")
    confere(page.evaluate("location.hash") == "#mesa", "link direto #mesa")
    page.wait_for_timeout(500)
    foto(page, f"{w}-4-bilhete")
    caixa = page.evaluate("(() => { const r = document.querySelector('#folha-mesa .folha__caixa').getBoundingClientRect(); return { l: r.left, r: innerWidth - r.right, b: innerHeight - r.bottom, t: r.top }; })()")
    if w >= 960:
        confere(abs(caixa["l"] - caixa["r"]) < 2 and caixa["b"] > 20 and caixa["t"] > 20, "painel centralizado no desktop")
    else:
        confere(abs(caixa["b"]) < 1 and caixa["l"] == 0, "painel inferior no celular")
    page.keyboard.press("Escape")
    page.wait_for_timeout(150)
    confere(page.evaluate("!document.querySelector('#folha-mesa').open && document.activeElement.classList.contains('ponto--mesa') && location.hash === ''"), "Esc fecha, limpa o link e devolve o foco ao bilhete")
    page.locator(".doca__item[data-abrir=mesa]").click()
    page.wait_for_selector("#folha-mesa[open]")
    page.go_back()
    page.wait_for_timeout(200)
    confere(page.evaluate("!document.querySelector('#folha-mesa').open"), "voltar do navegador fecha a folha")
    page.locator(".ponto--mesa").click()
    page.locator("#corpo-mesa .botao--principal").click()
    page.wait_for_function("!document.querySelector('#folha-mesa').open")
    page.wait_for_timeout(600)
    confere(page.evaluate("!document.querySelector('.ponto__novo').hidden && !document.querySelector('.doca__novo').hidden") and estado(page)["sentou"], "depois de sentar, o mural sinaliza recado novo")
    confere(dentro(page, ".ponto__novo"), "selo de recado novo sem corte")
    foto(page, f"{w}-5-mesa-antes")

    # mural e recado principal
    page.locator(".ponto--mural").click()
    page.wait_for_selector("#folha-mural[open]")
    page.wait_for_timeout(450)
    foto(page, f"{w}-6-mural")
    page.locator("[data-recado=primeiro-dia]").click()
    txt = page.inner_text("#corpo-mural")
    confere("É meu primeiro dia. Ainda não conheço ninguém por aqui. Alguém pode almoçar comigo?" in txt and "Guardar um lugar" in txt and "Voltar ao mural" in txt, "recado principal com as duas ações")
    confere(page.evaluate("document.querySelector('.ponto__novo').hidden"), "selo some depois de ler")
    page.wait_for_timeout(400)
    foto(page, f"{w}-7-recado")
    page.get_by_role("button", name="Voltar ao mural").last.click()
    confere(page.evaluate("document.activeElement.dataset.recado") == "primeiro-dia", "voltar ao mural devolve o foco ao recado")
    page.locator("[data-recado=primeiro-dia]").click()
    page.get_by_role("button", name="Guardar um lugar").click()
    page.wait_for_function("!document.querySelector('#folha-mural').open")
    page.wait_for_timeout(6600)
    leg = page.inner_text("#legenda")
    confere("Quando tu chegou, alguém guardou teu lugar. Agora foi a tua vez." in leg and "Na Lufa-Lufa, sempre cabe mais um." in leg, "as duas frases da virada aparecem")
    confere(page.evaluate("document.body.classList.contains('lugar-guardado') && getComputedStyle(document.querySelector('#segundo-lugar')).opacity === '1' && getComputedStyle(document.querySelector('.luz-quente')).opacity === '1'"), "segundo lugar na mesa e luz aquecida")
    confere(page.evaluate("document.querySelector('#segundo-lugar').naturalWidth") == 360, "camada do segundo lugar carregada")
    sobre = page.evaluate("""() => { const a = document.querySelector('#segundo-lugar').getBoundingClientRect(); const p = document.querySelector('.ponto--mesa .ponto__brasa').getBoundingClientRect();
      return !(a.right < p.left || a.left > p.right || a.bottom < p.top || a.top > p.bottom); }""")
    confere(not sobre, "segundo lugar não cobre o bilhete")
    confere(dentro(page, "#legenda"), "legenda inteira na tela")
    foto(page, f"{w}-8-virada")
    page.locator("#legenda-fechar").click()
    page.wait_for_timeout(300)
    foto(page, f"{w}-9-mesa-depois")

    # favoritos e pedidos de ajuda
    page.locator(".doca__item[data-abrir=explorar]").click()
    page.wait_for_selector("#folha-explorar[open]")
    confere(page.locator("#folha-explorar .roteiro button").all_inner_texts().__len__() == 5, "Explorar a sala lista Mesa, Mural, Cozinha, Pedidos de ajuda e Sobre")
    page.wait_for_timeout(400)
    foto(page, f"{w}-10-explorar")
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

    # cozinha
    page.locator(".ponto--cozinha").click()
    page.wait_for_selector("#folha-cozinha[open]")
    confere(page.locator(".humor").count() == 5, "livro com cinco escolhas de humor")
    page.wait_for_timeout(400)
    foto(page, f"{w}-11-cozinha")
    page.locator("[data-humor=saudade]").click()
    r = page.inner_text("#folha-cozinha")
    confere("Torta de abóbora" in r and "Ingredientes" in r and "Preparo" in r, "receita com ingredientes e preparo")
    page.get_by_role("button", name="Salvar").click()
    page.wait_for_timeout(300)
    foto(page, f"{w}-12-receita")
    page.get_by_role("button", name="Servir à mesa").click()
    page.wait_for_function("!document.querySelector('#folha-cozinha').open")
    page.wait_for_timeout(1300)
    e = estado(page)
    confere(e["receitasSalvas"] == ["torta-de-abobora"] and e["receitaServida"] == "torta-de-abobora", "receita salva e servida")
    cobre = page.evaluate("""() => { const s = document.querySelector('#servido svg:not([hidden])').getBoundingClientRect(); const v = document.querySelector('[data-palco=sala]').getBoundingClientRect();
      const bx = v.left + v.width * 0.476, by = v.top + v.height * 0.711, mw = v.width * 0.05, mh = v.height * 0.016;
      return { visivel: s.width > 20, cobre: !(s.left > bx + mw || s.right < bx - mw || s.top > by + mh || s.bottom < by - mh) }; }""")
    confere(cobre["visivel"] and not cobre["cobre"], "a escolha aparece na mesa sem cobrir o bilhete")
    foto(page, f"{w}-13-mesa-servida")

    # sobre
    page.locator(".ponto--sobre").click()
    page.wait_for_selector("#folha-sobre[open]")
    s = " ".join(page.text_content("#folha-sobre").split())
    confere("Marcos Dev" in s and "Marca que Ganha Vida" in s and "sites interativos sob medida" in s and "sem vínculo oficial com a HBO ou a Warner Bros." in s, "Sobre apresenta a Marcos Dev e o aviso de conceito de fã")
    confere(page.get_attribute("#contato", "href").startswith("https://wa.me/5551980109047?text="), "contato oficial no botão")
    page.wait_for_timeout(400)
    foto(page, f"{w}-14-sobre")
    confere(page.evaluate("""() => [...document.querySelectorAll('dialog[open] button, dialog[open] a')].filter(b => b.offsetParent).every(b => { const r = b.getBoundingClientRect(); return r.height >= 48 || r.width >= 48 && r.height >= 44; })"""), "controles do painel com 48 px")
    # foco preso no dialog
    for _ in range(14):
        page.keyboard.press("Tab")
    confere(page.evaluate("!!document.activeElement.closest('#folha-sobre')"), "Tab não escapa do painel aberto")
    page.locator("#chave-parada").click()
    confere(page.evaluate("document.querySelector('#video-sala').paused && !document.querySelector('#video-sala').classList.contains('pronto')") and estado(page)["prefs"]["cenaParada"], "“Cena parada” pausa o vídeo e mostra o pôster")
    page.locator("#chave-parada").click()
    page.keyboard.press("Escape")
    page.wait_for_timeout(300)

    # retorno no mesmo dia
    page.reload()
    page.wait_for_timeout(700)
    confere(page.evaluate("!document.querySelector('#sala').hidden && document.querySelector('#entrada').hidden && document.body.classList.contains('lugar-guardado')"), "na volta, entra direto na sala com a mesa como ficou")
    page.locator(".ponto--mesa").click()
    confere("Obrigado por guardar meu lugar." in page.inner_text("#corpo-mesa"), "retorno no mesmo dia")
    page.wait_for_timeout(400)
    foto(page, f"{w}-15-retorno")
    for dias, frase in ((1, "Obrigado por ontem. Hoje eu guardei teu lugar."), (5, "Que bom que tu voltou. Guardei teu lugar.")):
        quando = (date.today() - timedelta(days=dias)).isoformat()
        page.evaluate("d => { const e = JSON.parse(localStorage.getItem('lufa-lufa:v1')); e.lugarGuardadoEm = d; localStorage.setItem('lufa-lufa:v1', JSON.stringify(e)); }", quando)
        page.goto(BASE + "#mesa")
        page.reload()
        page.wait_for_selector("#folha-mesa[open]")
        confere(frase in page.inner_text("#corpo-mesa"), f"retorno {dias} dia(s) depois, por link direto")
    page.keyboard.press("Escape")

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
    foto(page, f"{w}-16-confirmar")
    page.locator("#confirmar-nao").click()
    confere(estado(page)["lugarGuardado"] is True, "“Manter tudo” não apaga")
    page.locator("#recomecar").click()
    page.locator("#confirmar-sim").click()
    page.wait_for_timeout(400)
    e = estado(page)
    confere(page.evaluate("!document.querySelector('#entrada').hidden && !document.body.classList.contains('lugar-guardado')") and not e["entrou"] and not e["sentou"] and e["favoritos"] == [] and e["receitaServida"] is None, "reinício confirmado apaga tudo e volta ao barril")

    confere(not erros, "console e rede sem erros" + (": " + " | ".join(erros[:4]) if erros else ""))
    ctx.close()


def laco_do_video(browser):
    print("\n== emenda do loop (390 x 844) ==")
    erros = []
    ctx, page = nova(browser, 390, 844, erros)
    page.goto(BASE)
    page.locator("#entrar-direto").click()
    na_sala(page)
    page.wait_for_function("document.querySelector('#video-sala').classList.contains('pronto')", timeout=8000)
    page.evaluate("""() => { const v = document.querySelector('#video-sala'); window.__volta = { voltas: 0, parou: 0, max: 0 }; let ant = v.currentTime;
      setInterval(() => { const t = v.currentTime; if (t < ant - 1) window.__volta.voltas++; if (v.paused) window.__volta.parou++; window.__volta.max = Math.max(window.__volta.max, t); ant = t; }, 50); }""")
    page.wait_for_timeout(11500)
    v = page.evaluate("window.__volta")
    confere(v["voltas"] >= 2 and v["parou"] == 0, f"vídeo da sala repete sem parar ({v['voltas']} voltas em 11,5 s)")
    page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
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
        dt = time.time() - t0
        confere(True, f"chega à sala em {dt:.1f} s")
    except Exception:
        confere(False, "chega à sala")
        ctx.close()
        return
    page.wait_for_timeout(1600)
    confere(page.evaluate("getComputedStyle(document.querySelector('#clarao')).opacity") == "0", "sem tela presa na luz")
    # as ações continuam valendo
    page.locator(".ponto--mesa").click()
    page.locator("#corpo-mesa .botao--principal").click()
    page.wait_for_function("!document.querySelector('#folha-mesa').open")
    page.locator(".ponto--mural").click()
    page.locator("[data-recado=primeiro-dia]").click()
    page.get_by_role("button", name="Guardar um lugar").click()
    page.wait_for_function("document.body.classList.contains('lugar-guardado')")
    confere(True, "sentar e guardar um lugar funcionam")
    if verificar:
        verificar(page, erros)
    ctx.close()


def main():
    servidor = subprocess.Popen(["node", str(PROJETO / "tests" / "servidor.js"), str(PORTA)], stdout=subprocess.DEVNULL)
    time.sleep(0.8)
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel="chrome")
            for w, h in TELAS:
                fluxo_completo(browser, w, h)
            laco_do_video(browser)

            def sem_video(page, erros):
                confere(page.evaluate("!document.querySelector('#video-entrada').getAttribute('src') && !document.querySelector('#video-sala').getAttribute('src')"), "nenhum vídeo é baixado")
                page.wait_for_timeout(300)
                confere("sempre cabe mais um" in page.inner_text("#legenda").lower(), "frases da virada aparecem sem animação")
                foto(page, "390-movimento-reduzido")
            cenario(browser, "movimento reduzido", verificar=sem_video, reduced_motion="reduce")

            cenario(browser, "vídeo da entrada não carrega (404)", preparar=lambda c, p: c.route("**/entrada-barril-*.mp4", lambda r: r.fulfill(status=404, body="")))
            cenario(browser, "vídeo da entrada trava sem resposta", preparar=lambda c, p: c.route("**/entrada-barril-*.mp4", lambda r: None), limite=6000)
            cenario(browser, "reprodução bloqueada pelo navegador", preparar=lambda c, p: p.add_init_script("HTMLMediaElement.prototype.play = function () { return Promise.reject(new DOMException('bloqueado', 'NotAllowedError')); };"))
            cenario(browser, "vídeo da sala não carrega: fica o pôster", preparar=lambda c, p: c.route("**/sala-comunal-*.mp4", lambda r: r.fulfill(status=404, body="")),
                    verificar=lambda page, erros: confere(page.evaluate("!document.querySelector('#video-sala').classList.contains('pronto') && document.querySelector('[data-palco=sala] img').naturalWidth > 0"), "pôster visível no lugar do vídeo"))
            cenario(browser, "Entrar sem animação", clicar="#entrar-direto", verificar=lambda page, erros: confere(page.evaluate("document.querySelector('#video-entrada').currentTime") == 0, "o clipe da entrada não toca"))

            def sem_storage(page, erros):
                page.locator("#legenda-fechar").click()
                page.locator(".doca__item[data-abrir=sobre]").click()
                confere("Este navegador não deixou salvar" in page.inner_text("#folha-sobre"), "avisa que a visita vale só até fechar a página")
            cenario(browser, "localStorage bloqueado: segue em memória",
                    preparar=lambda c, p: p.add_init_script("Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('negado', 'SecurityError'); } });"), verificar=sem_storage)

            def pular(page, erros):
                pass
            print("\n== Pular durante o clipe ==")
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

            print("\n== CSP ativa, sem contorno (390 x 844) ==")
            erros = []
            ctx, page = nova(browser, 390, 844, erros, bypass_csp=False)
            page.goto(BASE)
            page.wait_for_timeout(600)
            page.locator("#botao-texugo").click()
            page.wait_for_timeout(7200)
            confere(page.evaluate("!document.querySelector('#sala').hidden && document.querySelector('#video-sala').classList.contains('pronto')"), "entrada, transição e vídeo da sala funcionam com a CSP")
            page.locator(".ponto--mesa").click()
            page.locator("#corpo-mesa .botao--principal").click()
            page.wait_for_timeout(500)
            page.locator(".ponto--cozinha").click()
            page.locator("[data-humor=calma]").click()
            page.get_by_role("button", name="Servir à mesa").click()
            page.wait_for_timeout(600)
            page.locator("#botao-som").click()
            page.wait_for_timeout(400)
            confere(page.evaluate("document.querySelector('#botao-som').getAttribute('aria-pressed')") == "true", "som ambiente liga pelo botão")
            confere(page.evaluate("getComputedStyle(document.querySelector('.ponto--mesa')).left !== 'auto' && document.querySelector('[data-palco=sala]').style.width !== ''"), "posições aplicadas sem estilo em linha bloqueado")
            confere(not erros, "nenhuma violação de CSP nem erro de console" + (": " + " | ".join(erros[:3]) if erros else ""))
            ctx.close()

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
            for _ in range(10):
                page.keyboard.press("Tab")
                ordem.append(page.evaluate("document.activeElement.dataset.abrir || document.activeElement.id"))
            confere(ordem[:9] == ["mesa", "mural", "cozinha", "sobre", "mesa", "mural", "explorar", "cozinha", "sobre"], f"ordem de foco: bilhete, mural, cozinha, texugo e depois a doca ({ordem[:9]})")
            page.locator(".ponto--mesa").focus()
            page.keyboard.press("Enter")
            page.wait_for_selector("#folha-mesa[open]")
            page.keyboard.press("Tab")
            page.keyboard.press("Tab")
            foco = page.evaluate("(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle + ' ' + s.outlineWidth; })()")
            confere(foco == "solid 3px", f"foco visível no painel ({foco})")
            foto(page, "1440-foco-teclado")
            ctx.close()
    finally:
        servidor.terminate()
    print(f"\n{len(feitos)} verificações passaram, {len(falhas)} falharam.")
    for f in falhas:
        print("  FALHA:", f)
    sys.exit(1 if falhas else 0)


if __name__ == "__main__":
    main()
