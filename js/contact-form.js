import { $ } from './utils.js';

const messages = {
  name: 'Enter your name.',
  email: 'Enter an email address such as name@example.com.',
  message: 'Enter a message.',
};

function validate(field) {
  const ok = field.checkValidity() && field.value.trim() !== '';
  const error = $(`#${field.id}-error`);
  error.hidden = ok;
  error.textContent = ok ? '' : messages[field.id];
  if (ok) field.removeAttribute('aria-invalid');
  else field.setAttribute('aria-invalid', 'true');
  return ok;
}

async function send(form) {
  const res = await fetch(form.action, {
    method: 'POST',
    body: new FormData(form),
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(res.status);
}

function showDone(form) {
  const done = $('#form-done');
  const title = $('h3', done);
  title.textContent = 'Message sent';
  $('p', done).textContent = 'Your message has been sent.';
  form.hidden = true;
  done.hidden = false;
  title.focus();
}

export function init(form) {
  const fields = Object.keys(messages).map((id) => $(`#${id}`));
  const button = $('[type=submit]', form);

  fields.forEach((field) => {
    field.addEventListener('blur', () => field.value && validate(field));
    field.addEventListener('input', () => field.hasAttribute('aria-invalid') && validate(field));
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const invalid = fields.filter((field) => !validate(field));
    if (invalid.length) return invalid[0].focus();

    button.setAttribute('aria-busy', 'true');
    try {
      await send(form);
      showDone(form);
    } catch {
      $('#form-error').textContent =
        'The message could not be sent. Your text is still here, so please try again.';
    }
    button.removeAttribute('aria-busy');
  });
}
