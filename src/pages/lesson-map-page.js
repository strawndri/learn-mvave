import {
  firstUnfinishedLesson, getLessons, getModules, isReview, lessonNumber, lessonStatus, lessonsInModule,
} from '../app/catalog.js';
import { UI } from '../content/index.js';
import { isLessonDone } from '../state/progress.js';
import { h } from '../utils/dom.js';

/** A thin bar filled to done / total. */
const progressBar = (done, total, label) => h('div', {
  class: 'map__bar', role: 'progressbar', 'aria-label': label,
  'aria-valuemin': 0, 'aria-valuemax': total, 'aria-valuenow': done,
}, h('i', { style: `width: ${total ? (done / total) * 100 : 0}%` }));

/** One lesson: a round mark (number, check when done), the title and how long it takes. */
function lessonRow(lesson) {
  const status = lessonStatus(lesson);
  return h('li', null, h('a', {
    class: `map__row is-${status}`, href: `#/lesson/${lesson.id}`,
    'aria-current': status === 'current' ? 'step' : null,
  },
  h('span', { class: 'map__mark', 'aria-hidden': 'true' }, status === 'done' ? '✓' : lessonNumber(lesson)),
  h('span', { class: 'map__row-title' },
    lesson.title,
    isReview(lesson) ? h('span', { class: 'map__review', title: UI.lessonMap.reviewHint }, UI.lessonMap.review) : null,
    h('span', { class: 'sr-only' }, ` (${UI.lessonMap.status[status]})`)),
  h('span', { class: 'map__time' }, UI.lessonMap.minutes(lesson.minutes))));
}

/** The lessons grouped by module, with the next lesson on top. Route: #/lessons. */
export function renderLessonMapPage(container) {
  const allLessons = getLessons();
  const doneCount = allLessons.filter((lesson) => isLessonDone(lesson.id)).length;
  const next = firstUnfinishedLesson();
  const summary = UI.lessonMap.summary(doneCount, allLessons.length);

  const header = h('header', { class: 'map__head' },
    h('div', { class: 'map__title' },
      h('h1', null, UI.lessonMap.title),
      h('p', { class: 'muted' }, summary),
      progressBar(doneCount, allLessons.length, summary)),
    h('a', { class: 'map__resume', href: next ? `#/lesson/${next.id}` : '#/free' },
      h('img', { class: 'map__resume-mascot', src: 'assets/alien-head.svg', alt: '' }),
      h('span', { class: 'map__resume-text' },
        h('small', null, next ? UI.lessonMap.continueTitle : UI.lessonMap.allDoneHint),
        h('b', null, next ? next.title : UI.lessonMap.allDone)),
      h('span', { class: 'btn btn--primary' }, next ? (doneCount ? UI.lessonMap.continue : UI.lessonMap.startFirst) : UI.lessonMap.freePlay)));

  const modules = getModules().map((module, index) => {
    const lessons = lessonsInModule(module);
    const done = lessons.filter((lesson) => isLessonDone(lesson.id)).length;
    return h('section', { class: 'map__module' },
      h('h2', null,
        h('span', { class: 'map__numeral' }, index + 1),
        module.title,
        h('small', null, `${done}/${lessons.length}`)),
      h('ol', { class: 'map__rows' }, lessons.map(lessonRow)));
  });

  container.append(h('div', { class: 'map' }, header, h('div', { class: 'map__modules' }, modules)));
  document.title = `${UI.lessonMap.title} · ${UI.brand}`;
}
