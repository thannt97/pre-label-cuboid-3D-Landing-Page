// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Trang tĩnh hoàn toàn (INV-4): không SSR adapter, deploy thẳng lên Cloudflare Pages.
export default defineConfig({
  output: 'static',
  site: undefined,
  vite: {
    plugins: [tailwindcss()],
  },
});
