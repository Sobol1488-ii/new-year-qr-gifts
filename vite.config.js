import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: '/new-year-qr-gifts/',
  build: {
    modulePreload: { polyfill: false },
    cssCodeSplit: true,
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, 'index.html'),
        gift1: resolve(import.meta.dirname, 'gift-1.html'),
        gift2: resolve(import.meta.dirname, 'gift-2.html'),
        gift3: resolve(import.meta.dirname, 'gift-3.html'),
        gift4: resolve(import.meta.dirname, 'gift-4.html'),
        gift5: resolve(import.meta.dirname, 'gift-5.html'),
      },
    },
  },
});
