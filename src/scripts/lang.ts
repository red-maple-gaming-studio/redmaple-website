// The language dropdown (kit and game pages). The choice is kept for every page that has one.
// Docs, API and tutorial pages (html[data-i18n]) also load their own texts, one file per language.
import { attrs, render, units } from './i18n-units.js';

type Dict = Record<string, string>;
const html = document.documentElement;
const own = html.dataset.i18n;
const loaded: Record<string, Promise<Dict>> = (window as { kitTexts?: Record<string, Promise<Dict>> }).kitTexts ?? {};
let now: Dict = {};
/** A text a script writes, in the chosen language. {name} places are filled from vars. */
export const tr = (key: string, vars: Record<string, string | number> = {}) => (now[key] ?? key).replace(/\{(\w+)\}/g, (m, k) => String(vars[k] ?? m));
/** Runs now and again on every change of language. */
export const onLang = (run: (code: string) => void) => {
  addEventListener('kit-lang', () => run(html.dataset.lang ?? 'en'));
  run(html.dataset.lang ?? 'en');
};

const box = document.querySelector<HTMLElement>('[data-lang]');
if (box) {
  const btn = box.querySelector<HTMLButtonElement>('[data-lang-btn]')!;
  const list = box.querySelector<HTMLElement>('[data-lang-list]')!;
  const options = [...list.querySelectorAll<HTMLElement>('[role=option]')];
  const dict = JSON.parse(document.getElementById('kit-i18n')!.textContent!) as Record<string, Record<string, string>>;
  const KEY = 'kit-lang';

  const main = document.getElementById('main')!;
  const texts = own ? units(main) : [];
  const labels = own ? attrs(main) : [];
  const title = document.title;
  const mark = (el: HTMLElement, code: string) => {
    if (code === 'en') el.removeAttribute('lang');
    else el.lang = code;
  };

  let turn = 0;
  const apply = async (code: string) => {
    const opt = options.find((o) => o.dataset.code === code) ?? options[0];
    code = opt.dataset.code!;
    const mine = ++turn;
    let page: Dict = {};
    if (own && code !== 'en') {
      loaded[code] ??= fetch(`${own}.${code}.json`).then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))));
      try {
        page = await loaded[code];
      } catch {
        delete loaded[code]; // the menus still change; the next choice tries again
      }
      if (mine !== turn) return; // another language was chosen meanwhile
    }
    now = { ...page, ...dict[code] };
    options.forEach((o) => o.setAttribute('aria-selected', String(o === opt)));
    btn.querySelector('[data-lang-name]')!.textContent = opt.textContent!.trim();
    document.querySelectorAll<HTMLElement>('[data-t]').forEach((el) => {
      el.textContent = now[el.dataset.t!] ?? el.dataset.t!;
      mark(el, code);
    });
    for (const u of texts) {
      const t = now[u.key];
      render(u, t ?? u.key);
      mark(u.el, t ? code : 'en');
    }
    for (const { el, name, key } of labels) el.setAttribute(name, now[key] ?? key);
    if (own) {
      const [head, ...rest] = title.split(' · ');
      document.title = [now[head] ?? head, ...rest].join(' · ');
    }
    document.querySelectorAll<HTMLImageElement>('[data-t-alt]').forEach((el) => {
      el.dataset.alt ??= el.alt; // the English words
      el.alt = dict[code]?.[el.dataset.tAlt!] ?? el.dataset.alt;
      if (code === 'en') el.removeAttribute('lang');
      else el.lang = code;
    });
    document.querySelectorAll<HTMLInputElement>('[data-docs-q]').forEach((el) => (el.placeholder = dict[code]?.['Search the docs'] ?? 'Search the docs'));
    html.dataset.lang = code;
    html.classList.remove('is-translating');
    dispatchEvent(new Event('kit-lang'));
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
  if (saved && saved !== 'en')
    apply(saved).then(() => {
      // The texts above may be longer or shorter now: go back to the place the link asked for.
      if (own && location.hash && scrollY) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
    });
}
