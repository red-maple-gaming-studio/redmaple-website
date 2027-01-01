// The list: the month being read is marked on the rail, and a filter keeps the months and their counts in step.
const rail = document.querySelector<HTMLElement>('[data-rail]');
if (rail) {
  const posts = document.getElementById('posts')!;
  const year = rail.querySelector<HTMLElement>('[data-rail-year]')!;
  const openBtn = rail.querySelector<HTMLButtonElement>('[data-rail-open]')!;
  const row = rail.querySelector<HTMLElement>('.rail__months')!;
  const months = [...rail.querySelectorAll<HTMLAnchorElement>('a[data-year]')].map((link) => ({ link, section: document.getElementById(link.hash.slice(1))! }));
  let current: HTMLAnchorElement | undefined;

  const mark = () => {
    const shown = months.filter((m) => !m.section.hidden);
    const line = Math.max(240, innerHeight * 0.35);
    const now = shown.findLast((m) => m.section.getBoundingClientRect().top <= line) ?? shown[0];
    if (now?.link === current) return;
    current = now?.link;
    const at = months.findIndex((m) => m.link === current);
    months.forEach((m, i) => {
      m.link.parentElement!.classList.toggle('is-read', i <= at);
      if (i === at) m.link.setAttribute('aria-current', 'true');
      else m.link.removeAttribute('aria-current');
    });
    rail.style.setProperty('--at', `${((at + 1) / (months.length + 1)) * 100}%`);
    if (!current) return;
    year.textContent = `\u00a0· ${current.dataset.year}`;
    row.scrollLeft = current.offsetLeft - row.offsetLeft - 20; // phones: the months scroll sideways when there are many
  };

  posts.addEventListener('filtered', (e) => {
    const tag = (e as CustomEvent<string>).detail;
    months.forEach(({ link, section }) => {
      const n = section.querySelectorAll('[data-tags]:not([hidden])').length;
      section.hidden = !n;
      section.querySelector('[data-month-count]')!.textContent = `${n} ${n === 1 ? 'post' : 'posts'}`;
      link.querySelector('[data-count]')!.textContent = String(n);
      link.classList.toggle('is-empty', !n);
      if (n) link.href = `#${section.id}`;
      else link.removeAttribute('href');
    });
    openBtn.textContent = tag === 'all' ? 'Filter' : 'Filter · 1';
    if (rail.parentElement!.getBoundingClientRect().top < 0) rail.parentElement!.scrollIntoView();
    mark();
  });

  // Phones: the filters open under the months.
  openBtn.addEventListener('click', () => openBtn.setAttribute('aria-expanded', String(rail.classList.toggle('is-open'))));

  addEventListener('scroll', mark, { passive: true });
  addEventListener('resize', mark);
  mark();

  // /devlog/?tag=dragon opens the list with that tag picked.
  const tag = new URLSearchParams(location.search).get('tag');
  const pill = [...rail.querySelectorAll<HTMLButtonElement>('[data-tag]')].find((b) => b.dataset.tag === tag);
  if (pill) {
    pill.hidden = false;
    pill.click();
  }
}

// Copy link, on a post.
const copy = document.querySelector<HTMLButtonElement>('[data-copy]');
if (copy) {
  const label = copy.textContent!;
  const status = document.querySelector<HTMLElement>('[data-copied]')!;
  let timer = 0;
  copy.addEventListener('click', async () => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(location.origin + location.pathname);
    } catch {
      ok = false;
    }
    copy.textContent = ok ? 'Copied' : 'Not copied';
    status.textContent = ok ? 'Link copied' : 'The link could not be copied. Copy it from the address bar.';
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      copy.textContent = label;
      status.textContent = '';
    }, 2500);
  });
}
