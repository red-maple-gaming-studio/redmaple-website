// Phones: the list starts with three cards, the button shows the rest. Picking a tag shows all of its posts.
const grid = document.querySelector<HTMLElement>('[data-short]');
const more = document.querySelector<HTMLButtonElement>('[data-more]');
if (grid && more && grid.children.length > 3) {
  const showAll = () => {
    grid.classList.remove('is-short');
    more.hidden = true;
  };
  grid.classList.add('is-short');
  more.hidden = false;
  more.addEventListener('click', () => {
    showAll();
    grid.children[3].querySelector('a')?.focus();
  });
  document.querySelectorAll<HTMLElement>('.filters [data-tag]').forEach((b) => b.addEventListener('click', () => b.dataset.tag !== 'all' && showAll()));
}

// /devlog/?tag=dragon opens the list with that tag picked.
const tag = new URLSearchParams(location.search).get('tag');
const pill = [...document.querySelectorAll<HTMLButtonElement>('.filters [data-tag]')].find((b) => b.dataset.tag === tag);
if (pill) {
  pill.click();
  const row = pill.parentElement!;
  row.scrollLeft = pill.offsetLeft - row.offsetLeft - 20; // in sight on phones, where the pills scroll sideways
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
