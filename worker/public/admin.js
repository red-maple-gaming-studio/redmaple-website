// The devlog admin page (Figma S24). It only talks to its own Worker; the GitHub token stays there.
const $ = (id) => document.getElementById(id);
const TAGS = { dragon: 'Project Dragon', kit: 'RPG Kit', lab: 'Sprite Lab', news: 'Studio news' };
const LABELS = { published: 'Published', draft: 'Draft', hidden: 'Hidden' };
const SITE = 'https://redmaple.neoprototype.ca';
const KEEP = 'devlog-admin-changes';
let posts = [];
let shown = 'all';
const picked = new Map(); // post id -> its new status
const going = new Map(); // post id -> the saved status the live site does not show yet

const el = (tag, props = {}, ...kids) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
};
const changes = (n) => `${n} ${n === 1 ? 'change' : 'changes'}`;
const hasPage = (p, status = p.status) => status !== 'draft' && !p.soon;
// Browsers keep the site's pages for 10 minutes. A new ?v= gets the page as it is now.
const fresh = (path) => `${SITE}${path}?v=${Date.now().toString(36)}`;
const href = (p) => fresh(`/devlog/${p.id}/`);

/* Toasts: one at a time. action is [words, a link or a function]. */
let timer;
function toast(kind, title, text = '', action) {
  clearTimeout(timer);
  const box = $('toast');
  box.className = `toast toast--${kind}`;
  box.replaceChildren();
  if (!kind) return;
  box.append(el('i', { className: 'toast__icon', ariaHidden: 'true' }), el('p', {}, el('b', { textContent: title }), text && el('span', { textContent: text })));
  if (action) {
    const [words, to] = action;
    box.append(typeof to === 'string' ? el('a', { href: to, target: '_blank', rel: 'noopener', textContent: words }) : el('button', { type: 'button', textContent: words, onclick: to }));
  }
  if (kind !== 'wait') box.append(el('button', { type: 'button', className: 'toast__close', ariaLabel: 'Close', textContent: '×', onclick: () => toast('') }));
  if (kind === 'ok') timer = setTimeout(() => toast(''), 12000);
}

async function call(path, options) {
  let res;
  try {
    res = await fetch(`api/${path}`, { ...options, redirect: 'manual' });
  } catch {
    throw new Error('No connection.');
  }
  // Access sends people whose sign-in ran out to its sign-in page.
  if (res.type === 'opaqueredirect' || res.status === 403) throw Object.assign(new Error('signed out'), { signedOut: true });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(body.error ?? 'Something went wrong.'), { code: res.status });
  return body;
}
function signInAgain() {
  toast('bad', 'Your sign-in ran out', picked.size ? 'Your changes are kept.' : '', [
    'Sign in again',
    () => {
      // A reload goes through the sign-in and comes back here. The changes wait in this tab.
      sessionStorage.setItem(KEEP, JSON.stringify([...picked]));
      removeEventListener('beforeunload', warn);
      location.reload();
    },
  ]);
}

/* After a save: looks at the live site until it shows the new statuses, then says so. */
let watching;
async function isLive([id, status]) {
  const res = await fetch(fresh(`/devlog/${id}/`), { cache: 'no-store' });
  if (status === 'draft') return res.status === 404;
  return res.ok && (await res.text()).includes('name="robots" content="noindex"') === (status === 'hidden');
}
function watch(saved) {
  clearTimeout(watching);
  for (const { id, status } of saved) going.set(id, status);
  const until = Date.now() + 10 * 60000;
  const look = async () => {
    for (const one of [...going]) if (await isLive(one).catch(() => false)) going.delete(one[0]);
    document.querySelectorAll('.post').forEach((li) => li.mark?.());
    const quiet = !$('toast').matches('.toast--bad, .toast--wait');
    if (!going.size) return quiet && toast('ok', 'The change is live', 'If a Devlog page is already open, reload it.', ['View Devlog', fresh('/devlog/')]);
    if (Date.now() < until) return (watching = setTimeout(look, 8000));
    going.clear();
    document.querySelectorAll('.post').forEach((li) => li.mark?.());
    if (quiet) toast('bad', 'Saved, but the site has not changed yet', 'The update of the site may have failed. Tell the website team.');
  };
  watching = setTimeout(look, 8000);
}

function picture(p) {
  const box = el('div', { className: 'thumb' });
  const none = () => box.replaceChildren(el('span', { textContent: p.soon ? 'Coming soon' : 'No picture' }));
  if (!p.cover) none();
  else {
    const img = el('img', { alt: '', loading: 'lazy' });
    img.addEventListener('load', () => box.classList.toggle('is-tall', img.naturalHeight > img.naturalWidth));
    img.addEventListener('error', none);
    img.src = SITE + p.cover;
    box.append(img);
  }
  return box;
}
function row(p) {
  const date = p.date ? new Date(p.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : p.soon ? 'Coming soon' : 'No date';
  const path = `/devlog/${p.id}/`;
  const link = hasPage(p)
    ? el('a', { className: 'post__link', href: href(p), target: '_blank', rel: 'noopener', title: 'View post' }, el('span', { textContent: path }), el('b', { textContent: 'View post ↗' }))
    : el('p', { className: 'post__link' }, el('span', { textContent: p.soon ? 'No page yet' : `${path} · no page while it is a draft` }));
  // Not a post yet: a status would not put it on the Devlog, so there is none to pick.
  const card = p.tag === 'dragon' && p.status === 'published';
  const soon = el('p', { className: 'post__soon' }, el('b', { textContent: 'Coming soon' }), card ? 'Only a card on the Project Dragon page. To be a post, it needs its text and a date first.' : 'Not on the site. To be a post, it needs its text and a date first.');
  const select = el('select', { ariaLabel: `Status of ${p.title}` }, ...Object.entries(LABELS).map(([value, textContent]) => el('option', { value, textContent })));
  const was = el('p', { className: 'post__was' });
  const li = el(
    'li',
    { className: 'post' },
    picture(p),
    el('div', { className: 'post__text' }, el('h2', { textContent: p.title }), el('p', { className: 'post__excerpt', textContent: p.excerpt }), link),
    el('p', { className: 'post__date', textContent: date }),
    el('p', { className: 'post__tag' }, el('span', { textContent: TAGS[p.tag] ?? p.tag })),
    el('div', { className: 'post__status' }, ...(p.soon ? [soon] : [select, was])),
  );
  if (p.soon) return li;
  const mark = () => {
    select.value = picked.get(p.id) ?? p.status ?? '';
    select.dataset.status = select.value;
    li.classList.toggle('is-changed', picked.has(p.id));
    was.textContent = picked.has(p.id) ? `was ${LABELS[p.status] ?? 'not readable'}` : going.has(p.id) ? 'Updating the site…' : '';
    was.classList.toggle('is-going', !picked.has(p.id));
  };
  li.mark = mark;
  select.addEventListener('change', () => {
    if (select.value === p.status) picked.delete(p.id);
    else picked.set(p.id, select.value);
    mark();
    bar();
  });
  mark();
  return li;
}

function bar() {
  $('bar').hidden = !picked.size;
  document.body.classList.toggle('has-bar', picked.size > 0);
  $('count').textContent = changes(picked.size);
  $('what').textContent = posts.filter((p) => picked.has(p.id)).map((p) => `${p.title} → ${LABELS[picked.get(p.id)]}`).join(', ');
}
const isIn = (p, key) => key === 'all' || (!p.soon && p.status === key);
// The pills count and filter what is saved, so a row stays in place while its status is being changed.
function pills() {
  const all = { all: 'All', ...LABELS };
  $('pills').replaceChildren(
    ...Object.entries(all).map(([key, label]) => {
      const b = el('button', { type: 'button', ariaPressed: String(shown === key) }, label, el('span', { textContent: posts.filter((p) => isIn(p, key)).length }));
      b.addEventListener('click', () => {
        shown = key;
        [...$('pills').children].forEach((x) => (x.ariaPressed = String(x === b)));
        list();
      });
      return b;
    }),
  );
}
function list() {
  const words = $('search').value.trim().toLowerCase().split(/\s+/);
  const found = posts.filter((p) => {
    const text = `${p.title} ${p.excerpt} ${p.id} ${TAGS[p.tag] ?? p.tag}`.toLowerCase();
    return isIn(p, shown) && words.every((w) => text.includes(w));
  });
  $('posts').replaceChildren(...(found.length ? found.map(row) : [el('li', { className: 'posts__none', textContent: 'No posts here.' })]));
  $('posts').setAttribute('aria-busy', 'false');
}
function draw() {
  pills();
  list();
  bar();
}
async function load() {
  ({ posts } = await call('posts'));
  for (const [id, status] of picked) {
    const p = posts.find((x) => x.id === id);
    if (!p || p.soon || p.status === status) picked.delete(id);
  }
  draw();
}

async function save() {
  const sent = [...picked].map(([id, status]) => ({ id, status, sha: posts.find((p) => p.id === id).sha }));
  if (!sent.length) return toast('');
  const busy = (on) => [$('main'), $('bar')].forEach((x) => (x.inert = on));
  busy(true);
  toast('wait', `Saving ${changes(sent.length)}`);
  try {
    await call('save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ changes: sent }) });
    const only = sent.length === 1 && posts.find((p) => p.id === sent[0].id);
    for (const c of sent) posts.find((p) => p.id === c.id).status = c.status;
    picked.clear();
    watch(sent);
    draw();
    toast('ok', 'Saved', 'The site needs about 2 minutes. A note here says when it is done.', only && hasPage(only) ? ['View post', href(only)] : ['View Devlog', fresh('/devlog/')]);
    // The next save needs the posts' new versions.
    await load().catch((e) => failed(e, 'Saved, but the list could not be read again', start));
  } catch (e) {
    if (e.code === 409) await load().catch(() => {}); // what is there now; the changes stay picked
    failed(e, "Couldn't save", save, e.code === 409 ? ' The list is now up to date: check it first.' : '');
  } finally {
    busy(false);
  }
}
const failed = (e, title, again, more = '') => (e.signedOut ? signInAgain() : toast('bad', title, e.message + more, ['Try again', again]));

const warn = (e) => picked.size && e.preventDefault();
addEventListener('beforeunload', warn);
// Links to the Devlog always open the page as it is now, not the browser's old copy.
for (const kind of ['click', 'auxclick'])
  addEventListener(kind, (e) => {
    const a = e.target.closest?.(`a[href^="${SITE}/devlog/"]`);
    if (a) a.href = fresh(new URL(a.href).pathname);
  }, true);
$('search').addEventListener('input', list);
$('save').addEventListener('click', save);
$('discard').addEventListener('click', () => {
  picked.clear();
  toast('');
  list();
  bar();
});

const menu = (open) => {
  $('me-menu').hidden = !open;
  $('me-open').ariaExpanded = String(open);
};
$('me-open').addEventListener('click', () => menu($('me-menu').hidden));
addEventListener('click', (e) => $('me').contains(e.target) || menu(false));
$('me').addEventListener('focusout', (e) => e.relatedTarget && !$('me').contains(e.relatedTarget) && menu(false));
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || $('me-menu').hidden) return;
  menu(false);
  $('me-open').focus();
});

async function start() {
  toast('');
  try {
    const me = call('me').then(({ email }) => {
      $('email').textContent = email;
      $('face').textContent = email[0].toUpperCase();
      $('me').hidden = false;
    });
    await Promise.all([me, load()]);
  } catch (e) {
    if (!posts.length) $('posts').replaceChildren(el('li', { className: 'posts__none', textContent: 'The posts could not be loaded.' }));
    failed(e, "Couldn't load the posts", start);
  }
}
try {
  for (const [id, status] of JSON.parse(sessionStorage.getItem(KEEP) ?? '[]')) if (LABELS[status]) picked.set(id, status);
} catch {}
sessionStorage.removeItem(KEEP);
start();
