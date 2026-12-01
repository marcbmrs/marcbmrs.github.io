const amostras = document.getElementById("sw");
const movel = document.getElementById("cab");
amostras.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  amostras.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  movel.style.setProperty("--a", b.dataset.a);
  movel.style.setProperty("--b", b.dataset.b);
});
