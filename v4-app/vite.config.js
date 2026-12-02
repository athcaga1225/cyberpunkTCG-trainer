import { defineConfig } from 'vite';

// Built into ../v4 so GitHub Pages (deploy from main) serves it at /v4/ with no settings change.
export default defineConfig({
  base: './',
  build: {
    outDir: '../v4',
    emptyOutDir: true,
    target: 'es2022', // main.js uses top-level await
  },
});
