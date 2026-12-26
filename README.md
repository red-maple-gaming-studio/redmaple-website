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
- Links: `src/data/site.ts` (kit, game and beta links; social links stay `#` until the accounts are decided).
- Kit pages (`/kit/`, own K5 look): `src/pages/kit/`, `src/components/kit/`, `src/layouts/Kit.astro`, `src/styles/kit.css`; copy, links and page languages in `src/data/kit.ts`; guides in `src/kit/docs/*.md`. Docs search: `src/pages/kit/docs/search.astro` with its index built from the guides and tutorials. Missing `/kit/` addresses go to `src/pages/kit/not-found.astro`.
- Menu tiles: `src/components/MenuTile.astro` with the glyphs in `public/icons/menu/` (header, phone menu and the kit's studio sheet).
- Studio intro: `src/components/Intro.astro` and `src/scripts/intro.ts`.
- Game page (`/games/untitled-game/`, own look): `src/pages/games/untitled-game.astro`, `src/styles/game.css`. All names and art are empty slots until the announcement.
- Lite editor demo (1024 px and up): `src/scripts/lite/` (rules and screens), `src/styles/lite-demo.css`, sample data in `src/data/lite-sample.json`.
- Intro: `src/components/Intro.astro` and `src/scripts/intro.ts` (home page only, skipped with reduced motion).
- Pictures: `public/shots/` are stand-ins from the Creation Editor; the untitled game uses empty frames.
- Logos: `public/logo/` (SVG), `public/press/` (PNG and the press kit zips).
