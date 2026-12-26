import './lang';
// Kit pages: the docs side menu.

// ---------- Docs ----------
const sideBtn = document.querySelector<HTMLButtonElement>('[data-side-btn]');
sideBtn?.addEventListener('click', () => {
  const open = sideBtn.getAttribute('aria-expanded') !== 'true';
  sideBtn.setAttribute('aria-expanded', String(open));
  document.getElementById('side-nav')?.classList.toggle('is-open', open);
});

// "On this page": the last heading above the fold line is the current one.
const tocLinks = [...document.querySelectorAll<HTMLAnchorElement>('[data-toc] a')];
if (tocLinks.length) {
  const heads = tocLinks.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  const mark = () => {
    let cur = 0;
    heads.forEach((h, i) => {
      if (h && h.getBoundingClientRect().top <= 160) cur = i;
    });
    tocLinks.forEach((a, i) => a.classList.toggle('is-current', i === cur));
  };
  addEventListener('scroll', mark, { passive: true });
  mark();
}
