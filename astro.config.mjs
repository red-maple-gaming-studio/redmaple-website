// @ts-check
import { defineConfig } from 'astro/config';

// Static site served by GitHub Pages at the custom domain in public/CNAME.
export default defineConfig({
  site: 'https://redmaple.neoprototype.ca',
  output: 'static',
});
