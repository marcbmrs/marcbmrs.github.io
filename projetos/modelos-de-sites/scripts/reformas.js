const faixa = document.getElementById("rg");
const saida = document.getElementById("m2");
faixa.addEventListener("input", () => { saida.value = faixa.value; });
