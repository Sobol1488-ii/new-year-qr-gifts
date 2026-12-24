import './hub.css';
import { qrCodes } from './generated-qr.js';
import { startSnow } from './snow.js';

for (const canvas of document.querySelectorAll('[data-card-snow]')) {
  startSnow(canvas);
}

for (const card of document.querySelectorAll('[data-qr]')) {
  const id = card.dataset.qr;
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrCodes[id])}`;
  card.querySelector('.qr-canvas').src = url;
  const download = card.querySelector('.qr-download');
  download.href = url;
  download.download = `gift-${id}.svg`;
}
