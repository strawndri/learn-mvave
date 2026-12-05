import { UI } from '../../content/index.js';
import { FIRST_PAD_NOTE } from '../../input/note-input.js';
import { arm, clearBindings, describeSource, getArmed, isLearning, setLearning, sourceFor } from '../../input/midi-learn.js';
import { h } from '../../utils/dom.js';

/**
 * The playground side of MIDI learn (see input/midi-learn.js): a button that turns learn mode on,
 * a bar that says what to do, and the badges on the settings that have a control.
 *
 * Every element with `data-learn="<id>"` inside `page` is a setting. In learn mode a click on one
 * arms it instead of using it (the select does not open, the fader does not move), and the next
 * knob, fader or pad of the real keyboard is bound to it. Everything else on the page (the dock
 * tabs, the keys) keeps working, so the dock tools can be opened and learned too.
 */
export function createLearnControls(page, scope) {
  const T = UI.freePlay.learn;
  const message = h('span', { class: 'learn-bar__text' });
  const bar = h('div', { class: 'learn-bar', hidden: true, role: 'status' },
    h('i', { class: 'learn-bar__dot' }),
    message,
    h('button', { class: 'btn learn-bar__button', type: 'button', onclick: () => clearBindings() }, T.clear),
    h('button', { class: 'btn btn--primary learn-bar__button', type: 'button', onclick: () => setLearning(false) }, T.done));
  const button = h('button', { class: 'btn learn-button', type: 'button', title: T.hint, onclick: () => setLearning(!isLearning()) },
    h('i', { class: 'learn-button__icon' }), T.button);

  /** Badges and the armed setting, painted from the bindings. */
  function paint() {
    const armed = getArmed();
    page.querySelectorAll('[data-learn]').forEach((element) => {
      const key = sourceFor(element.dataset.learn);
      if (key) element.dataset.learnSource = describeSource(key, FIRST_PAD_NOTE);
      else delete element.dataset.learnSource;
      element.classList.toggle('is-armed', armed === element.dataset.learn);
    });
  }

  function show() {
    const on = isLearning();
    page.classList.toggle('is-learning', on);
    bar.hidden = !on;
    button.classList.toggle('is-active', on);
    button.setAttribute('aria-pressed', String(on));
    message.replaceChildren(getArmed() ? h('b', null, T.waiting) : T.hint, ' ', h('small', null, T.knobs));
    paint();
  }

  // Panels redraw themselves (another bank, another dock tool): paint the new elements too.
  let frame = 0;
  const observer = new MutationObserver(() => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(paint);
  });
  observer.observe(page, { childList: true, subtree: true });
  scope.add(() => { observer.disconnect(); cancelAnimationFrame(frame); });

  // In learn mode a setting is picked, not used: stop the press before the control sees it.
  const learnable = (event) => (isLearning() && !bar.contains(event.target) ? event.target.closest?.('[data-learn]') : null);
  const block = (event) => {
    if (!learnable(event)) return;
    event.preventDefault();
    event.stopPropagation();
  };
  scope.listen(page, 'pointerdown', block, true);
  scope.listen(page, 'mousedown', block, true);
  scope.listen(page, 'click', (event) => {
    const element = learnable(event);
    if (!element) return;
    event.preventDefault();
    event.stopPropagation();
    arm(element.dataset.learn);
  }, true);

  scope.on('learn:change', show);
  // Leaving the page ends learn mode, so a click elsewhere on the site is a normal click.
  scope.add(() => { if (isLearning()) setLearning(false); });
  show();
  return { button, bar };
}
