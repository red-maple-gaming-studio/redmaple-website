import './lang';
// Kit pages: the docs side menu.

// ---------- Docs ----------
const sideBtn = document.querySelector<HTMLButtonElement>('[data-side-btn]');
sideBtn?.addEventListener('click', () => {
  const open = sideBtn.getAttribute('aria-expanded') !== 'true';
  sideBtn.setAttribute('aria-expanded', String(open));
  document.getElementById('side-nav')?.classList.toggle('is-open', open);
});

// The side menu is longer than the window: show the current page in it.
const side = document.querySelector<HTMLElement>('.side');
const sideCur = side?.querySelector<HTMLElement>('.is-current');
if (side && sideCur && sideCur.offsetTop > side.clientHeight - 80) side.scrollTop = sideCur.offsetTop - side.clientHeight / 2;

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

// ---------- C# API reference ----------
// "Show all" under a long table.
document.querySelectorAll<HTMLButtonElement>('[data-more]').forEach((b) =>
  b.addEventListener('click', () => {
    const folded = b.previousElementSibling!.classList.toggle('is-folded');
    b.classList.toggle('is-open', !folded);
    b.textContent = folded ? b.dataset.more! : 'Show fewer';
  }),
);
// The filter and the kind pills of the index; on phones each namespace opens and shuts.
const apiFilter = document.querySelector<HTMLElement>('[data-api-filter]');
if (apiFilter) {
  const spaces = [...document.querySelectorAll<HTMLElement>('[data-ns]')];
  const shut = (s: HTMLElement, on: boolean) => {
    s.classList.toggle('is-shut', on);
    s.querySelector('.ans__btn')!.setAttribute('aria-expanded', String(!on));
  };
  spaces.forEach((s) => s.querySelector('.ans__btn')!.addEventListener('click', () => shut(s, !s.classList.contains('is-shut'))));
  const openHash = () => {
    const s = document.getElementById(location.hash.slice(1))?.closest<HTMLElement>('[data-ns]');
    if (s) shut(s, false);
  };
  addEventListener('hashchange', openHash);
  openHash();

  const box = apiFilter.querySelector('input')!;
  const pills = [...apiFilter.querySelectorAll('button')];
  const none = document.querySelector<HTMLElement>('[data-api-none]')!;
  const run = () => {
    const q = box.value.trim().toLowerCase();
    const kind = pills.find((p) => p.getAttribute('aria-pressed') === 'true')!.dataset.kind!;
    const on = !!(q || kind);
    let total = 0;
    spaces.forEach((s) => {
      let n = 0;
      s.querySelectorAll<HTMLElement>('tr[data-type]').forEach((r) => {
        const hit = r.dataset.type!.includes(q) && (!kind || r.dataset.kind === kind);
        r.hidden = !hit;
        if (hit) n++;
      });
      s.classList.toggle('is-filtered', on);
      s.hidden = on && !n;
      total += n;
    });
    none.hidden = total > 0;
  };
  box.addEventListener('input', run);
  pills.forEach((p) =>
    p.addEventListener('click', () => {
      pills.forEach((x) => x.setAttribute('aria-pressed', String(x === p)));
      run();
    }),
  );
  apiFilter.hidden = false;
  run();
}
