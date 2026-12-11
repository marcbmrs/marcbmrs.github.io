(() => {
  'use strict';
  const form = document.getElementById('formulario');
  const status = document.getElementById('form-status');
  const submit = form.querySelector('button[type="submit"]');
  const required = ['nome', 'email', 'publicos', 'prioridade'];
  const endpoint = window.SIGMA_FORM_ENDPOINT;

  if (!endpoint || !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint)) {
    submit.disabled = true;
    status.textContent = 'O formulário está em preparação. Por favor, volte em breve.';
    return;
  }
  form.action = endpoint;

  function validate() {
    let firstInvalid = null;
    for (const name of required) {
      const field = form.elements.namedItem(name);
      const error = document.getElementById(`${name}-error`);
      const empty = !field.value.trim();
      const invalidEmail = name === 'email' && !empty && !field.validity.valid;
      const invalid = empty || invalidEmail;
      field.setAttribute('aria-invalid', String(invalid));
      if (invalid) field.setAttribute('aria-describedby', error.id);
      else field.removeAttribute('aria-describedby');
      error.textContent = invalid ? (invalidEmail ? 'Informe um e-mail válido.' : 'Preencha este campo para continuar.') : '';
      if (invalid && !firstInvalid) firstInvalid = field;
    }
    if (firstInvalid) firstInvalid.focus();
    return !firstInvalid;
  }

  form.addEventListener('submit', (event) => {
    if (!validate()) {
      event.preventDefault();
      status.textContent = 'Confira os campos destacados antes de enviar.';
      return;
    }
    status.textContent = 'Enviando respostas…';
    submit.disabled = true;
  });
  for (const name of required) {
    form.elements.namedItem(name).addEventListener('input', () => {
      const field = form.elements.namedItem(name);
      if (!field.value.trim()) return;
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
      document.getElementById(`${name}-error`).textContent = '';
    });
  }
})();
