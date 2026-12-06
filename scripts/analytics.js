/* Google Analytics 4 com consentimento.
 * O Analytics só carrega depois que o visitante aceita no aviso.
 * Para ativar: preencher GA_ID com o ID de medição (formato G-XXXXXXXXXX).
 * Com GA_ID vazio, este arquivo não faz nada.
 */
(function (root) {
  "use strict";

  var GA_ID = "G-1G903STXEL";
  var KEY = "md-analytics-consent";

  function isValidId(id) {
    return typeof id === "string" && /^G-[A-Z0-9]{4,}$/.test(id);
  }

  // "granted" | "denied" | null (ainda não respondeu)
  function readConsent(storage) {
    try {
      var v = storage.getItem(KEY);
      return v === "granted" || v === "denied" ? v : null;
    } catch (e) {
      return null;
    }
  }

  function decide(id, consent) {
    if (!isValidId(id)) return "off";
    if (consent === "granted") return "load";
    if (consent === "denied") return "off";
    return "ask";
  }

  var api = { isValidId: isValidId, readConsent: readConsent, decide: decide, KEY: KEY };
  if (typeof module === "object" && module.exports) {
    module.exports = api;
    return;
  }

  var doc = root.document;

  function load() {
    var s = doc.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    doc.head.appendChild(s);
    root.dataLayer = root.dataLayer || [];
    root.gtag = function () { root.dataLayer.push(arguments); };
    root.gtag("js", new Date());
    root.gtag("config", GA_ID, { anonymize_ip: true });
  }

  function save(value) {
    try { root.localStorage.setItem(KEY, value); } catch (e) { /* sem armazenamento: pergunta de novo na próxima visita */ }
  }

  function ask() {
    var box = doc.createElement("div");
    box.setAttribute("role", "region");
    box.setAttribute("aria-label", "Aviso de medição de visitas");
    box.style.cssText = "position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:560px;margin:0 auto;" +
      "padding:18px 20px;border-radius:16px;background:#0B1F3A;color:#F8FAFC;box-shadow:0 12px 40px rgba(0,0,0,.35);" +
      "font:500 15px/1.5 Inter,system-ui,sans-serif;display:flex;flex-wrap:wrap;gap:12px;align-items:center";
    var p = doc.createElement("p");
    p.style.cssText = "margin:0;flex:1 1 260px";
    p.textContent = "Posso contar as visitas deste site com o Google Analytics? Ele usa cookies e não identifica você pelo nome.";
    var yes = doc.createElement("button");
    yes.type = "button";
    yes.textContent = "Aceitar";
    yes.style.cssText = "cursor:pointer;border:0;border-radius:999px;padding:10px 18px;background:#14B8A6;color:#062A26;font:700 15px Inter,system-ui,sans-serif";
    var no = doc.createElement("button");
    no.type = "button";
    no.textContent = "Recusar";
    no.style.cssText = "cursor:pointer;border:2px solid rgba(248,250,252,.5);border-radius:999px;padding:8px 16px;background:transparent;color:#F8FAFC;font:700 15px Inter,system-ui,sans-serif";
    yes.addEventListener("click", function () { save("granted"); box.remove(); load(); });
    no.addEventListener("click", function () { save("denied"); box.remove(); });
    box.appendChild(p);
    box.appendChild(yes);
    box.appendChild(no);
    doc.body.appendChild(box);
  }

  function start() {
    var d = decide(GA_ID, readConsent(root.localStorage));
    if (d === "load") load();
    else if (d === "ask") ask();
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", start);
  else start();
})(typeof window !== "undefined" ? window : this);
