import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// Demo dos controles. A raiz do Vite é demo/; os componentes e estilos vêm de src/ e o logo de image/.
const projectRoot = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  root: 'demo',
  base: './',
  plugins: [
    react(),
    {
      // Favicon fica em ../image (fora de demo/). No build o Vite o copia para assets/;
      // no servidor de desenvolvimento o caminho relativo cai fora da raiz, então aponta para /@fs/.
      name: 'favicon-do-kit',
      apply: 'serve',
      transformIndexHtml: (html) =>
        html.replace(/href="(?:\.\.\/)+image\//g, `href="/@fs/${projectRoot.replace(/\\/g, '/').replace(/^\/?/, '')}image/`),
    },
  ],
  server: { port: 5174, fs: { allow: [projectRoot] } },
  build: {
    outDir: '../demo-dist',
    emptyOutDir: true,
    // Duas páginas: o kit Arte de Programar (index.html) e a grade no tema Teal (teal.html).
    rollupOptions: {
      input: {
        index: fileURLToPath(new URL('demo/index.html', import.meta.url)),
        teal: fileURLToPath(new URL('demo/teal.html', import.meta.url)),
      },
    },
  },
});
