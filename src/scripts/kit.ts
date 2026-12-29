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

// ---------- Tutorial series ----------
// Short silent clips play while they are on screen, unless the visitor asked for less motion or paused them.
const clips = document.querySelectorAll<HTMLVideoElement>('[data-clip]');
if (clips.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const ours = new WeakSet<HTMLVideoElement>(); // paused by us, not by the visitor
  const stopped = new WeakSet<HTMLVideoElement>();
  const seen = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ target, isIntersecting }) => {
        const v = target as HTMLVideoElement;
        if (isIntersecting && !stopped.has(v)) v.play().catch(() => {});
        else if (!isIntersecting && !v.paused) {
          ours.add(v);
          v.pause();
        }
      }),
    { threshold: 0.5 },
  );
  clips.forEach((v) => {
    v.addEventListener('pause', () => {
      if (!ours.delete(v)) stopped.add(v);
    });
    v.addEventListener('play', () => stopped.delete(v));
    seen.observe(v);
  });
}

// Before / after pictures.
document.querySelectorAll<HTMLElement>('[data-cmp]').forEach((box) => {
  const range = box.querySelector('input')!;
  const set = () => box.style.setProperty('--at', `${range.value}%`);
  range.addEventListener('input', set);
  set();
});

document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((b) =>
  b.addEventListener('click', async () => {
    const code = b.closest('.ecode')?.querySelector('pre')?.textContent ?? '';
    try {
      await navigator.clipboard.writeText(code);
      b.textContent = 'Copied';
    } catch {
      b.textContent = 'Press Ctrl+C';
    }
    setTimeout(() => (b.textContent = 'Copy'), 1600);
  }),
);
