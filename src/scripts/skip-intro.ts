// Remembers a pressed Skip on the studio intro, so it never loads again in this browser.
// Base.astro reads the same key in a small inline script, before anything loads. Project Dragon's intro plays on every visit.
export const rememberSkip = (key: 'rm-skip-intro-studio') => {
  try {
    localStorage.setItem(key, '1');
  } catch {
    // Private mode: the intro just plays again next time.
  }
};
