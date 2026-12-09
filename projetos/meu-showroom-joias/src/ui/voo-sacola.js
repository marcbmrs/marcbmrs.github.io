// Animação decorativa: miniatura da peça voa em arco até a Seleção (sacola).
// Não altera estado nem foco; se o movimento estiver reduzido, não faz nada.

const DURACAO = 620;

function visivel(el) {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
}

/** Destino visível: aba inferior (celular) ou item do menu no topo (desktop). */
function destinoSacola() {
  const aba = document.querySelector('.aba[data-aba="selecao"]');
  if (visivel(aba)) return aba.querySelector('.icone') ?? aba;
  const menu = document.querySelector('[data-menu="selecao"]');
  return visivel(menu) ? menu : null;
}

/** Captura origem e foto ANTES de a página ser redesenhada. */
export function prepararVoo(botao) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  const bloco = botao.closest('article, .cartao, .produto, .presente, li, section');
  const img = bloco?.querySelector('img');
  const r = (visivel(img) ? img : botao).getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, src: img?.currentSrc || img?.src || '' };
}

/** Executa o voo depois de redesenhar (o destino pode ter mudado de posição). */
export function voarParaSacola(origem) {
  if (!origem) return;
  const destino = destinoSacola();
  if (!destino) return;
  const d = destino.getBoundingClientRect();
  const dx = d.left + d.width / 2 - origem.x;
  const dy = d.top + d.height / 2 - origem.y;

  // Dois elementos: o externo anda no eixo X em ritmo constante e o interno no
  // eixo Y com aceleração diferente — a soma desenha um arco.
  const eixoX = document.createElement('div');
  eixoX.className = 'voo-sacola';
  eixoX.setAttribute('aria-hidden', 'true');
  eixoX.style.left = `${origem.x}px`;
  eixoX.style.top = `${origem.y}px`;
  const eixoY = document.createElement('div');
  eixoY.className = 'voo-sacola__peca';
  if (origem.src) eixoY.style.backgroundImage = `url("${origem.src.replace(/"/g, '%22')}")`;
  else eixoY.classList.add('voo-sacola__peca--ponto');
  eixoX.append(eixoY);
  document.body.append(eixoX);

  const subindo = dy < 0; // desktop: destino acima; celular: abaixo
  eixoX.animate(
    [{ transform: 'translateX(0)' }, { transform: `translateX(${dx}px)` }],
    { duration: DURACAO, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' },
  );
  const voo = eixoY.animate(
    [
      { transform: 'translateY(0) scale(1)', opacity: 1 },
      { transform: `translateY(${subindo ? dy - 40 : -70}px) scale(.8)`, opacity: 1, offset: subindo ? 0.6 : 0.3 },
      { transform: `translateY(${dy}px) scale(.25)`, opacity: 0.6 },
    ],
    { duration: DURACAO, easing: 'ease-in', fill: 'forwards' },
  );
  voo.onfinish = () => {
    eixoX.remove();
    const alvo = destino.closest('a') ?? destino;
    alvo.classList.remove('sacola-pulso');
    void alvo.offsetWidth; // reinicia a animação se chegar outra peça
    alvo.classList.add('sacola-pulso');
    setTimeout(() => alvo.classList.remove('sacola-pulso'), 500);
  };
}
