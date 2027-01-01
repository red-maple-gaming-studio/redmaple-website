// The devlog admin page. It only talks to its own Worker; the GitHub token stays there.
const $ = (id) => document.getElementById(id);
const TAGS = { dragon: 'Project Dragon', kit: 'RPG Kit', lab: 'Sprite Lab', news: 'Studio news' };
const LABELS = { published: 'Published', hidden: 'Hidden', draft: 'Draft' };
const SITE = 'https://redmaple.neoprototype.ca';
let posts = [];
const picked = new Map(); // post id -> its new status

const el = (tag, props = {}, ...kids) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
};
const say = (text, kind = 'ok') => {
  $('note').hidden = !text;
  $('note').className = `note note--${kind}`;
  $('note').textContent = text;
};
async function call(path, options) {
  let res;
  try {
    res = await fetch(`api/${path}`, { ...options, redirect: 'manual' });
  } catch {
    throw new Error('No connection. Nothing was saved.');
  }
  // Access sends people whose sign-in ran out to its sign-in page.
  if (res.type === 'opaqueredirect' || res.status === 403) throw new Error('Your sign-in has ended. Reload the page to sign in again.');
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(body.error ?? 'Something went wrong.'), { code: res.status, stale: body.stale });
  return body;
}

function bar() {
  const n = picked.size;
  $('bar').hidden = !n;
  $('count').textContent = `${n} ${n === 1 ? 'change' : 'changes'} not saved`;
}
function row(p) {
  const title = p.status !== 'draft' && !p.soon ? el('a', { href: `${SITE}/devlog/${p.id}/`, target: '_blank', rel: 'noopener', textContent: p.title }) : p.title;
  const date = p.date ? new Date(p.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : p.soon ? 'Coming soon' : 'No date';
  const set = el('fieldset', { className: 'pick' }, el('legend', { className: 'sr', textContent: `Status of ${p.title}` }));
  const li = el('li', { className: 'post' }, el('div', { className: 'post__text' }, el('h2', {}, title), el('p', { textContent: `${TAGS[p.tag] ?? p.tag} · ${date}` })), set);
  for (const [value, label] of Object.entries(LABELS)) {
    const input = el('input', { type: 'radio', name: p.id, value, checked: (picked.get(p.id) ?? p.status) === value });
    input.addEventListener('change', () => {
      if (value === p.status) picked.delete(p.id);
      else picked.set(p.id, value);
      li.classList.toggle('is-changed', picked.has(p.id));
      bar();
    });
    set.append(el('label', {}, input, el('span', { textContent: label })));
  }
  li.classList.toggle('is-changed', picked.has(p.id));
  return li;
}
function draw() {
  $('posts').replaceChildren(...posts.map(row));
  $('posts').setAttribute('aria-busy', 'false');
  bar();
}
async function load() {
  ({ posts } = await call('posts'));
  for (const [id, status] of picked) if (posts.find((p) => p.id === id)?.status === status || !posts.some((p) => p.id === id)) picked.delete(id);
  draw();
}

$('undo').addEventListener('click', () => {
  picked.clear();
  say('');
  draw();
});
$('save').addEventListener('click', async () => {
  const changes = [...picked].map(([id, status]) => ({ id, status, sha: posts.find((p) => p.id === id).sha }));
  const controls = document.querySelectorAll('button, input');
  controls.forEach((c) => (c.disabled = true));
  $('save').textContent = 'Saving…';
  try {
    await call('save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ changes }) });
    picked.clear();
    say('Saved. The site updates in a few minutes.');
    await load();
  } catch (e) {
    say(e.message, 'bad');
    if (e.code === 409) {
      // Show what is there now; the choices not saved stay picked.
      await load().catch(() => {});
      say(`${e.message} The list now shows the newest version. Check your changes and save again.`, 'bad');
    }
  } finally {
    controls.forEach((c) => (c.disabled = false));
    $('save').textContent = 'Save';
  }
});
addEventListener('beforeunload', (e) => picked.size && e.preventDefault());

try {
  const [me] = await Promise.all([call('me'), load()]);
  $('who').textContent = me.email;
} catch (e) {
  $('posts').replaceChildren();
  say(e.message, 'bad');
}
