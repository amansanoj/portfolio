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
        const file = fileURLToPath(new URL('./public/assets/vendor/brand-tokens.json', import.meta.url));
        this.addWatchFile(file);
        const tokens = JSON.parse(readFileSync(file, 'utf8'));
        const scale = ['spacing', 'radius', 'shadow'].flatMap(group =>
          Object.entries(tokens[group]).map(([key,value]) => '--'+group+'-'+key+':'+value+';'));
        for (const [key,value] of Object.entries(tokens.typography.size))
          scale.push('--type-'+key+':'+value+';');
        scale.push('--heading-letter-spacing:'+tokens.typography.letterSpacing.tight+';');
        for (const [key,value] of Object.entries(tokens.transition))
          scale.push('--duration-'+key+':'+String(value).split(' ')[0]+';');
        const css = readFileSync(brandStylesheet, 'utf8').replace(/^@import url\(['"]https:\/\/fonts\.googleapis\.com\/[^\n]+$/gm, '');
        return css + ':root{' + scale.join('') + '}';
      },
    },
  ],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
});
