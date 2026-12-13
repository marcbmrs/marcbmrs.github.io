// Perguntas, validação e conteúdo dos documentos. Regras puras, sem acesso à página.
(function (raiz, fabrica) {
  const api = fabrica();
  if (typeof module === "object" && module.exports) module.exports = api;
  else raiz.FormularioLogica = api;
})(typeof self !== "undefined" ? self : this, function () {
  const WHATSAPP = "5551996501806";
  const digitos = (v) => String(v || "").replace(/\D/g, "");

  /* Validação */
  function cpfValido(valor) {
    const c = digitos(valor);
    if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
    return [9, 10].every((t) => {
      let soma = 0;
      for (let i = 0; i < t; i++) soma += Number(c[i]) * (t + 1 - i);
      return ((soma * 10) % 11) % 10 === Number(c[t]);
    });
  }

  /* Máscaras: servem para o valor inteiro e para o que ainda está sendo digitado */
  function formatarCpf(valor) {
    const c = digitos(valor).slice(0, 11);
    return [c.slice(0, 3), c.slice(3, 6), c.slice(6, 9)].filter(Boolean).join(".") + (c.length > 9 ? "-" + c.slice(9) : "");
  }

  function formatarCep(valor) {
    const c = digitos(valor).slice(0, 8);
    return c.length > 5 ? `${c.slice(0, 5)}-${c.slice(5)}` : c;
  }

  // Número do Brasil sem o código do país. O 55 só sai quando sobra dígito, porque 55 também é DDD no RS.
  function digitosTelefone(valor) {
    const d = digitos(valor);
    return (d.length > 11 && d.startsWith("55") ? d.slice(2) : d).slice(0, 11);
  }

  function formatarTelefone(valor) {
    const d = digitosTelefone(valor);
    if (!d) return "";
    if (d.length <= 2) return "(" + d;
    const corte = d[2] === "9" ? 7 : 6; // celular tem 5 números antes do traço; fixo, 4
    return `(${d.slice(0, 2)}) ${d.slice(2, corte)}` + (d.length > corte ? "-" + d.slice(corte) : "");
  }

  const telefoneValido = (v) => /^[1-9][1-9](9\d{8}|[2-5]\d{7})$/.test(digitosTelefone(v));

  // Formata e mantém o cursor no mesmo dígito, para a pessoa poder corrigir no meio do número.
  function aplicarMascara(valor, cursor, mascara) {
    const novo = mascara(valor);
    if (cursor >= valor.length) return { valor: novo, cursor: novo.length };
    const antes = digitos(valor.slice(0, cursor)).length;
    let pos = 0, vistos = 0;
    while (pos < novo.length && vistos < antes) if (/\d/.test(novo[pos++])) vistos++;
    return { valor: novo, cursor: pos };
  }

  /* Endereço */
  const UFS = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ");

  // A consulta leva só o CEP: nenhum outro dado da ficha vai junto.
  const urlCep = (cep) => `https://viacep.com.br/ws/${digitos(cep)}/json/`;

  function enderecoDoCep(dados) {
    if (!dados || dados.erro || !dados.localidade) return null;
    const t = (v) => String(v || "").trim();
    return { rua: t(dados.logradouro), bairro: t(dados.bairro), cidade: t(dados.localidade), uf: t(dados.uf) };
  }

  function enderecoCompleto(r) {
    const t = (id) => String(r[id] || "").trim();
    const cidade = [t("cidade"), t("uf").toUpperCase()].filter(Boolean).join("/");
    return [t("rua"), t("numero"), t("complemento"), t("bairro"), cidade, t("cep") && "CEP " + formatarCep(t("cep"))].filter(Boolean).join(", ");
  }

  function idade(nascimento, hoje) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(nascimento || "");
    if (!m) return null;
    const [ano, mes, dia] = m.slice(1).map(Number);
    const d = new Date(ano, mes - 1, dia);
    if (d.getMonth() !== mes - 1 || d.getDate() !== dia) return null;
    const antesDoDia = hoje.getMonth() + 1 < mes || (hoje.getMonth() + 1 === mes && hoje.getDate() < dia);
    const anos = hoje.getFullYear() - ano - (antesDoDia ? 1 : 0);
    return anos >= 0 && anos <= 120 ? anos : null;
  }

  const menorDeIdade = (r, hoje) => {
    const a = idade(r.nascimento, hoje);
    return a !== null && a < 18;
  };

  const CAMPO_NOME = { id: "nome", rotulo: "Nome completo", autocomplete: "name", erro: "Escreva seu nome e sobrenome.", valido: (v) => v.trim().split(/\s+/).length >= 2 };
  const CAMPO_CPF = { id: "cpf", rotulo: "CPF", inputmode: "numeric", autocomplete: "off", mascara: formatarCpf, erro: "Confira os números do CPF.", valido: cpfValido };
  const CAMPO_NASCIMENTO = { id: "nascimento", rotulo: "Data de nascimento", tipo: "date", autocomplete: "bday", erro: "Confira a data de nascimento.", valido: (v, r, hoje) => idade(v, hoje) !== null };
  const CAMPOS_RESPONSAVEL = [
    { ...CAMPO_NOME, id: "responsavel", rotulo: "Nome do responsável legal", autocomplete: "off", erro: "Escreva nome e sobrenome do responsável.", quando: menorDeIdade },
    { ...CAMPO_CPF, id: "cpfResponsavel", rotulo: "CPF do responsável legal", quando: menorDeIdade },
  ];

  const CAMPOS_DADOS = [
    CAMPO_NOME,
    CAMPO_NASCIMENTO,
    ...CAMPOS_RESPONSAVEL,
    { id: "telefone", rotulo: "Telefone com WhatsApp", dica: "(51) 99999-9999", tipo: "tel", autocomplete: "tel-national", mascara: formatarTelefone, erro: "Confira o número, com DDD.", valido: telefoneValido },
    CAMPO_CPF,
    { id: "rg", rotulo: "RG (opcional)", autocomplete: "off", valido: () => true },
  ];

  const preenchido = (minimo) => (v) => v.trim().length >= minimo;
  const CAMPOS_ENDERECO = [
    { id: "cep", rotulo: "CEP", dica: "00000-000", inputmode: "numeric", autocomplete: "postal-code", mascara: formatarCep, erro: "Confira o CEP. Se não souber, deixe em branco.", valido: (v) => !digitos(v) || digitos(v).length === 8 },
    { id: "rua", depois: true, rotulo: "Rua", autocomplete: "address-line1", erro: "Escreva o nome da rua.", valido: preenchido(3) },
    { id: "numero", depois: true, rotulo: "Número", metade: true, autocomplete: "off", erro: "Escreva o número, ou s/n.", valido: preenchido(1) },
    { id: "complemento", depois: true, rotulo: "Complemento", dica: "se tiver", metade: true, autocomplete: "off", valido: () => true },
    { id: "bairro", depois: true, rotulo: "Bairro", autocomplete: "address-level3", erro: "Escreva o bairro.", valido: preenchido(2) },
    { id: "cidade", depois: true, rotulo: "Cidade", metade: true, autocomplete: "address-level2", erro: "Escreva a cidade.", valido: preenchido(2) },
    { id: "uf", depois: true, rotulo: "Estado (sigla)", dica: "RS", metade: true, autocomplete: "address-level1", mascara: (v) => v.replace(/[^a-z]/gi, "").toUpperCase().slice(0, 2), erro: "Escreva a sigla, como RS.", valido: (v) => UFS.includes(v.toUpperCase()) },
  ];

  const CAMPOS_AUTORIZACAO = [
    CAMPO_NOME,
    CAMPO_NASCIMENTO,
    ...CAMPOS_RESPONSAVEL,
    CAMPO_CPF,
    { id: "area", rotulo: "Região do corpo que vai tratar", autocomplete: "off", erro: "Escreva a região que vai ser tratada.", valido: (v) => v.trim().length >= 3 },
  ];

  function validarCampos(campos, respostas, hoje) {
    return campos
      .filter((c) => !c.quando || c.quando(respostas, hoje))
      .filter((c) => !c.valido(String(respostas[c.id] || ""), respostas, hoje))
      .map((c) => ({ id: c.id, erro: c.erro }));
  }

  /* Locais das estrias, marcados no manequim. Direito e esquerdo são sempre da pessoa. */
  const LOCAIS = [
    { id: "seio", curto: "Seio", nome: "Seios", d: "Seio direito", e: "Seio esquerdo" },
    { id: "axila", curto: "Axila", nome: "Axilas", d: "Axila direita", e: "Axila esquerda" },
    { id: "barriga", curto: "Barriga", nome: "Barriga" },
    { id: "cintura", curto: "Cintura", nome: "Cintura, dos dois lados", d: "Cintura, lado direito", e: "Cintura, lado esquerdo" },
    { id: "flanco", curto: "Flanco", nome: "Flancos", d: "Flanco direito", e: "Flanco esquerdo" },
    { id: "coxa-frente", curto: "Coxa, frente", nome: "Frente das coxas", d: "Frente da coxa direita", e: "Frente da coxa esquerda" },
    { id: "coxa-fora", curto: "Coxa, lateral", nome: "Lateral das coxas", d: "Lateral da coxa direita", e: "Lateral da coxa esquerda" },
    { id: "coxa-dentro", curto: "Coxa, por dentro", nome: "Parte de dentro das coxas", d: "Parte de dentro da coxa direita", e: "Parte de dentro da coxa esquerda" },
    { id: "coxa-atras", curto: "Coxa, por trás", nome: "Parte de trás das coxas", d: "Parte de trás da coxa direita", e: "Parte de trás da coxa esquerda" },
    { id: "bumbum", curto: "Bumbum", nome: "Bumbum, dos dois lados", d: "Bumbum, lado direito", e: "Bumbum, lado esquerdo" },
    { id: "joelho", curto: "Joelho", nome: "Joelhos", d: "Joelho direito", e: "Joelho esquerdo" },
    { id: "canela", curto: "Canela", nome: "Canelas", d: "Canela direita", e: "Canela esquerda" },
    { id: "panturrilha", curto: "Panturrilha", nome: "Panturrilhas", d: "Panturrilha direita", e: "Panturrilha esquerda" },
    { id: "costas", curto: "Costas", nome: "Costas" },
    { id: "lombar", curto: "Lombar", nome: "Lombar" },
    { id: "ombro", curto: "Ombro", nome: "Ombros", d: "Ombro direito", e: "Ombro esquerdo" },
    { id: "braco", curto: "Braço", nome: "Braços", d: "Braço direito", e: "Braço esquerdo" },
    { id: "antebraco", curto: "Antebraço", nome: "Antebraços", d: "Antebraço direito", e: "Antebraço esquerdo" },
  ];
  const idsDoLocal = (l) => (l.d ? [l.id + "-d", l.id + "-e"] : [l.id]);

  // Lista de um lado do corpo ("d" ou "e"), em ordem alfabética. Barriga, costas e lombar entram nas duas.
  const locaisDoLado = (lado) => LOCAIS.map((l) => ({ id: l.d ? `${l.id}-${lado}` : l.id, curto: l.curto, nome: l[lado] || l.nome }))
    .sort((a, b) => a.curto.localeCompare(b.curto, "pt-BR"));

  // Junta os dois lados num nome só, na ordem do corpo.
  function gruposLocais(ids) {
    return LOCAIS.flatMap((l) => {
      const tem = idsDoLocal(l).filter((id) => (ids || []).includes(id));
      if (!tem.length) return [];
      return [{ ids: tem, texto: l.d && tem.length === 1 ? l[tem[0].slice(-1)] : l.nome }];
    });
  }

  const alternarLocal = (ids, id) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
  const locaisCompletos = (r) => gruposLocais(r.locais).length > 0 || r.locaisDepois === true;
  const textoLocais = (r) => gruposLocais(r.locais).map((g) => g.texto).join("; ") || (r.locaisDepois ? "Prefere mostrar pessoalmente" : "Falta preencher");

  /* Cor das estrias, depois dos locais. Pode ser mais de uma. */
  const CORES = [
    { id: "roxa", nome: "Roxa", plural: "roxas" },
    { id: "marrom", nome: "Marrom", plural: "marrons" },
    { id: "vermelha", nome: "Vermelha", plural: "vermelhas" },
    { id: "branca", nome: "Branca", plural: "brancas" },
  ];
  const coresMarcadas = (r) => CORES.filter((c) => (r.cores || []).includes(c.id));
  const coresCompletas = (r) => coresMarcadas(r).length > 0 || r.coresDepois === true;
  const textoCores = (r) => coresMarcadas(r).map((c) => c.nome).join(", ") || (r.coresDepois ? "Não sabe dizer" : "Falta preencher");

  /* Perguntas de saúde. "detalhe" e "controlada" só aparecem quando a resposta é sim. */
  const PERGUNTAS = [
    { id: "alergia", texto: "Você tem alergia a alguma coisa?", ajuda: "Por exemplo: tinta de cabelo, henna, remédio ou algum produto.", detalhe: "Do que você tem alergia?", sugestoes: ["Tinta de cabelo", "Henna", "Remédio", "Cosmético"] },
    { id: "aspirina", texto: "Tomou aspirina nos últimos 5 dias?", ajuda: "AAS também conta." },
    { id: "remedios", texto: "Usa algum remédio?", detalhe: "Quais remédios?" },
    { id: "coracao", texto: "Tem algum problema no coração?" },
    { id: "hipertensao", texto: "Tem pressão alta?", controlada: true },
    { id: "diabetes", texto: "Tem diabetes?" },
    { id: "anemia", texto: "Tem anemia?" },
    { id: "hemofilia", texto: "Tem hemofilia?" },
    { id: "cancer", texto: "Tem ou já teve câncer?" },
    { id: "gravidez", texto: "Está grávida ou amamentando?" },
    { id: "depressao", texto: "Tem depressão?", controlada: true, reservada: true },
    { id: "queloide", texto: "Já teve queloide?", ajuda: "É uma cicatriz alta, que cresce além do machucado." },
    { id: "pele", texto: "Tem algum problema de pele?", detalhe: "Qual problema de pele?", sugestoes: ["Acne", "Dermatite", "Psoríase", "Vitiligo"] },
    { id: "tatuagem", texto: "Tem tatuagem?", detalhe: "Em que parte do corpo?", sugestoes: ["Barriga", "Seios", "Flanco", "Coxas", "Costas", "Braços"] },
    { id: "produto", texto: "Nos últimos meses, injetou algum produto ou fez algum procedimento na região que quer tratar?", ajuda: "Ácidos também contam.", detalhe: "O que foi e quando?" },
    { id: "infecciosa", texto: "Tem alguma doença infectocontagiosa?", ajuda: "Uma doença que pode passar de uma pessoa para outra.", detalhe: "Qual doença?", reservada: true },
    { id: "substancias", texto: "Tem dependência de álcool ou de outras drogas?", reservada: true },
  ];

  const RESPOSTAS = { sim: "Sim", nao: "Não", pessoalmente: "Prefere contar pessoalmente" };

  function perguntaCompleta(pergunta, resposta) {
    if (!resposta || !RESPOSTAS[resposta.valor]) return false;
    if (resposta.valor !== "sim") return true;
    if (pergunta.detalhe) return Boolean(resposta.detalhe && resposta.detalhe.trim());
    if (pergunta.controlada) return resposta.controlada === "sim" || resposta.controlada === "nao";
    return true;
  }

  /* Arrasto do cartão: distância clara, ou um empurrão rápido na mesma direção */
  function decisaoArrasto(dx, velocidade) {
    const longe = Math.abs(dx) >= 96;
    const empurrao = Math.abs(dx) >= 48 && Math.abs(velocidade) >= 0.6 && Math.sign(velocidade) === Math.sign(dx);
    return longe || empurrao ? (dx > 0 ? "sim" : "nao") : null;
  }

  /* Sugestões da gaveta: tocar acrescenta ao texto, tocar de novo tira, sem mexer no que foi escrito */
  const trechos = (texto) => String(texto || "").split(",").map((t) => t.trim()).filter(Boolean);
  const temTrecho = (texto, trecho) => trechos(texto).some((t) => t.toLowerCase() === trecho.toLowerCase());
  function alternarTrecho(texto, trecho) {
    const lista = trechos(texto);
    return (temTrecho(texto, trecho) ? lista.filter((t) => t.toLowerCase() !== trecho.toLowerCase()) : [...lista, trecho]).join(", ");
  }

  const primeiroNome = (nome) => String(nome || "").trim().split(/\s+/)[0] || "";

  // Curva que passa pelo meio de cada par de pontos, para a assinatura não ficar quebrada.
  function tracoSuave(pontos) {
    const n = (v) => Math.round(v * 10) / 10;
    const [x0, y0] = pontos[0];
    if (pontos.length === 1) return `M${n(x0)} ${n(y0)}l.6 0`;
    let d = `M${n(x0)} ${n(y0)}`;
    for (let i = 1; i < pontos.length - 1; i++) {
      const [x, y] = pontos[i], [a, b] = pontos[i + 1];
      d += `Q${n(x)} ${n(y)} ${n((x + a) / 2)} ${n((y + b) / 2)}`;
    }
    const [xf, yf] = pontos[pontos.length - 1];
    return d + `L${n(xf)} ${n(yf)}`;
  }

  function textoResposta(pergunta, resposta) {
    if (!resposta || !RESPOSTAS[resposta.valor]) return "Sem resposta";
    let t = RESPOSTAS[resposta.valor];
    if (resposta.valor === "sim" && pergunta.detalhe && resposta.detalhe) t += ": " + resposta.detalhe.trim();
    if (resposta.valor === "sim" && pergunta.controlada && resposta.controlada) t += resposta.controlada === "sim" ? ", controlada" : ", não controlada";
    return t;
  }

  /* Só separa para leitura. Quem decide se o tratamento é indicado é a profissional. */
  function paraConversar(saude) {
    return PERGUNTAS.filter((p) => saude[p.id] && saude[p.id].valor !== "nao");
  }

  const DECLARACOES_FICHA = [
    "As informações desta ficha são verdadeiras. Se algo mudar, aviso a Priscila antes da sessão.",
    "Autorizo a Priscila Viegas a usar estes dados, inclusive os de saúde, só para avaliar e acompanhar o meu tratamento.",
  ];

  const TERMOS = [
    "Quero fazer o tratamento com Priscila Viegas, e sei que posso desistir a qualquer momento.",
    "A Priscila me explicou como o procedimento é feito, com aparelho de agulha e aplicação de ativos na pele. Pude tirar as minhas dúvidas.",
    "Recebi informação sobre os riscos e sei que a minha pele pode ter reações.",
    "Sei que cada pele responde de um jeito e que não existe garantia de resultado.",
    "O que respondi na ficha de saúde continua verdadeiro. Se algo mudou, já avisei.",
    "Antes de começar, a Priscila vai me informar ou mostrar os produtos que vai usar.",
    "Não vou pegar sol na região tratada e vou seguir as orientações de cuidado.",
    "Não vou descolorir os pelos nem fazer banho de lua na região enquanto ela cicatriza, por pelo menos 30 dias. Em peles mais pigmentadas, pode levar mais tempo.",
  ];

  const termosLidos = (r) => TERMOS.every((_, i) => Boolean(r.lidos && r.lidos[i]));

  const IMAGEM = {
    texto: "A Priscila pode usar fotos e vídeos do seu procedimento na divulgação do trabalho dela?",
    ajuda: "Você escolhe. O tratamento é o mesmo com qualquer resposta, e o uso não é pago. Se autorizar e mudar de ideia, é só avisar.",
    sim: "Autorizo o uso gratuito de fotos e vídeos do meu procedimento na divulgação do trabalho da Priscila Viegas. Posso cancelar quando quiser.",
    nao: "Não autorizo o uso de fotos e vídeos do meu procedimento em divulgação.",
  };

  /* Documentos */
  const dois = (v) => String(v).padStart(2, "0");
  const dataBr = (iso) => (iso || "").split("-").reverse().join("/");
  const quando = (d) => `${dois(d.getDate())}/${dois(d.getMonth() + 1)}/${d.getFullYear()} às ${dois(d.getHours())}h${dois(d.getMinutes())}`;

  function blocosDados(campos, r, agora) {
    return campos
      .filter((c) => (!c.quando || c.quando(r, agora)) && String(r[c.id] || "").trim())
      .map((c) => ({
        tipo: "par",
        rotulo: c.rotulo.replace(" (opcional)", ""),
        valor: c.tipo === "date" ? `${dataBr(r[c.id])} (${idade(r[c.id], agora)} anos)` : (c.mascara ? c.mascara(r[c.id]) : String(r[c.id]).trim()),
      }));
  }

  function blocoAssinatura(titulo, r, assinatura, agora) {
    const menor = menorDeIdade(r, agora);
    const quem = menor ? `${r.responsavel.trim()}, responsável legal por ${r.nome.trim()}` : r.nome.trim();
    const cpf = formatarCpf(menor ? r.cpfResponsavel : r.cpf);
    return {
      tipo: "assinatura",
      ...assinatura,
      legenda: [quem, `CPF ${cpf}`, `${titulo}. Assinatura ${assinatura.digitada ? "com o nome digitado" : "feita na tela"} em ${quando(agora)}`],
    };
  }

  // "figura" é a imagem do manequim marcado. Sem ela, o documento leva só os nomes dos locais.
  function documentoFicha(r, assinatura, agora, figura) {
    const saude = r.saude || {};
    const destaque = paraConversar(saude);
    const blocos = [
      { tipo: "secao", texto: "Onde tem estrias" },
      { tipo: "texto", texto: textoLocais(r) },
      { tipo: "par", rotulo: "Cor das estrias", valor: textoCores(r) },
      ...(figura && gruposLocais(r.locais).length ? [{ tipo: "figura", ...figura, legendas: ["Frente", "Costas"] }] : []),
      { tipo: "secao", texto: "Para conversar antes da sessão" },
      ...(destaque.length
        ? destaque.map((p) => ({ tipo: "item", texto: `${p.texto} ${textoResposta(p, saude[p.id])}` }))
        : [{ tipo: "texto", texto: "Respondeu não a todas as perguntas de saúde." }]),
      { tipo: "secao", texto: "Dados pessoais" },
      ...blocosDados(CAMPOS_DADOS, r, agora),
      { tipo: "par", rotulo: "Endereço", valor: enderecoCompleto(r) },
      { tipo: "secao", texto: "Todas as respostas" },
      ...PERGUNTAS.map((p) => ({ tipo: "par", rotulo: p.texto, valor: textoResposta(p, saude[p.id]) })),
    ];
    if ((r.observacao || "").trim()) blocos.push({ tipo: "par", rotulo: "Quer contar mais alguma coisa?", valor: r.observacao.trim() });
    blocos.push({ tipo: "secao", texto: "Declaração" }, ...DECLARACOES_FICHA.map((texto) => ({ tipo: "item", texto })), blocoAssinatura("Ficha de saúde", r, assinatura, agora));
    return { titulo: "Ficha de saúde", subtitulo: `Preenchida em ${quando(agora)}, antes da avaliação.`, blocos };
  }

  function documentoAutorizacao(r, assinatura, agora) {
    return {
      titulo: "Autorização do tratamento",
      subtitulo: `Preenchida em ${quando(agora)}, depois da conversa com a profissional.`,
      blocos: [
        { tipo: "secao", texto: "Dados pessoais" },
        ...blocosDados(CAMPOS_AUTORIZACAO, r, agora),
        { tipo: "secao", texto: "Declaro que" },
        ...TERMOS.map((texto) => ({ tipo: "item", texto })),
        { tipo: "secao", texto: "Uso de imagem" },
        { tipo: "item", texto: IMAGEM[r.imagem] },
        blocoAssinatura("Autorização do tratamento", r, assinatura, agora),
      ],
    };
  }

  function nomeArquivo(tipo, nome, agora) {
    const limpo = String(nome).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return `${tipo}-${limpo}-${agora.getFullYear()}-${dois(agora.getMonth() + 1)}-${dois(agora.getDate())}.pdf`;
  }

  // Sem dado de saúde no link: a mensagem só avisa que o PDF vai em seguida.
  function linkAviso(tipo) {
    const texto = tipo === "ficha" ? "Olá, Priscila! Preenchi a minha ficha de saúde. Vou anexar o PDF aqui." : "Olá, Priscila! Assinei a autorização do tratamento. Vou anexar o PDF aqui.";
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  }

  return { WHATSAPP, LOCAIS, idsDoLocal, locaisDoLado, gruposLocais, alternarLocal, locaisCompletos, textoLocais, CORES, coresMarcadas, coresCompletas, textoCores, PERGUNTAS, RESPOSTAS, CAMPOS_DADOS, CAMPOS_ENDERECO, CAMPOS_AUTORIZACAO, TERMOS, IMAGEM, DECLARACOES_FICHA, cpfValido, formatarCpf, formatarCep, formatarTelefone, telefoneValido, aplicarMascara, urlCep, enderecoDoCep, enderecoCompleto, idade, menorDeIdade, validarCampos, decisaoArrasto, temTrecho, alternarTrecho, primeiroNome, tracoSuave, termosLidos, perguntaCompleta, textoResposta, paraConversar, documentoFicha, documentoAutorizacao, nomeArquivo, linkAviso };
});
