import { defineConfig } from 'vite';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { routePages } from './scripts/route-pages-plugin.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: '.',
  base: '/',
  publicDir: 'public',
  plugins: [routePages()],
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
    rolldownOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        earth: resolve(__dirname, 'earth/index.html'),
      },
      output: {
        codeSplitting: {
          groups: [
            { name: 'threejs', test: /node_modules[\\/]three[\\/]/ },
          ],
        },
      },
    },
  },
  server: {
    port: 8500,
    strictPort: true,
  },
  preview: {
    port: 8501,
    strictPort: true,
  },
});
