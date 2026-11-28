import { firstUnfinishedLesson, getLessons } from '../app/catalog.js';
import { navigate } from '../app/router.js';
import { UI } from '../content/pt-BR/ui.js';
import { isLessonDone } from '../state/progress.js';
import { getDevice, hasChosenDevice, setDevice } from '../state/settings.js';
import { DEVICE_IDS, DEVICES } from '../ui/instrument/geometry.js';
import { createInstrument } from '../ui/instrument/smk37.js';
import { h } from '../utils/dom.js';
import { createScope } from '../utils/scope.js';

/**
 * The landing page: the player says which keyboard they have. The lessons, their texts and the
 * drawing follow that choice. Route: #/home. Returns a cleanup function.
 */
export function renderHomePage(container) {
  const scope = createScope();
  const chosen = hasChosenDevice() ? getDevice().id : null;
  const started = getLessons().some((lesson) => isLessonDone(lesson.id));

  const cards = DEVICE_IDS.map((id) => {
    const device = DEVICES[id];
    const isPicked = id === chosen;
    const drawing = h('div', { class: 'home__drawing' });
    const instrument = createInstrument(drawing, { device, minScale: 0.25 });
    scope.add(instrument.destroy);

    return h('article', { class: `home__card${isPicked ? ' is-picked' : ''}` },
      h('div', { class: 'home__card-head' },
        h('h2', null, device.name),
        isPicked ? h('span', { class: 'home__badge' }, UI.home.picked) : null),
      drawing,
      h('ul', { class: 'home__facts' }, UI.home.devices[id].map((fact) => h('li', null, fact))),
      h('button', {
        class: `btn${isPicked ? '' : ' btn--primary'}`, type: 'button', disabled: isPicked,
        onclick: () => {
          setDevice(id);
          navigate(`lesson/${firstUnfinishedLesson()?.id ?? 'start'}`);
        },
      }, isPicked ? UI.home.picked : UI.home.pick(device.name)));
  });

  const next = firstUnfinishedLesson();
  container.append(h('div', { class: 'home' },
    h('header', { class: 'home__head' },
      h('h1', null, UI.home.title),
      h('p', { class: 'muted' }, UI.home.intro)),
    h('h2', { class: 'home__question' }, UI.home.question),
    h('div', { class: 'home__cards' }, cards),
    chosen
      ? h('div', { class: 'home__actions' },
        h('a', { class: 'btn btn--primary btn--big', href: `#/lesson/${next?.id ?? 'start'}` }, started ? UI.home.resume : UI.home.start),
        h('p', { class: 'muted' }, UI.home.later))
      : null));
  document.title = UI.brand;
  return () => scope.dispose();
}
