# Translations of the kit's Docs, API and Tutorials pages

- `src/i18n/kit/<lang>.json`: the translations, English text first. Edit these files to correct a translation.
- `pages.mjs`: part of the build. Gives every page a small file per language with its own texts (`/kit/i18n/…`).
- `src/scripts/i18n-units.js`: finds the pieces of text on a page. `src/scripts/lang.ts` swaps them.
- `extract.mjs`: lists texts that have no translation yet. Run it after the docs, tutorials or `api-reference.json` change. Names that are the same in every language are listed too.

In a text, `<1>words</1>` is a link or bold words (translate them), `<2=GameDatabase/>` is code or a name that is put back as it is, and `‹` stands for `<`. Keep every number.
A text with no translation is shown in English. When an English text changes, its translation needs the new English text as its key.
The menus and buttons shared by all kit pages are in `src/data/kit.ts` (`T`); the kit page itself is in `src/data/kit-page-i18n.ts`.
