# redmaple-website

Website for Red Maple Gaming Studio, served at https://redmaple.neoprototype.ca.

Static [Astro](https://astro.build) site, deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # output in dist/
```

The custom domain is set in `public/CNAME` and in the repo's Pages settings.

## What is where

- Pages: `src/pages/` (home, games, devlog, tools, studio, press-kit), shared parts in `src/components/`, styles in `src/styles/site.css` (values from the Figma S8 tokens).
- Links: `src/data/site.ts` (kit site link; social links stay `#` until the accounts are decided).
- Intro: `src/components/Intro.astro` and `src/scripts/intro.ts` (home page only, skipped with reduced motion).
- Pictures: `public/shots/` are stand-ins from the Creation Editor; the untitled game uses empty frames.
- Logos: `public/logo/` (SVG), `public/press/` (PNG and the press kit zips).
