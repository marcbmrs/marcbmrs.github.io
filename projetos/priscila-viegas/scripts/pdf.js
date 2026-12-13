// Gerador de PDF mínimo, sem biblioteca: roda no aparelho da cliente e nada sai dele.
// Recebe blocos de conteúdo e devolve os bytes do arquivo.
(function (raiz, fabrica) {
  const api = fabrica();
  if (typeof module === "object" && module.exports) module.exports = api;
  else raiz.Pdf = api;
})(typeof self !== "undefined" ? self : this, function () {
  const LARGURA = 595, ALTURA = 842, MARGEM = 56, RODAPE = 60;
  const UTIL = LARGURA - MARGEM * 2;
  const CAFE = "0.353 0.243 0.212", DOURADO = "0.663 0.549 0.373";

  // Larguras da Helvetica (caracteres 32 a 126), em milésimos do corpo.
  const HELVETICA = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
  const CP1252 = { "€": 0x80, "…": 0x85, "‘": 0x91, "’": 0x92, "“": 0x93, "”": 0x94, "•": 0x95, "–": 0x96, "—": 0x97 };

  function codificar(texto) {
    return [...String(texto).normalize("NFC")].map((c) => {
      if (CP1252[c]) return String.fromCharCode(CP1252[c]);
      const n = c.codePointAt(0);
      if (n < 32) return " ";
      return n < 127 || (n >= 160 && n <= 255) ? c : "?";
    }).join("");
  }

  const escapar = (t) => codificar(t).replace(/[\\()]/g, "\\$&");

  function medir(texto, corpo, negrito) {
    let soma = 0;
    for (const c of String(texto).normalize("NFD")) {
      const n = c.codePointAt(0);
      if (n >= 0x300 && n <= 0x36f) continue;
      soma += n >= 32 && n <= 126 ? HELVETICA[n - 32] : 1000;
    }
    return (soma * corpo * (negrito ? 1.08 : 1)) / 1000;
  }

  function quebrar(texto, corpo, negrito, largura) {
    const linhas = [];
    for (const paragrafo of String(texto).split(/\r?\n/)) {
      let linha = "";
      for (let palavra of paragrafo.split(/\s+/).filter(Boolean)) {
        while (medir(palavra, corpo, negrito) > largura) {
          let corte = palavra.length;
          while (medir(palavra.slice(0, corte), corpo, negrito) > largura) corte--;
          if (linha) { linhas.push(linha); linha = ""; }
          linhas.push(palavra.slice(0, corte));
          palavra = palavra.slice(corte);
        }
        const teste = linha ? linha + " " + palavra : palavra;
        if (medir(teste, corpo, negrito) > largura) { linhas.push(linha); linha = palavra; }
        else linha = teste;
      }
      linhas.push(linha);
    }
    return linhas;
  }

  const n = (v) => (Math.round(v * 100) / 100).toString();

  function criarPdf({ titulo, subtitulo, blocos }) {
    const paginas = [], figuras = [];
    let comandos, y;
    const novaPagina = () => { comandos = []; paginas.push(comandos); y = ALTURA - MARGEM; };
    const garantir = (altura) => { if (y - altura < RODAPE) novaPagina(); };
    const escrever = (texto, x, fonte, corpo) =>
      comandos.push(`BT ${CAFE} rg /${fonte} ${corpo} Tf ${n(x)} ${n(y)} Td (${escapar(texto)}) Tj ET`);

    function paragrafo(texto, fonte, corpo, entrelinha, recuo = 0) {
      for (const linha of quebrar(texto, corpo, fonte === "F2", UTIL - recuo)) {
        garantir(entrelinha);
        y -= entrelinha;
        escrever(linha, MARGEM + recuo, fonte, corpo);
      }
    }

    function assinatura(b) {
      const altura = 92;
      garantir(altura + 66);
      y -= altura + 10;
      if (b.tracos && b.tracos.length) {
        const escala = Math.min(250 / b.largura, altura / b.altura);
        comandos.push(`q ${CAFE} RG 1.4 w 1 J 1 j`);
        for (const traco of b.tracos) {
          const p = traco.map(([px, py]) => [MARGEM + px * escala, y + (b.altura - py) * escala]);
          if (p.length === 1) p.push([p[0][0] + 0.6, p[0][1]]);
          comandos.push(p.map(([a, c], i) => `${n(a)} ${n(c)} ${i ? "l" : "m"}`).join(" ") + " S");
        }
        comandos.push("Q");
      } else {
        y += 8;
        escrever(b.digitada || "", MARGEM, "F4", 24);
        y -= 8;
      }
      comandos.push(`q ${CAFE} RG 0.7 w ${MARGEM} ${n(y - 4)} m ${MARGEM + 260} ${n(y - 4)} l S Q`);
      y -= 6;
      for (const linha of b.legenda) paragrafo(linha, "F1", 9.5, 14);
    }

    // Imagem JPEG (texto binário), com uma legenda centrada embaixo de cada parte.
    function figura(b) {
      const altura = 250, largura = (b.largura / b.altura) * altura;
      garantir(altura + 26);
      y -= altura + 4;
      figuras.push(b);
      const x = (LARGURA - largura) / 2;
      comandos.push(`q ${n(largura)} 0 0 ${altura} ${n(x)} ${n(y)} cm /Im${figuras.length} Do Q`);
      y -= 12;
      const parte = largura / b.legendas.length;
      b.legendas.forEach((l, i) => escrever(l, x + parte * (i + 0.5) - medir(l, 9.5) / 2, "F1", 9.5));
      y -= 8;
    }

    novaPagina();
    y -= 12;
    escrever("Priscila Viegas", MARGEM, "F4", 17);
    y -= 14;
    comandos.push(`q ${DOURADO} RG 1.2 w ${MARGEM} ${n(y)} m 200 ${n(y - 10)} 360 ${n(y + 12)} ${LARGURA - MARGEM} ${n(y + 2)} c S Q`);
    y -= 14;
    paragrafo(titulo, "F3", 24, 30);
    if (subtitulo) paragrafo(subtitulo, "F1", 10, 18);

    for (const b of blocos) {
      if (b.tipo === "secao") {
        garantir(70);
        y -= 18;
        paragrafo(b.texto, "F3", 15, 20);
        y -= 2;
      } else if (b.tipo === "par") {
        const altura = 14 * quebrar(b.rotulo, 9.5, false, UTIL).length + 15 * quebrar(b.valor, 11, true, UTIL).length;
        garantir(Math.min(altura, 200));
        paragrafo(b.rotulo, "F1", 9.5, 14);
        paragrafo(b.valor, "F2", 11, 15);
        y -= 5;
      } else if (b.tipo === "item") {
        garantir(30);
        comandos.push(`q ${DOURADO} rg ${MARGEM} ${n(y - 11)} 4 4 re f Q`);
        paragrafo(b.texto, "F1", 10.5, 15, 14);
        y -= 4;
      } else if (b.tipo === "assinatura") {
        assinatura(b);
      } else if (b.tipo === "figura") {
        figura(b);
      } else {
        paragrafo(b.texto, "F1", 10.5, 15);
        y -= 4;
      }
    }

    paginas.forEach((c, i) => {
      y = 32;
      c.push(`BT ${CAFE} rg /F1 8.5 Tf ${MARGEM} 32 Td (${escapar(`${titulo} · página ${i + 1} de ${paginas.length}`)}) Tj ET`);
    });

    const objetos = [];
    const fontes = ["Helvetica", "Helvetica-Bold", "Times-Roman", "Times-Italic"];
    const primeira = 3 + fontes.length;
    objetos.push("<< /Type /Catalog /Pages 2 0 R /Lang (pt-BR) >>");
    objetos.push(`<< /Type /Pages /Count ${paginas.length} /Kids [${paginas.map((_, i) => `${primeira + i * 2} 0 R`).join(" ")}] >>`);
    fontes.forEach((f) => objetos.push(`<< /Type /Font /Subtype /Type1 /BaseFont /${f} /Encoding /WinAnsiEncoding >>`));
    const recursos = fontes.map((_, i) => `/F${i + 1} ${3 + i} 0 R`).join(" ");
    const primeiraFigura = primeira + paginas.length * 2;
    const imagens = figuras.length ? ` /XObject << ${figuras.map((_, i) => `/Im${i + 1} ${primeiraFigura + i} 0 R`).join(" ")} >>` : "";
    paginas.forEach((c, i) => {
      const fluxo = c.join("\n");
      objetos.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${LARGURA} ${ALTURA}] /Resources << /Font << ${recursos} >>${imagens} >> /Contents ${primeira + i * 2 + 1} 0 R >>`);
      objetos.push(`<< /Length ${fluxo.length} >>\nstream\n${fluxo}\nendstream`);
    });
    figuras.forEach((f) => objetos.push(`<< /Type /XObject /Subtype /Image /Width ${f.largura} /Height ${f.altura} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${f.jpeg.length} >>\nstream\n${f.jpeg}\nendstream`));
    objetos.push(`<< /Title (${escapar(titulo)}) /Creator (Site Priscila Viegas) >>`);

    let arquivo = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";
    const posicoes = objetos.map((o, i) => {
      const inicio = arquivo.length;
      arquivo += `${i + 1} 0 obj\n${o}\nendobj\n`;
      return inicio;
    });
    const xref = arquivo.length;
    arquivo += `xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n`;
    arquivo += posicoes.map((p) => `${String(p).padStart(10, "0")} 00000 n \n`).join("");
    arquivo += `trailer\n<< /Size ${objetos.length + 1} /Root 1 0 R /Info ${objetos.length} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    return Uint8Array.from(arquivo, (c) => c.charCodeAt(0));
  }

  return { criarPdf, quebrar, medir, codificar };
});
