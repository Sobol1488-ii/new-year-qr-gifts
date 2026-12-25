const WISHES_API_URL = 'https://a2r2j2pw4ma5u.kimi.place';
const ALLOWED_CARDS = new Set(['fireworks', 'family', 'friends', 'friendsTwo']);

export function initWishForm() {
  const form = document.querySelector('[data-wish-form]');
  if (!form) return;

  const textarea = form.querySelector('[data-wish-text]');
  const count = form.querySelector('[data-wish-count]');
  const status = form.querySelector('[data-wish-status]');
  const submit = form.querySelector('[data-wish-submit]');
  const submitLabel = form.querySelector('[data-wish-button-label]');
  const honeypot = form.querySelector('[name="website"]');
  const card = document.body.dataset.gift;

  function updateCount() {
    count.textContent = `${Array.from(textarea.value).length} / 1000`;
  }

  function setStatus(message, state) {
    status.textContent = message;
    status.dataset.state = state;
  }

  textarea.addEventListener('input', () => {
    updateCount();
    if (status.dataset.state === 'error') setStatus('', '');
  });
  updateCount();

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const text = textarea.value.trim();

    if (!text) {
      setStatus('Сначала напиши пожелание или мечту.', 'error');
      textarea.focus();
      return;
    }
    if (Array.from(text).length > 1000) {
      setStatus('Сократи пожелание до 1000 символов.', 'error');
      textarea.focus();
      return;
    }
    if (!ALLOWED_CARDS.has(card)) {
      setStatus('Не удалось определить открытку. Обнови страницу.', 'error');
      return;
    }

    submit.disabled = true;
    form.setAttribute('aria-busy', 'true');
    submitLabel.textContent = 'Отправляю…';
    setStatus('Отправляю пожелание…', 'pending');

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(`${WISHES_API_URL}/api/wishes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ card, text, website: honeypot.value }),
        signal: controller.signal,
      });
      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.ok) {
        const code = result?.error?.code;
        if (code === 'RATE_LIMITED') {
          throw new Error('Слишком много отправок. Подожди немного и попробуй снова.');
        }
        if (code === 'INVALID_INPUT') {
          throw new Error('Проверь текст: нужно от 1 до 1000 символов.');
        }
        throw new Error('Не получилось отправить. Попробуй ещё раз через минуту.');
      }

      form.reset();
      updateCount();
      setStatus('Готово — пожелание отправлено в Telegram.', 'success');
    } catch (error) {
      const message = error.name === 'AbortError'
        ? 'Сервер отвечает дольше обычного. Попробуй ещё раз.'
        : error instanceof TypeError
          ? 'Нет связи. Проверь интернет и попробуй снова.'
          : error.message;
      setStatus(message || 'Не получилось отправить. Попробуй ещё раз.', 'error');
    } finally {
      window.clearTimeout(timeout);
      submit.disabled = false;
      form.removeAttribute('aria-busy');
      submitLabel.textContent = 'Отправить в Telegram';
    }
  });
}
