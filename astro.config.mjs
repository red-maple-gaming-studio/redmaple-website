// @ts-check
import { defineConfig } from 'astro/config';

// Static site served by GitHub Pages at the custom domain in public/CNAME.
export default defineConfig({
  site: 'https://redmaple.neoprototype.ca',
  output: 'static',
  // Old addresses of devlog posts: small pages that send visitors on
  redirects: {
    '/devlog/building-the-class-editor': '/devlog/we-started-building-the-turn-based-rpg-kit/',
    '/devlog/battles-you-can-test': '/devlog/announcing-project-dragon/',
    '/devlog/maps-you-can-paint': '/devlog/announcing-project-dragon/',
    '/devlog/something-new-is-coming': '/devlog/say-hello-to-sprite-lab/',
  },
});
