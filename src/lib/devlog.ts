import { getCollection, type CollectionEntry } from 'astro:content';
import { hasFile } from './public-file';

export type Post = CollectionEntry<'devlog'>;
/** The label on each post. */
export const TAGS = { dragon: 'Project Dragon', kit: 'RPG Kit', lab: 'Sprite Lab', news: 'Studio news' } as const;
/** The tags with a filter pill, in order. Studio news has none. */
export const FILTERS = ['dragon', 'kit', 'lab'] as const;

export const postHref = (p: Post) => `/devlog/${p.id}/`;
export const postTag = (p: Post) => TAGS[p.data.tag];
/** The list with the post's filter picked, if it has one. */
export const tagHref = (p: Post) => ((FILTERS as readonly string[]).includes(p.data.tag) ? `/devlog/?tag=${p.data.tag}` : undefined);
export const isDragon = (p: Post) => p.data.tag === 'dragon';
export const postDate = (p: Post) => p.data.date?.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
/** The small file of a cover, for cards. */
export const smallCover = (src: string) => {
  const small = src.replace(/(\.\w+)$/, '-sm$1');
  return hasFile(small) ? small : src;
};

const all = await getCollection('devlog', (p) => p.data.status !== 'draft');
// Newest first.
all.sort((a, b) => (b.data.date?.getTime() ?? 0) - (a.data.date?.getTime() ?? 0));

const listed = (p: Post) => p.data.status === 'published';
/** Every post with a page: hidden ones too. */
export const PAGES = all.filter((p) => !p.data.soon);
/** The posts visitors are led to: the list, the home page, the sitemap and so on. */
export const POSTS = PAGES.filter(listed);

/** The listed posts just after and just before this one. */
export const neighbours = (post: Post) => {
  const at = PAGES.indexOf(post);
  return { newer: PAGES.slice(0, at).findLast(listed), older: PAGES.slice(at + 1).find(listed) };
};

/** The list's months, newest first, each with its posts. */
export const MONTHS: { id: string; year: number; name: string; short: string; posts: Post[] }[] = [];
for (const p of POSTS) {
  const date = p.data.date!;
  const id = `m-${date.toISOString().slice(0, 7)}`;
  if (MONTHS.at(-1)?.id !== id) {
    const name = (month: 'long' | 'short') => date.toLocaleDateString('en-US', { month, timeZone: 'UTC' });
    MONTHS.push({ id, year: date.getUTCFullYear(), name: name('long'), short: name('short'), posts: [] });
  }
  MONTHS.at(-1)!.posts.push(p);
}

/** For the Project Dragon page: its posts, then what is coming. */
export const DRAGON_POSTS = [...POSTS.filter(isDragon), ...all.filter((p) => p.data.soon && listed(p) && isDragon(p))];

/** Other posts, those with the same tag first. */
export const morePosts = (post: Post, count = 3) => {
  const shared = (p: Post) => Number(p.data.tag === post.data.tag);
  return POSTS.filter((p) => p.id !== post.id)
    .sort((a, b) => shared(b) - shared(a))
    .slice(0, count);
};
