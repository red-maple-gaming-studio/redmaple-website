import { getCollection, type CollectionEntry } from 'astro:content';
import { hasFile } from './public-file';

export type Post = CollectionEntry<'devlog'>;
/** In the order of the filter pills. */
export const TAGS = { dragon: 'Project Dragon', design: 'Design', tools: 'Tools', art: 'Art', news: 'Studio news' } as const;

export const postHref = (p: Post) => `/devlog/${p.id}/`;
export const postTag = (p: Post) => TAGS[p.data.tags[0]];
export const isDragon = (p: Post) => p.data.tags.includes('dragon');
export const postDate = (p: Post) => p.data.date?.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
/** The small file of a cover, for cards. */
export const smallCover = (src: string) => {
  const small = src.replace(/(\.\w+)$/, '-sm$1');
  return hasFile(small) ? small : src;
};

const all = await getCollection('devlog');
// Newest first: posts with a date, then the others in their own order.
all.sort((a, b) => (b.data.date?.getTime() ?? 0) - (a.data.date?.getTime() ?? 0) || a.data.order - b.data.order);

export const POSTS = all.filter((p) => !p.data.soon);
/** For the Project Dragon page: its posts, then what is coming. */
export const DRAGON_POSTS = [...POSTS.filter(isDragon), ...all.filter((p) => p.data.soon && isDragon(p))];

/** Other posts, those sharing the most tags first. */
export const morePosts = (post: Post, count = 3) => {
  const shared = (p: Post) => p.data.tags.filter((t) => post.data.tags.includes(t)).length;
  return POSTS.filter((p) => p.id !== post.id)
    .sort((a, b) => shared(b) - shared(a))
    .slice(0, count);
};
