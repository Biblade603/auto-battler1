import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  server: {
    allowedHosts: ['.vercel.run'],
  },
  preview: {
    allowedHosts: ['.vercel.run'],
  },
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: 'index.html',
    },
  },
});
