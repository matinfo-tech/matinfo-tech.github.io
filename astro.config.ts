import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://matinfo.tech',
  base: '/',
  output: 'static',
  trailingSlash: 'always',
  integrations: [sitemap()],
});
