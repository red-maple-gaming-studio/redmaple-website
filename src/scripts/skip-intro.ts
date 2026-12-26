// Remembers a pressed Skip, one key per intro, so that intro never loads again in this browser.
// The pages read the same keys in small inline scripts, before anything loads: Base.astro and project-dragon.astro.
export const rememberSkip = (key: 'rm-skip-intro-studio' | 'rm-skip-intro-project-dragon') => {
  try {
    localStorage.setItem(key, '1');
  } catch {
    // Private mode: the intro just plays again next time.
  }
};
