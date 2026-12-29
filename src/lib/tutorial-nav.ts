// The side menu of every tutorial page: the Ember Oath series, then the short tutorials.
import { TUTORIALS, tutorialHref } from '../data/kit';
import { PARTS, SERIES, SERIES_BASE, partHref } from '../data/ember-oath';

export const tutorialGroups = (here: string) => {
  const item = (href: string, label: string) => ({ href, label, current: href === here });
  return [
    { label: SERIES.title, items: [item(SERIES_BASE, 'Series overview'), ...PARTS.map((p, i) => item(partHref(p.slug), `${i + 1}. ${p.title}`))] },
    { label: 'Short tutorials', items: TUTORIALS.map((t) => item(tutorialHref(t.slug), t.title)) },
  ];
};
