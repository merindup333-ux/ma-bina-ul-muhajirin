import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const localApiProxy = {
  '/api': {
    target: 'http://127.0.0.1:4189',
    changeOrigin: true,
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/',
  appType: 'spa',
  server: {
    proxy: localApiProxy,
  },
  preview: {
    proxy: localApiProxy,
  },
});
