import { REFERENCES, UI } from '../content/index.js';
import { h } from '../utils/dom.js';

/**
 * A small star next to a lesson name. Hovering it (or focusing it) lists the outside sources used
 * to write that lesson. Returns null when the lesson used none.
 */
export function sourcesBadge(lessonId) {
  const used = REFERENCES.filter((ref) => ref.lessons.includes(lessonId));
  if (!used.length) return null;
  return h('span', { class: 'sources', tabindex: 0, 'aria-label': UI.references.hint },
    h('span', { class: 'sources__star', 'aria-hidden': 'true' }, '✦'),
    h('span', { class: 'sources__panel', role: 'tooltip' },
      h('b', null, UI.references.hint),
      h('ul', null, used.map(({ title, url }) =>
        h('li', null, h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, title))))));
}
