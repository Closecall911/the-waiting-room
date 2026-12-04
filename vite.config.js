import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    port: 5173,
    strictPort: false,
  },
  build: {
    outDir: 'dist',
    // Prevent Vite from inlining assets as data URIs so Phaser's loader handles them predictably.
    assetsInlineLimit: 0,
  },
});
