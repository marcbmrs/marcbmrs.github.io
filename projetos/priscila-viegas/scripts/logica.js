// Regras puras do site: perguntas, mensagem e link do WhatsApp. Sem acesso à página.
(function (raiz, fabrica) {
  const api = fabrica();
  if (typeof module === "object" && module.exports) module.exports = api;
  else raiz.Logica = api;
})(typeof self !== "undefined" ? self : this, function () {
  const WHATSAPP = "5551996501806";

  const PERGUNTAS = {
    marca: {
      titulo: "O que você quer cuidar?",
      opcoes: [
        { id: "estrias", rotulo: "Estrias" },
        { id: "cicatriz", rotulo: "Uma cicatriz" },
        { id: "ambas", rotulo: "Estrias e cicatriz" },
        { id: "nao-sei", rotulo: "Ainda não sei dizer" },
      ],
    },
    cor: {
      titulo: "Como estão as estrias hoje?",
      opcoes: [
        { id: "recente", rotulo: "Avermelhadas, arroxeadas ou escuras", frase: "avermelhadas, arroxeadas ou escuras" },
        { id: "antiga", rotulo: "Mais claras que a pele", frase: "mais claras que a pele" },
        { id: "mistura", rotulo: "Tenho dos dois tipos", frase: "umas mais claras e outras mais escuras que a pele" },
        { id: "nao-sei", rotulo: "Não sei dizer" },
      ],
    },
    origem: {
      titulo: "De onde veio a cicatriz?",
      opcoes: [
        { id: "cirurgia", rotulo: "De uma cirurgia", frase: "de uma cirurgia" },
        { id: "acne", rotulo: "De acne", frase: "de acne" },
        { id: "machucado", rotulo: "De um machucado", frase: "de um machucado" },
        { id: "conto-depois", rotulo: "Prefiro contar na conversa" },
      ],
    },
    regiao: {
      titulo: "Em que parte do corpo?",
      ajuda: "Pode marcar mais de uma. Se preferir, deixe em branco.",
      varias: true,
      opcoes: [
        { id: "barriga", rotulo: "Barriga", frase: "na barriga" },
        { id: "seios", rotulo: "Seios", frase: "nos seios" },
        { id: "flanco", rotulo: "Flanco e glúteos", frase: "no flanco e glúteos" },
        { id: "coxas", rotulo: "Coxas", frase: "nas coxas" },
        { id: "costas", rotulo: "Costas", frase: "nas costas" },
        { id: "bracos", rotulo: "Braços", frase: "nos braços" },
        { id: "rosto", rotulo: "Rosto", frase: "no rosto" },
        { id: "outra", rotulo: "Outra parte", frase: "em outra parte do corpo" },
      ],
    },
  };

  function caminho(respostas) {
    const passos = ["marca"];
    if (respostas.marca === "estrias" || respostas.marca === "ambas") passos.push("cor");
    if (respostas.marca === "cicatriz") passos.push("origem");
    passos.push("regiao", "mensagem");
    return passos;
  }

  function frase(pergunta, id) {
    const opcao = PERGUNTAS[pergunta].opcoes.find((o) => o.id === id);
    return (opcao && opcao.frase) || "";
  }

  function juntar(partes) {
    if (partes.length < 2) return partes.join("");
    return partes.slice(0, -1).join(", ") + " e " + partes[partes.length - 1];
  }

  function montarMensagem(respostas) {
    const r = respostas || {};
    const passos = caminho(r);
    const assuntos = { estrias: "estrias", cicatriz: "uma cicatriz", ambas: "estrias e cicatriz", "nao-sei": "uma marca na pele" };
    let assunto = assuntos[r.marca] || "estrias e cicatrizes";
    if (passos.includes("origem") && frase("origem", r.origem)) assunto += " " + frase("origem", r.origem);
    const onde = juntar(PERGUNTAS.regiao.opcoes.filter((o) => (r.regiao || []).includes(o.id)).map((o) => o.frase));
    const partes = ["Olá, Priscila! Vim pelo seu site e quero agendar uma avaliação para " + assunto + (onde ? " " + onde : "") + "."];
    if (passos.includes("cor") && frase("cor", r.cor)) partes.push("As estrias estão " + frase("cor", r.cor) + ".");
    partes.push("Quais dias você tem?");
    return partes.join(" ");
  }

  function linkWhatsApp(mensagem) {
    return "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(mensagem);
  }

  // Leva para a ficha o que foi marcado no site, sem mexer no que já foi respondido lá.
  function rascunhoCom(salvo, mudanca) {
    const s = salvo || {};
    return { passo: s.passo || 0, respostas: { ...s.respostas, ...mudanca } };
  }
  const fichaComecada = (salvo) => Boolean(salvo && salvo.passo > 0);

  function faseDaEstria(valor) {
    return Number(valor) < 50 ? "recente" : "antiga";
  }

  return { WHATSAPP, PERGUNTAS, caminho, montarMensagem, linkWhatsApp, rascunhoCom, fichaComecada, faseDaEstria };
});
