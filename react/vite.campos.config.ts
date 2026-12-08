import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// Campos de data e hora, calendário, moeda e número para o index.html (sem React na página):
// um script comum (IIFE, com o React embutido) em ../campos/campos.js e o CSS em ../campos/campos.css.
// Funciona também abrindo o index.html direto do disco (file://).
export default defineConfig({
  plugins: [react()],
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    outDir: fileURLToPath(new URL('../campos', import.meta.url)),
    emptyOutDir: true,
    cssCodeSplit: false,
    lib: {
      entry: fileURLToPath(new URL('static/campos.tsx', import.meta.url)),
      name: 'MartinsCampos',
      formats: ['iife'],
      fileName: () => 'campos.js',
    },
    rollupOptions: { output: { assetFileNames: 'campos.[ext]' } },
  },
});
