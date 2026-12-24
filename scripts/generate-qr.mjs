import QRCode from 'qrcode';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { PUBLIC_BASE_URL } from '../src/config.js';

const baseUrl = process.env.PUBLIC_BASE_URL || PUBLIC_BASE_URL || 'http://localhost:7100/';
const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
const output = new URL('../public/qr/', import.meta.url);
const inlineQr = {};
await mkdir(output, { recursive: true });

for (const id of [1, 2, 3, 4, 5]) {
  const target = new URL(`gift-${id}.html`, base).href;
  const options = {
    errorCorrectionLevel: 'H',
    margin: 4,
    color: { dark: '#10261fff', light: '#fffaf0ff' },
  };
  const svg = await QRCode.toString(target, { ...options, type: 'svg' });
  inlineQr[id] = svg;
  await QRCode.toFile(fileURLToPath(new URL(`gift-${id}.png`, output)), target, { ...options, width: 1024 });
  await writeFile(fileURLToPath(new URL(`gift-${id}.svg`, output)), svg);
  console.log(`QR ${id}: ${target}`);
}

await writeFile(
  fileURLToPath(new URL('../src/generated-qr.js', import.meta.url)),
  `// Автоматически создаётся командой npm run qr.\nexport const qrCodes = ${JSON.stringify(inlineQr)};\n`,
);
