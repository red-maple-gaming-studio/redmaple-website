// Kit pages: the studio sheet behind the emblem tile, the language dropdown and the docs side menu.
const leaf = document.querySelector<HTMLButtonElement>('[data-leaf]');
const sheet = document.querySelector<HTMLElement>('[data-studio-sheet]');
function setSheet(open: boolean, focusTile = false) {
  if (!leaf || !sheet) return;
  sheet.hidden = !open;
  leaf.setAttribute('aria-expanded', String(open));
  if (focusTile) leaf.focus();
}
leaf?.addEventListener('click', () => setSheet(sheet!.hidden));
document.querySelector('[data-sheet-close]')?.addEventListener('click', () => setSheet(false, true));
document.addEventListener('click', (e) => {
  if (sheet && !sheet.hidden && !sheet.contains(e.target as Node) && !leaf!.contains(e.target as Node)) setSheet(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && sheet && !sheet.hidden) setSheet(false, true);
});

// ---------- Language ----------
const box = document.querySelector<HTMLElement>('[data-lang]');
if (box) {
  const btn = box.querySelector<HTMLButtonElement>('[data-lang-btn]')!;
  const list = box.querySelector<HTMLElement>('[data-lang-list]')!;
  const options = [...list.querySelectorAll<HTMLElement>('[role=option]')];
  const dict = JSON.parse(document.getElementById('kit-i18n')!.textContent!) as Record<string, Record<string, string>>;
  const KEY = 'kit-lang';

  const apply = (code: string) => {
    const opt = options.find((o) => o.dataset.code === code) ?? options[0];
    code = opt.dataset.code!;
    options.forEach((o) => o.setAttribute('aria-selected', String(o === opt)));
    btn.querySelector<HTMLImageElement>('[data-lang-flag]')!.src = opt.querySelector('img')!.src;
    btn.querySelector('[data-lang-name]')!.textContent = opt.querySelector('span')!.textContent;
    document.querySelectorAll<HTMLElement>('[data-t]').forEach((el) => {
      el.textContent = dict[code]?.[el.dataset.t!] ?? el.dataset.t!;
      if (code === 'en') el.removeAttribute('lang');
      else el.lang = code;
    });
    document.querySelectorAll<HTMLInputElement>('[data-docs-q]').forEach((el) => (el.placeholder = dict[code]?.['Search the docs'] ?? 'Search the docs'));
    document.querySelectorAll<HTMLElement>('[data-lang-note]').forEach((el) => (el.hidden = code === 'en'));
  };
  const setOpen = (open: boolean) => {
    list.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if (open) (options.find((o) => o.getAttribute('aria-selected') === 'true') ?? options[0]).focus();
  };
  const pick = (o: HTMLElement) => {
    apply(o.dataset.code!);
    try {
      localStorage.setItem(KEY, o.dataset.code!);
    } catch {}
    setOpen(false);
    btn.focus();
  };
  btn.addEventListener('click', () => setOpen(list.hidden));
  options.forEach((o) => o.addEventListener('click', () => pick(o)));
  list.addEventListener('keydown', (e) => {
    const i = options.indexOf(document.activeElement as HTMLElement);
    const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: options.length - 1 }[e.key];
    if (to !== undefined) {
      e.preventDefault();
      options[(to + options.length) % options.length].focus();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (i >= 0) pick(options[i]);
    } else if (e.key === 'Escape') {
      setOpen(false);
      btn.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (!list.hidden && !box.contains(e.target as Node)) setOpen(false);
  });
  box.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !box.contains(e.relatedTarget as Node)) setOpen(false);
  });
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {}
  if (saved && saved !== 'en') apply(saved);
}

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
