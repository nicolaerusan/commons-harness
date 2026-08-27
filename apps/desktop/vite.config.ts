import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    strictPort: true,
    proxy: {
      '/commons': {
        target: 'https://commons.diy',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/commons/, ''),
      },
    },
  },
});

