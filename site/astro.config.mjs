import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://design.monosodiums.com',
  // Designs live in the repo root, one folder up.
  vite: { server: { fs: { allow: ['..'] } } },
});
