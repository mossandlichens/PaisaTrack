import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { appVersion } from './build/app-version.js';

// BASE_PATH: where the app is served, e.g. /paisatrack/ on apps.mossandlichens.com. Defaults to /.
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  base,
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
