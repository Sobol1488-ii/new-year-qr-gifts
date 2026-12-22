import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  base: '/new-year-qr-gifts/',
  plugins: [viteSingleFile({ useRecommendedBuildConfig: false, removeViteModuleLoader: true })],
  build: {
    modulePreload: { polyfill: false },
    cssCodeSplit: true,
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, 'index.html'),
        gift1: resolve(import.meta.dirname, 'gift-1.html'),
        gift2: resolve(import.meta.dirname, 'gift-2.html'),
      },
    },
  },
});
