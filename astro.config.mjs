// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://javier-hdez-webdev.github.io',
  base: '/demos-webs',
  trailingSlash: 'always',
  vite: {
    plugins: [tailwindcss()],
  },
});
