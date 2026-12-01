/* Regras puras da página inicial. Sem DOM, para poderem ser testadas com `node --test`. */
(function (root) {
  const WHATSAPP = "5551980109047";

  function whatsappUrl(message) {
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
  }

  /* Remove caracteres de controle e espaços repetidos; limita ao tamanho do campo. */
  function cleanName(value, max = 26) {
    return String(value || "")
      .replace(/[\u0000-\u001f\u007f]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, max)
      .trim();
  }

  function previewMessage(name, nicheLabel) {
    const clean = cleanName(name);
    const who = clean ? `Meu negócio é ${clean} (${nicheLabel}).` : `Meu negócio é do ramo: ${nicheLabel}.`;
    return `Oi, Marcos! Vi a prévia no seu site e quero conversar sobre um site para o meu negócio.\n\n${who}`;
  }

  /* answers: lista de true (sim), false (não). Retorna o que ainda merece atenção. */
  function checkResult(questions, answers) {
    const pending = questions.filter((_, index) => answers[index] === false);
    let title = "Sua base parece bem resolvida.";
    if (pending.length === 1) title = "Você tem 1 ponto para olhar com calma.";
    if (pending.length > 1) title = `Você tem ${pending.length} pontos para olhar com calma.`;
    return { pending, title };
  }

  function checkMessage(pending) {
    const list = pending.length
      ? `\n\nNo teste rápido marquei:\n${pending.map((item) => `- ${item.fix}`).join("\n")}`
      : "";
    return `Quero minha Primeira Impressão Digital.\n\nMeu site ou Instagram: _____\nMeu negócio é: _____${list}`;
  }

  /* Só devolve número quando a medição é válida. Nunca estima. */
  function formatSeconds(ms) {
    if (!Number.isFinite(ms) || ms <= 0) return null;
    return `${(Math.max(ms, 50) / 1000).toFixed(ms < 995 ? 2 : 1).replace(".", ",")} s`;
  }

  function revealedAnswers(percent, thresholds) {
    return thresholds.map((threshold) => percent >= threshold);
  }

  /* Cena "site por dentro": poses por passo, interpoladas para seguir o dedo. */
  const LAYERS = ["base", "photo", "head", "serv", "proof", "wa"];
  const ACTIVE = [null, "photo", "head", "serv", "proof", "wa", "base", null];
  function scenePose(step) {
    const focus = ACTIVE[step];
    const open = focus !== null;
    const plane = open ? { y: 6, rx: 42, rz: -30 + step * 3, s: 0.84 } : { y: 0, rx: 0, rz: 0, s: 1 };
    const layers = {};
    LAYERS.forEach((id, i) => {
      if (!open) layers[id] = { z: i * 0.05, s: 1, o: 1 };
      else if (focus === "base") layers[id] = id === "base" ? { z: 0, s: 1, o: 1 } : { z: 20 + i * 2, s: 1, o: 0.13 };
      else if (id === focus) layers[id] = { z: 22, s: 1.1, o: 1 };
      else layers[id] = { z: i * 2, s: 1, o: id === "base" ? 1 : id === "photo" && focus === "head" ? 0.95 : 0.5 };
    });
    return { plane, layers, code: focus === "base" ? 1 : 0 };
  }
  function sceneAt(p) {
    const max = ACTIVE.length - 1;
    const x = Math.max(0, Math.min(Number(p) || 0, max));
    const a = scenePose(Math.floor(x)), b = scenePose(Math.min(Math.floor(x) + 1, max));
    const f = x - Math.floor(x), t = f * f * (3 - 2 * f);
    const mix = (u, v) => Object.fromEntries(Object.keys(u).map((k) => [k, +(u[k] + (v[k] - u[k]) * t).toFixed(3)]));
    return {
      plane: mix(a.plane, b.plane),
      layers: Object.fromEntries(LAYERS.map((id) => [id, mix(a.layers[id], b.layers[id])])),
      code: +(a.code + (b.code - a.code) * t).toFixed(3),
    };
  }

  const api = { LAYERS, sceneAt, WHATSAPP, whatsappUrl, cleanName, previewMessage, checkResult, checkMessage, formatSeconds, revealedAnswers };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.HomeLogic = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
