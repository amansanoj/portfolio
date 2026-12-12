import { readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';

const brandStylesheet = fileURLToPath(new URL('./public/assets/vendor/brand-globals.css', import.meta.url));

export default defineConfig({
  plugins: [
    react(),
    tailwind(),
    {
      name: 'portfolio-brand-styles',
      resolveId(id) {
        if (id === 'virtual:journal-brand.css') return '\0journal-brand.css';
      },
      load(id) {
        if (id !== '\0journal-brand.css') return;
        this.addWatchFile(brandStylesheet);
        // Use the synced brand tokens with the licensed fonts served by this site.
        return readFileSync(brandStylesheet, 'utf8').replace(/^@import url\(['"]https:\/\/fonts\.googleapis\.com\/[^\n]+$/gm, '');
      },
    },
  ],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
});
