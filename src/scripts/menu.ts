// Phone menu: open, close with the X or Esc, keep focus sensible.
const menu = document.querySelector<HTMLElement>('[data-menu]');
const openBtn = document.querySelector<HTMLButtonElement>('[data-menu-open]');
const closeBtn = document.querySelector<HTMLButtonElement>('[data-menu-close]');

function setOpen(open: boolean) {
  if (!menu || !openBtn) return;
  menu.hidden = !open;
  openBtn.setAttribute('aria-expanded', String(open));
  document.documentElement.classList.toggle('menu-open', open);
  (open ? closeBtn : openBtn)?.focus();
}
openBtn?.addEventListener('click', () => setOpen(true));
closeBtn?.addEventListener('click', () => setOpen(false));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu && !menu.hidden) setOpen(false);
});
menu?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));

// Slim header: once the full bar has scrolled away, a one-row bar stays at the top.
const siteHeader = document.querySelector<HTMLElement>('[data-header]');
if (siteHeader) {
  const SHOW_AT = 140; // just past the full bar
  let slim = false;
  const update = () => {
    const next = window.scrollY > SHOW_AT;
    if (next === slim) return;
    slim = next;
    siteHeader.classList.toggle('is-slim', slim);
    siteHeader.classList.toggle('is-in', slim);
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

// Filter pills (Games, Devlog): show cards whose data-tags contain the picked tag.
document.querySelectorAll<HTMLElement>('[data-filter]').forEach((bar) => {
  const target = document.querySelector<HTMLElement>(bar.dataset.filter!);
  bar.querySelectorAll<HTMLButtonElement>('button[data-tag]').forEach((btn) =>
    btn.addEventListener('click', () => {
      bar.querySelectorAll('button[data-tag]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      const tag = btn.dataset.tag!;
      target?.querySelectorAll<HTMLElement>('[data-tags]').forEach((card) => {
        card.hidden = tag !== 'all' && !card.dataset.tags!.split(' ').includes(tag);
      });
      const none = target?.querySelector<HTMLElement>('[data-none]');
      if (none) none.hidden = !!target!.querySelector('[data-tags]:not([hidden])');
      target?.dispatchEvent(new CustomEvent('filtered', { detail: tag }));
    }),
  );
});

// Arrow buttons that scroll a row of cards.
document.querySelectorAll<HTMLButtonElement>('[data-scroll]').forEach((btn) =>
  btn.addEventListener('click', () => {
    const row = document.querySelector<HTMLElement>(btn.dataset.scroll!);
    if (!row) return;
    const card = row.firstElementChild as HTMLElement | null;
    const step = card ? card.offsetWidth + 36 : row.clientWidth;
    row.scrollBy({ left: Number(btn.dataset.dir) * step, behavior: 'smooth' });
  }),
);
