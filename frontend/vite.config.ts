/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'), // import '@/components/Button'
    },
  },
  server: {
    host: true,        // эквивалент "0.0.0.0"
    port: 5173,
    strictPort: true,  // порт прокинут в compose как 5173:5173, автосмена сломала бы проброс
    // В Docker на Windows-хосте события ФС не долетают в контейнер — включаем polling флагом из compose
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
    watch: { usePolling: !!process.env.CHOKIDAR_USEPOLLING }
  },
  test: {
    // DOM в Node.js: document, window и localStorage для компонентов
    environment: 'jsdom',
    // Только unit-тесты из src. Без этого Vitest подхватит и e2e/*.spec.ts от Playwright
    include: ['src/**/*.test.{ts,tsx}'],
    // Выполняется перед каждым файлом с тестами
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/main.tsx', 'src/mocks/**', 'src/test/**',
        'src/**/*.test.{ts,tsx}', 'src/**/index.ts', 'src/**/*.types.ts',
      ],
    },
  },
});