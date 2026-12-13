// Ícones de linha desenhados para a ficha (64 × 64). [traço principal, traço dourado]
window.Icones = (function () {
  const GOTA = "M32 10C42 24 48 31 48 39a16 16 0 0 1-32 0c0-8 6-15 16-29z";
  const DESENHOS = {
    alergia: ["M32 27C24 20 26 10 32 10s8 10 0 17M37 32C44 24 54 26 54 32s-10 8-17 0M32 37C40 44 38 54 32 54s-8-10 0-17M27 32C20 40 10 38 10 32s10-8 17 0", "M32 28a4 4 0 1 0 .01 0z"],
    aspirina: ["M32 14a18 18 0 1 0 .01 0z", "M21 32h22"],
    remedios: ["M19 45a10 10 0 0 1 0-14L31 19a10 10 0 0 1 14 14L33 45a10 10 0 0 1-14 0z", "M25 25l14 14"],
    coracao: ["M32 52C14 40 10 30 12 22c2-8 14-10 20 0 6-10 18-8 20 0 2 8-2 18-20 30z", "M20 30h6l3-6 5 12 3-6h7"],
    hipertensao: ["M12 46a20 20 0 1 1 40 0M14 34l4 2M32 26v-1M50 34l-4 2", "M32 46l9-15"],
    diabetes: [GOTA, "M25 39h14M32 32v14"],
    anemia: [GOTA, "M17 42c5-4 10 4 15 0s10-4 15 0"],
    hemofilia: ["M26 12c8 11 13 17 13 24a13 13 0 0 1-26 0c0-7 5-13 13-24z", "M48 34c4 6 7 9 7 13a7 7 0 0 1-14 0c0-4 3-7 7-13z"],
    cancer: ["M22 54L40 22c3-6-1-12-8-12s-11 6-8 12l18 32", "M14 26a20 20 0 0 0 2 18M50 26a20 20 0 0 1-2 18"],
    gravidez: ["M28 8a6 6 0 1 0 .01 0zM25 25c-7 6-7 20-5 31M30 25c6 4 17 8 17 18 0 7-7 9-13 9v5", "M37 45c-5-3-6-6-5-8s4-2 5 0c1-2 4-2 5 0s0 5-5 8z"],
    depressao: ["M20 42a9 9 0 0 1 0-18 13 13 0 0 1 25-2 10 10 0 0 1 1 20z", "M24 48v4M32 48v8M40 48v4"],
    queloide: ["M8 40c8 0 10-2 14-8 3-5 17-5 20 0 4 6 6 8 14 8", "M10 50h44M28 36h8"],
    pele: ["M8 22c8-5 16 5 24 0s16 5 24 0M8 34c8-5 16 5 24 0s16 5 24 0", "M8 46c8-5 16 5 24 0s16 5 24 0"],
    tatuagem: ["M32 10l6 14 15 1-12 10 4 15-13-8-13 8 4-15-12-10 15-1z", "M32 28a4 4 0 1 0 .01 0z"],
    produto: ["M24 10h16M27 10v12l-9 22a6 6 0 0 0 6 8h16a6 6 0 0 0 6-8l-9-22V10", "M21 40c4-3 8 3 12 0s6-2 9 0"],
    infecciosa: ["M32 20a12 12 0 1 0 .01 0z", "M32 20v-8M32 44v8M20 32h-8M44 32h8M23.5 23.5L18 18M40.5 40.5L46 46M40.5 23.5L46 18M23.5 40.5L18 46"],
    substancias: ["M20 10h24l-2 14a10 10 0 0 1-20 0zM32 34v18M22 52h20", "M21 19h22"],
    observacao: ["M12 14h40v28H30L20 52V42h-8z", "M20 24h24M20 32h14"],
    endereco: ["M32 54C20 40 15 33 15 26a17 17 0 0 1 34 0c0 7-5 14-17 28z", "M32 20a6 6 0 1 0 .01 0z"],
    imagem: ["M10 20h10l4-6h16l4 6h10v30H10z", "M32 26a9 9 0 1 0 .01 0z"],
  };
  const NS = "http://www.w3.org/2000/svg";

  function svg(caixa, tracos, classe) {
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", caixa);
    s.setAttribute("class", classe);
    s.setAttribute("aria-hidden", "true");
    tracos.forEach((d, i) => {
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", d);
      p.setAttribute("pathLength", "1");
      if (i) p.setAttribute("class", "dourado");
      s.append(p);
    });
    return s;
  }

  // Botão com um pedaço de pele e as estrias na cor escolhida. Usado na ficha e na página inicial.
  const ESTRIAS = ["M9 14Q1.9 29 6 44Q7.1 29 9 14z", "M19 5Q10.6 23 17 41Q17.4 23 19 5z", "M21 45Q17 52.5 19 60Q21 52.5 21 45z", "M30 13Q21.9 33 29 53Q29.1 33 30 13z", "M41 4Q35.2 19 41 34Q40.8 19 41 4z", "M43 36Q37.9 47.5 42 59Q43.1 47.5 43 36z", "M53 15Q47.3 32 54 49Q53.7 32 53 15z"];
  function amostra(cor, aoTocar) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `cor cor-${cor.id}`;
    b.dataset.cor = cor.id;
    const pele = document.createElement("span");
    pele.className = "cor-pele";
    pele.append(svg("0 0 64 64", ESTRIAS, "cor-tracos"));
    b.append(pele, cor.nome);
    b.addEventListener("click", aoTocar);
    return b;
  }

  return {
    svg,
    amostra,
    icone: (id) => svg("0 0 64 64", DESENHOS[id] || [], "icone"),
    visto: () => svg("0 0 24 24", ["M5 12.5l4.5 4.5L19 7.5"], "visto"),
    nomes: Object.keys(DESENHOS),
  };
})();
