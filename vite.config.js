import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(process.cwd(), 'src')
    }
  },
  root: '.',
  server: {
    host: true,
  },
  build: {
    rollupOptions: {
      input: 'index.html'
    }
  }
});
