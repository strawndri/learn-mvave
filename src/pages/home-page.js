import { firstUnfinishedLesson } from '../app/catalog.js';
import { navigate } from '../app/router.js';
import { UI } from '../content/index.js';
import { isOnboarded } from '../state/settings.js';
import { openOnboarding } from '../ui/onboarding.js';
import { h } from '../utils/dom.js';

/**
 * The landing page. On the first visit it is only the setup window (keyboard, four questions and
 * the sound check), which cannot be skipped. After that it is a short page about the site with
 * the way into the lessons and the playground. Route: #/home.
 */
export function renderHomePage(container) {
  document.title = UI.brand;
  if (!isOnboarded()) {
    container.replaceChildren(h('div', { class: 'home-wrap' }));
    openOnboarding({ onClose: () => navigate(`lesson/${firstUnfinishedLesson()?.id ?? 'start'}`) });
    return;
  }
  const A = UI.home.about;
  const next = firstUnfinishedLesson();
  container.append(h('div', { class: 'home-wrap' },
    h('section', { class: 'about' },
      h('img', { class: 'about__mascot', src: 'assets/alien-head.svg', alt: '' }),
      h('h1', null, A.title),
      A.body.map((line) => h('p', null, line)),
      h('div', { class: 'about__actions' },
        h('a', { class: 'btn btn--primary btn--big', href: `#/${next ? `lesson/${next.id}` : 'lessons'}` }, A.lessons),
        h('a', { class: 'btn btn--big', href: '#/free' }, A.playground)))));
}
