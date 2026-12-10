import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Testes dos componentes (jsdom). Separado de vite.config.ts, cuja raiz é demo/.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/setup.ts'],
    css: false,
  },
});
