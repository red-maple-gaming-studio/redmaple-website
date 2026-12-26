// Phone menu: open, close with the X or Esc, keep focus sensible.
const menu = document.querySelector<HTMLElement>('[data-menu]');
const openBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-menu-open]'));
const closeBtn = document.querySelector<HTMLButtonElement>('[data-menu-close]');
let opener: HTMLButtonElement | null = null;

function setOpen(open: boolean) {
  if (!menu) return;
  menu.hidden = !open;
  openBtns.forEach((b) => b.setAttribute('aria-expanded', String(open && b === opener)));
  document.documentElement.classList.toggle('menu-open', open);
  (open ? closeBtn : opener)?.focus();
}
openBtns.forEach((b) =>
  b.addEventListener('click', () => {
    opener = b;
    setOpen(true);
  }),
);
closeBtn?.addEventListener('click', () => setOpen(false));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu && !menu.hidden) setOpen(false);
});
menu?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));

// Slim sticky bar: on once the floating top bar has scrolled away.
const sticky = document.querySelector<HTMLElement>('[data-sticky]');
if (sticky) {
  const focusables = sticky.querySelectorAll<HTMLElement>('a, input, button');
  let on = false;
  const update = () => {
    const next = window.scrollY > 140 && !document.documentElement.classList.contains('intro-on');
    if (next === on) return;
    on = next;
    sticky.classList.toggle('is-on', on);
    sticky.setAttribute('aria-hidden', String(!on));
    focusables.forEach((el) => (on ? el.removeAttribute('tabindex') : el.setAttribute('tabindex', '-1')));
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
