document.getElementById("opts").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  document.getElementById("ans-t").textContent = b.dataset.t;
  document.getElementById("ans-d").textContent = b.dataset.d;
});
