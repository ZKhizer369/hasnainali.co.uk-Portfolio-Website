import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  define: { __BUILD_YEAR__: JSON.stringify(new Date().getUTCFullYear()) },
  plugins: [react(), tailwindcss()],
  build: {
    cssCodeSplit: false,
    cssMinify: true,
    rolldownOptions: {
      input: { index: 'index.html', legal: 'legal/index.html' },
      output: {
        assetFileNames: (asset) => asset.names.some((name) => name.endsWith('.css'))
          ? 'assets/index-[hash].css'
          : 'assets/[name]-[hash][extname]',
      },
    },
  },
});
