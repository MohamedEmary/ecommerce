import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const routeProxy = {
  '/api/v1': {
    target: 'https://ecommerce.routemisr.com',
    changeOrigin: true,
  },
  '/media/Route-Academy-': {
    target: 'https://ecommerce.routemisr.com',
    changeOrigin: true,
    rewrite: (p: string) => p.replace(/^\/media/, ''),
  },
};

export default defineConfig({
  plugins: [
    tailwindcss(),
    react({
      compiler: true,
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    proxy: routeProxy,
  },
  preview: {
    proxy: routeProxy,
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/test/**', 'src/**/*.test.{ts,tsx}', 'src/types/**', 'src/vite-env.d.ts'],
    },
  },
});
