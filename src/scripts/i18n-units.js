// The pieces of text on a docs, API or tutorial page that get translated. Used in the browser (lang.ts) and by tools/i18n/extract.mjs.
// A piece is an element that holds only text and inline elements. Its key is its English text with the inline elements
// numbered: <1>words</1> can be translated, <2=GameDatabase/> (code, names) is moved as it is.
const INLINE = new Set(['A', 'B', 'STRONG', 'EM', 'I', 'SMALL', 'SPAN', 'CODE', 'KBD', 'BR', 'MARK', 'SUB', 'SUP']);
// Never translated here: code, type and member names, and text with its own translation (data-t).
const KEEP = 'code, kbd, pre, .aname, .atype, [data-t], [translate=no], svg';
const SKIP = `${KEEP}, script, style, noscript, canvas, iframe, .akindc`;
const WORD = /\p{L}{2}/u;

const clean = (s) => s.replace(/\s+/g, ' ');
const isInline = (el) => INLINE.has(el.tagName) && !el.matches('.step__n') && [...el.children].every(isInline);
/** A link to a type or member of the API, by its name. */
const isName = (el) => el.matches('a[href^="/kit/api/"]') && /^[\w.]+(\(.*\))?$/.test(el.textContent.trim()) && !/^(API|Overview)$/.test(el.textContent.trim());

function template(el) {
  const parts = [];
  const walk = (n) => {
    let out = '';
    for (const c of n.childNodes) {
      if (c.nodeType === 3) out += clean(c.data).replace(/</g, '‹');
      else if (c.nodeType === 1) {
        const i = parts.push(c);
        if (c.matches(KEEP) || isName(c) || !WORD.test(c.textContent)) out += `<${i}=${clean(c.textContent).replace(/[<>]/g, '')}/>`;
        else out += `<${i}>${walk(c)}</${i}>`;
      }
    }
    return out;
  };
  const all = clean(walk(el));
  return { key: all.trim(), before: /^ /.test(all) ? ' ' : '', after: / $/.test(all) ? ' ' : '', parts };
}

/** Every piece under root. */
export function units(root) {
  const out = [];
  const visit = (el) => {
    if (el.matches(SKIP) || isName(el)) return;
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && WORD.test(n.data));
    if (own && [...el.children].every(isInline)) {
      const t = template(el);
      if (WORD.test(t.key.replace(/<\d+=.*?\/>/g, ''))) out.push({ el, ...t });
      return;
    }
    if (own)
      // Text beside a block: each run of text gets its own span.
      for (const n of [...el.childNodes]) {
        if (n.nodeType !== 3 || !WORD.test(n.data)) continue;
        const s = el.ownerDocument.createElement('span');
        n.replaceWith(s);
        s.append(n);
      }
    [...el.children].forEach(visit);
  };
  visit(root);
  return out;
}

/** Puts a text (the key for English, or a translation of it) into its element. */
export function render(unit, text) {
  const fill = (el, s, edge) => {
    const nodes = [];
    const re = /<(\d+)=.*?\/>|<(\d+)>(.*?)<\/\2>/gs;
    let at = 0;
    for (const m of s.matchAll(re)) {
      nodes.push(s.slice(at, m.index).replace(/‹/g, '<'));
      const part = unit.parts[(m[1] ?? m[2]) - 1];
      if (m[2]) fill(part, m[3]);
      nodes.push(part);
      at = m.index + m[0].length;
    }
    nodes.push(s.slice(at).replace(/‹/g, '<'));
    if (edge) nodes.unshift(unit.before), nodes.push(unit.after);
    el.replaceChildren(...nodes.filter((n) => n !== ''));
  };
  fill(unit.el, text, true);
}

const ATTRS = ['alt', 'aria-label', 'placeholder'];
/** The attributes people read or hear, as { el, name, key }. */
export const attrs = (root) =>
  ATTRS.flatMap((name) =>
    [...root.querySelectorAll(`[${name}]`)]
      .filter((el) => WORD.test(el.getAttribute(name)) && !el.matches('[data-docs-q], .ahash, .atree__row > button'))
      .map((el) => ({ el, name, key: clean(el.getAttribute(name)).trim() })),
  );
