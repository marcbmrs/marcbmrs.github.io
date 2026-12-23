const intro = document.querySelector('.intro');
try {
  if (!location.hash && !sessionStorage.getItem('mb-intro') &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    sessionStorage.setItem('mb-intro', '1');
    intro.classList.add('active');
    intro.addEventListener('animationend', event => {
      if (event.target === intro) intro.remove();
    });
    document.addEventListener('pointerdown', () => intro.remove(), {once:true});
  }
} catch {
  // Sem armazenamento de sessão, abrir diretamente no formulário.
}

const form = document.querySelector('form');
const dialog = document.querySelector('dialog');
const cargo = form.elements.carga;

form.addEventListener('change', () => {
  cargo.placeholder = form.elements.servico.value === 'Mudança'
    ? 'Ex. móveis de um apartamento'
    : 'Ex. sofá e duas caixas';
});

form.addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(form);
  const message = [
    'Olá, MB Transportes! Gostaria de pedir um orçamento.',
    'Serviço: ' + fields.get('servico'),
    'Retirada: ' + fields.get('origem').trim(),
    'Entrega: ' + fields.get('destino').trim(),
    'Itens: ' + fields.get('carga').trim()
  ].join('\n');
  document.querySelector('#texto').textContent = message;
  dialog.querySelector('a').href = 'https://wa.me/5551995813190?text=' + encodeURIComponent(message);
  dialog.showModal();
});

dialog.querySelector('button').onclick = () => dialog.close();
dialog.addEventListener('click', event => {
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
