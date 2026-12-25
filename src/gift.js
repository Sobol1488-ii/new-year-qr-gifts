import './gift.css';
import { gifts } from './config.js';
import { startSnow } from './snow.js';
import { initWishForm } from './wishes.js';

const gift = gifts[document.body.dataset.gift];
if (gift) {
  document.title = gift.pageTitle;
  for (const element of document.querySelectorAll('[data-field]')) {
    const field = element.dataset.field;
    if (field === 'titleHtml') element.innerHTML = gift[field];
    else element.textContent = gift[field];
  }
}

const snowCanvas = document.querySelector('[data-snow]');
if (snowCanvas) startSnow(snowCanvas);
initWishForm();

const video = document.querySelector('#gift-video');
if (video) {
  const playToggle = document.querySelector('#play-toggle');
  const soundToggle = document.querySelector('#sound-toggle');
  const status = document.querySelector('#media-status');
  const paths = {
    pause: '<path d="M8 5v14M16 5v14"/>',
    play: '<path d="m8 5 11 7-11 7z"/>',
    muted: '<path d="M11 5 6 9H3v6h3l5 4zM16 9l5 6m0-6-5 6"/>',
    sound: '<path d="M11 5 6 9H3v6h3l5 4zM15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
  };

  function renderIcon(button, name) {
    button.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
  }

  function syncPlayback() {
    const paused = video.paused;
    playToggle.setAttribute('aria-label', paused ? 'Продолжить видео' : 'Приостановить видео');
    renderIcon(playToggle, paused ? 'play' : 'pause');
  }

  function syncSound() {
    const muted = video.muted;
    soundToggle.setAttribute('aria-label', muted ? 'Включить звук' : 'Выключить звук');
    renderIcon(soundToggle, muted ? 'muted' : 'sound');
  }

  playToggle.addEventListener('click', async () => {
    if (video.paused) {
      try { await video.play(); } catch { syncPlayback(); }
    } else {
      video.pause();
    }
  });

  soundToggle.addEventListener('click', async () => {
    video.muted = !video.muted;
    if (video.paused) {
      try { await video.play(); } catch { /* Кнопка воспроизведения остаётся доступной. */ }
    }
    syncSound();
  });

  video.addEventListener('play', syncPlayback);
  video.addEventListener('pause', syncPlayback);
  video.addEventListener('volumechange', syncSound);
  video.addEventListener('error', () => {
    playToggle.disabled = true;
    soundToggle.disabled = true;
    status.textContent = 'Видео не загрузилось — поздравление доступно на фотофоне.';
  });

  video.muted = true;
  syncPlayback();
  syncSound();
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.setTimeout(() => video.play().catch(syncPlayback), 100);
  }
}
