// Devlog posts: one Markdown file each in src/content/devlog/. The file name is the slug: /devlog/<file name>/.
// The list, the post pages, "Latest devlog" on the home page, the strip on the Project Dragon page and the sitemap all read them.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const devlog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/devlog' }),
  schema: z.object({
    title: z.string(),
    /** See TAGS in lib/devlog.ts. news has no filter: those posts show under All only. */
    tag: z.enum(['dragon', 'kit', 'lab', 'vn', 'news']),
    /** The day it came out, as 2026-12-29. Sets the order and the month on the list. Every post needs one, unless it is "soon". */
    date: z.coerce.date().optional(),
    /** A picture from public/. Leave out for "Picture to come". Cards use the -sm file next to it when there is one. */
    cover: z.string().optional(),
    /** Never crop the cover (made at 2:1): this colour fills the rest of the frame. at: where the picture stands in it.
        strict: not even the strip of the top that the list's cards take off. */
    frame: z.object({ color: z.string(), at: z.enum(['center', 'bottom']).default('center'), strict: z.boolean().default(false) }).optional(),
    /** The part of a cropped cover to keep in sight, as a CSS object-position: 50% 60%. */
    focus: z.string().optional(),
    summary: z.string(),
    /** published: on the site. hidden: its page works for those who have the link, but nothing leads to it. draft: not on the site at all. */
    status: z.enum(['published', 'draft', 'hidden']).default('published'),
    /** Shorter summary for the narrow cards on the Project Dragon page. */
    strip: z.string().optional(),
    minutes: z.number().optional(),
    /** Not written yet. published: on the list under "Coming soon", with a page that says so. draft: no page, only a faded card on the Project Dragon page (tag dragon). */
    soon: z.boolean().default(false),
  }).refine((p) => p.soon || p.date, { message: 'A post needs a date, or soon: true', path: ['date'] }),
});

export const collections = { devlog };
