// @ts-check
import { defineConfig } from 'astro/config';

// The Backroom (LW.OS): a static Astro site. No server needed.
export default defineConfig({
  site: 'https://backroom.laterworks.net',
  build: { inlineStylesheets: 'auto' },
});
