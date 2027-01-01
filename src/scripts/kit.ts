import { onLang, tr } from './lang';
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
      b.textContent = tr('Copied');
    } catch {
      b.textContent = tr('Press Ctrl+C');
    }
    setTimeout(() => (b.textContent = tr('Copy')), 1600);
  }),
);

// ---------- C# API reference ----------
// "Show all" under a long table.
document.querySelectorAll<HTMLButtonElement>('[data-more]').forEach((b) => {
  const write = () => (b.textContent = tr(b.classList.contains('is-open') ? 'Show fewer' : b.dataset.more!));
  b.addEventListener('click', () => {
    b.classList.toggle('is-open', !b.previousElementSibling!.classList.toggle('is-folded'));
    write();
  });
  onLang(write);
});
// "Link to …" on the # beside a member, and "… types" on the arrows of the side menu.
const named = [...document.querySelectorAll('.ahash, .atree__row > button')].map((el) => ({ el, label: el.getAttribute('aria-label')! }));
if (named.length)
  onLang(() =>
    named.forEach(({ el, label }) => {
      const link = label.match(/^Link to (.+)$/)?.[1];
      el.setAttribute('aria-label', link ? tr('Link to {name}', { name: link }) : tr('{name} types', { name: label.replace(/ types$/, '') }));
    }),
  );
// The side menu of the API pages: namespaces open and shut, and the filter looks through every type.
const tree = document.querySelector<HTMLElement>('[data-api-tree]');
if (tree) {
  const spaces = [...tree.querySelectorAll<HTMLElement>('[data-api-ns]')].map((el) => {
    const btn = el.querySelector('button')!;
    const list = el.querySelector<HTMLElement>('.atree__types')!;
    const kinds = [...list.querySelectorAll<HTMLElement>('[data-api-kind]')].map((k) => ({ k, links: [...k.querySelectorAll('a')] }));
    return { el, btn, list, kinds, open: !list.hidden };
  });
  const show = (s: (typeof spaces)[number], open: boolean) => {
    s.list.hidden = !open;
    s.btn.setAttribute('aria-expanded', String(open));
  };
  const box = tree.querySelector<HTMLInputElement>('[data-api-q]')!;
  const none = tree.querySelector<HTMLElement>('[data-api-none]')!;
  const rest = tree.querySelectorAll<HTMLElement>('[data-api-rest]');
  spaces.forEach((s) =>
    s.btn.addEventListener('click', () => {
      const open = s.list.hidden;
      show(s, open);
      if (!box.value.trim()) s.open = open;
    }),
  );
  const run = () => {
    const q = box.value.trim().toLowerCase();
    let total = 0;
    for (const s of spaces) {
      let n = 0;
      for (const { k, links } of s.kinds) {
        const hits = links.filter((a) => !(a.hidden = !a.textContent!.toLowerCase().includes(q))).length;
        k.hidden = !hits;
        n += hits;
      }
      s.el.hidden = !n;
      show(s, q ? n > 0 : s.open);
      total += n;
    }
    rest.forEach((r) => (r.hidden = !!q));
    tree.classList.toggle('is-filtered', !!q);
    none.textContent = !q ? '' : total === 1 ? tr('1 type found') : total ? tr('{n} types found', { n: total }) : tr('No types match.');
  };
  box.addEventListener('input', run);
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && box.value) {
      e.preventDefault();
      box.value = '';
      run();
    } else if (e.key === 'Enter' && box.value.trim()) {
      // The type with this very name, else the first one shown.
      const hits = spaces.flatMap((s) => s.kinds.flatMap((k) => k.links)).filter((a) => !a.hidden);
      (hits.find((a) => a.textContent!.toLowerCase() === box.value.trim().toLowerCase()) ?? hits[0])?.click();
    }
  });
  addEventListener('keydown', (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== 'k') return;
    e.preventDefault();
    if (sideBtn?.getAttribute('aria-expanded') === 'false' && !tree.offsetParent) sideBtn.click();
    box.focus();
    box.select();
  });
  onLang(() => box.value && run()); // also kept by the browser on Back
}
