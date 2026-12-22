import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// Served from https://kasskrzypek.github.io/majlis/ on GitHub Pages.
// If a custom domain is added later, set `site` to it and remove `base`.
export default defineConfig({
  site: 'https://kasskrzypek.github.io',
  base: '/majlis',
  integrations: [react()],
});
