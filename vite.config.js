import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { appVersion } from './build/app-version.js';

export default defineConfig({
  plugins: [react(), appVersion()],
  server: { port: 5173 },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          charts: ['recharts'],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    include: ['src/**/*.test.{js,jsx}', 'build/**/*.test.js'],
  },
});
