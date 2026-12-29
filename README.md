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
- Links: `src/data/site.ts` (kit and game links, Discord; the other social links stay `#` until the accounts are decided).
- Kit pages (`/kit/`, own K5 look): `src/pages/kit/`, `src/components/kit/`, `src/layouts/Kit.astro`, `src/styles/kit.css`; copy, links and page languages in `src/data/kit.ts`; guides in `src/kit/docs/*.md`. The Build Ember Oath series: text in `src/data/ember-oath.ts`, its C# in `src/data/ember-oath-code.ts`, pictures and video in `public/kit/tutorials/ember-oath/`. The short tutorials: text in `src/data/kit-tutorials.json`, pictures and clips in `public/kit/tutorials/short/`. Docs search: `src/pages/kit/docs/search.astro` with its index built from the guides and tutorials. Missing `/kit/` addresses go to `src/pages/kit/not-found.astro`.
- Menu tiles: `src/components/MenuTile.astro` with the glyphs in `public/icons/menu/` (header, phone menu and the studio menu in `src/components/StudioSheet.astro`, which opens from the tile on the kit and game bars).
- Studio intro: `src/components/Intro.astro` and `src/scripts/intro.ts`. The home page plays Intro A (coded) or Intro B (`public/intro/red-maple-intro.mp4`) at random; `?intro=a` or `?intro=b` forces one for testing, also after a Skip. Pressing Skip turns both off for that browser (localStorage `rm-skip-intro-studio`); delete the key to see it again. Project Dragon's intro film plays on every visit.
- Game page (`/games/project-dragon/`, own look): `src/pages/games/project-dragon.astro`, `src/styles/game.css`, intro film in `src/scripts/game-intro.ts`. `/games/untitled-game/` only redirects there. Decorations from the Figma S7 export are in `public/games/project-dragon/s7/`. The Wishlist buttons become links once `GAME_STEAM_URL` in `src/data/site.ts` is set.
- Files the site picks up at the next build once they are added: `public/games/project-dragon/logo.png` (transparent; hero, cards, cover and menu button), `intro.mp4` and `intro-poster.jpg` (plus `intro-square.mp4` and `intro-square-poster.jpg`, the square cut for phones) in the same folder. Without them their spots stay empty.
- "Made with Unity" logo (kit hero and footer): `public/kit/made-with-unity.png`, Unity's own white file, never cropped, recoloured or stretched. The trademark notice is `UNITY_NOTICE` in `src/data/kit.ts`.
- Sitemap: `src/pages/sitemap.xml.ts`.
- Lite editor demo (1024 px and up): `src/scripts/lite/` (rules and screens), `src/styles/lite-demo.css`, sample data in `src/data/lite-sample.json`.
- Intro: `src/components/Intro.astro` and `src/scripts/intro.ts` (home page only, skipped with reduced motion).
- Pictures: `public/shots/` are stand-ins from the Creation Editor; Project Dragon uses empty frames.
- Logos: `public/logo/` (SVG), `public/press/` (PNG and the press kit zips).
