// Manequim na página inicial. O que for marcado aqui vai para a ficha pelo sessionStorage desta aba; nada é enviado.
(function () {
  const CHAVE = "priscila-ficha";
  const { rascunhoCom, fichaComecada } = window.Logica;
  const $ = (s, b = document) => b.querySelector(s);
  const cena = $("[data-cena]"), quadro = $("[data-cena] canvas"), etiqueta = $("[data-etiqueta]"), marcados = $("[data-marcados]"), cores = $("[data-cores]");
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let boneco = null, montando = false, some = 0;

  const ler = () => { try { return JSON.parse(sessionStorage.getItem(CHAVE)) || {}; } catch { return {}; } };
  const locais = () => (ler().respostas || {}).locais || [];
  const escolhidas = () => (ler().respostas || {}).cores || [];
  const guardar = (mudanca) => { try { sessionStorage.setItem(CHAVE, JSON.stringify(rascunhoCom(ler(), mudanca))); return true; } catch { return false; } };

  function nomearLinks() {
    const texto = fichaComecada(ler()) ? "Continuar minha ficha" : "Preencher minha ficha";
    document.querySelectorAll("[data-ficha]").forEach((a) => { a.textContent = texto; });
  }
  function contar() {
    const L = window.FormularioLogica;
    if (!L) return;
    const nomes = L.gruposLocais(locais()).map((g) => g.texto);
    const tons = L.coresMarcadas({ cores: escolhidas() }).map((c) => c.plural);
    marcados.textContent = nomes.length ? `Na sua ficha: ${nomes.join("; ")}${tons.length ? ". Estrias " + tons.join(", ") : ""}.` : "";
    cores.classList.toggle("aberta", nomes.length > 0);
    cores.inert = !nomes.length;
    cores.querySelectorAll("[data-cor]").forEach((b) => b.setAttribute("aria-pressed", String(escolhidas().includes(b.dataset.cor))));
  }

  const trazer = (src) => new Promise((pronto, falhou) => {
    const s = Object.assign(document.createElement("script"), { src });
    s.onload = pronto;
    s.onerror = falhou;
    document.head.append(s);
  });

  function tocar(id, ponto, x, y) {
    const L = window.FormularioLogica;
    const novos = L.alternarLocal(locais(), id), ligou = novos.includes(id);
    if (!guardar({ locais: novos, locaisDepois: false })) return;
    boneco.marcar(novos, ponto);
    contar();
    etiqueta.textContent = ligou ? L.gruposLocais([id])[0].texto : "Desmarcado";
    const meia = etiqueta.offsetWidth / 2 + 6;
    etiqueta.style.left = Math.min(cena.clientWidth - meia, Math.max(meia, x)) + "px";
    etiqueta.style.top = Math.max(44, y - 26) + "px";
    etiqueta.classList.add("aparece");
    clearTimeout(some);
    some = setTimeout(() => etiqueta.classList.remove("aparece"), 1300);
  }

  const semCena = () => { cena.hidden = true; $("#ficha").classList.add("sem-cena"); };
  async function montar() {
    if (boneco || montando) return;
    montando = true;
    try {
      await Promise.all(["formulario-logica", "icones", "manequim", "manequim-malha"].map((n) => trazer("scripts/" + n + ".js")));
      boneco = window.Manequim.criar({ canvas: quadro, malha: window.Manequim.abrirMalha(window.ManequimMalha), calmo, marcados: locais(), aoTocar: tocar, aoFalhar: semCena });
      if (!boneco) return semCena();
      cena.classList.remove("carregando");
      $(".cores", cores).append(...window.FormularioLogica.CORES.map((c) => window.Icones.amostra(c, () => {
        if (guardar({ cores: window.FormularioLogica.alternarLocal(escolhidas(), c.id), coresDepois: false })) contar();
      })));
      contar();
    } catch { semCena(); }
  }
  document.querySelectorAll("[data-giro]").forEach((b) => b.addEventListener("click", () => { if (boneco) boneco.girarPara(b.dataset.giro === "costas" ? Math.PI : 0); }));

  // Só baixa o 3D quando a pessoa está chegando perto dele.
  new IntersectionObserver((itens, vigia) => {
    if (!itens.some((i) => i.isIntersecting)) return;
    vigia.disconnect();
    montar();
  }, { rootMargin: "500px 0px" }).observe(cena);

  // Voltou da ficha pelo botão do navegador: a página vem da memória e precisa se atualizar.
  addEventListener("pageshow", () => { nomearLinks(); contar(); if (boneco) boneco.marcar(locais()); });
})();
