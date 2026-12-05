import { QUESTIONS, QUESTION_IDS, levelOf } from '../app/path.js';
import { UI } from '../content/index.js';
import { LANGUAGE, setLanguage } from '../i18n/language.js';
import { getDevice, getProfile, hasChosenDevice, setAnswer, setDevice } from '../state/settings.js';
import { h } from '../utils/dom.js';
import { createScope } from '../utils/scope.js';
import { DEVICE_IDS, DEVICES } from './instrument/geometry.js';
import { createInstrument } from './instrument/smk37.js';
import { createSoundCheck } from './sound-check.js';

/**
 * The window that sets the player up, one step at a time, with a progress bar:
 * an introduction, which keyboard they have, four questions about them and
 * a sound check. It is answered once: the window cannot be skipped, and the rest of the site
 * stays locked until it is finished. Every answer is saved as soon as it is given.
 * `onClose` runs when the window closes.
 */
export function openOnboarding({ onClose } = {}) {
  if (document.querySelector('dialog.wizard')) return;
  const T = UI.home.profile;

  const steps = [
    { kind: 'intro' },
    { kind: 'device' },
    ...QUESTION_IDS.map((id) => ({ kind: 'question', id })),
    { kind: 'sound' },
  ];
  const firstReal = 1; // the introduction is not a numbered step
  let index = 0;
  let stepScope = null; // what the current step set up (drawings, sound check)

  /** Where to start: the introduction for a new player, otherwise the first thing not answered yet. */
  function resumeIndex() {
    const profile = getProfile() ?? {};
    const started = hasChosenDevice() || QUESTION_IDS.some((id) => profile[id]);
    if (!started) return 0;
    const open = steps.findIndex((step) => {
      if (step.kind === 'device') return !hasChosenDevice();
      if (step.kind === 'question') return !profile[step.id];
      return step.kind === 'sound';
    });
    return open;
  }

  const dialog = h('dialog', { class: 'wizard', 'aria-labelledby': 'wizard-title' });
  const body = h('div', { class: 'wizard__body' });
  const finish = () => dialog.close();
  const later = (callback) => setTimeout(callback, 220); // lets the chosen answer show before moving on

  const mark = () => h('span', { class: 'wizard__mark', 'aria-hidden': 'true' });

  function introStep() {
    const W = UI.home.welcome;
    return [
      h('h2', { id: 'wizard-title', tabindex: -1 }, W.title),
      h('div', { class: 'wizard__lead' }, W.body.map((line) => h('p', null, line))),
      h('ol', { class: 'wizard__plan' }, W.plan.map((item) => h('li', null, item))),
      h('div', { class: 'wizard__actions' },
        h('button', { class: 'btn btn--primary btn--big', type: 'button', onclick: () => show(index + 1) }, W.start)),
    ];
  }

  function deviceStep() {
    const cards = DEVICE_IDS.map((id) => {
      const drawing = h('div', { class: 'wizard__drawing' });
      stepScope.add(createInstrument(drawing, { device: DEVICES[id], minScale: 0.2, fitHeight: true }).destroy);
      const picked = hasChosenDevice() && getDevice().id === id;
      return h('button', {
        class: 'wizard__device', type: 'button', 'aria-pressed': String(picked),
        onclick: (event) => {
          for (const card of event.currentTarget.parentElement.children) card.setAttribute('aria-pressed', String(card === event.currentTarget));
          setDevice(id);
          later(() => show(index + 1));
        },
      },
      drawing,
      h('span', { class: 'wizard__device-name' }, mark(), DEVICES[id].name),
      h('small', null, UI.home.devices[id].slice(0, 2).join(' · ')));
    });
    return [h('h2', { id: 'wizard-title', tabindex: -1 }, UI.home.question), h('div', { class: 'wizard__devices' }, cards)];
  }

  function questionStep(id) {
    const question = T.questions[id];
    const buttons = QUESTIONS[id].map((answer) => h('button', {
      class: 'wizard__option', type: 'button',
      'aria-pressed': String(getProfile()?.[id] === answer),
      onclick: (event) => {
        setAnswer(id, answer);
        buttons.forEach((button) => button.setAttribute('aria-pressed', String(button === event.currentTarget)));
        later(() => show(index + 1));
      },
    }, mark(), question.options[answer]));
    return [h('h2', { id: 'wizard-title', tabindex: -1 }, question.label), h('div', { class: 'wizard__options' }, buttons)];
  }

  function soundStep() {
    const sound = createSoundCheck({ onHeard: finish });
    stepScope.add(sound.destroy);
    return [sound.element];
  }

  function show(next) {
    stepScope?.dispose();
    stepScope = createScope();
    index = Math.min(next, steps.length - 1);
    const step = steps[index];
    const isIntro = step.kind === 'intro';
    const percent = Math.round((index / (steps.length - 1)) * 100);
    const content = { intro: introStep, device: deviceStep, sound: soundStep, question: () => questionStep(step.id) }[step.kind]();

    body.replaceChildren(
      h('div', { class: 'wizard__top' },
        h('span', { class: 'wizard__eyebrow' }, isIntro ? UI.home.welcome.label : T.stepOf(index - firstReal + 1, steps.length - firstReal)),
        isIntro ? null : h('div', {
          class: 'wizard__bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': percent,
          'aria-label': T.progress,
        }, h('i', { style: `width: ${percent}%` }))),
      h('div', { class: 'wizard__content' }, content),
      h('div', { class: 'wizard__nav' },
        index > firstReal ? h('button', { class: 'link', type: 'button', onclick: () => show(index - 1) }, T.back) : h('span'),
        h('button', { class: 'wizard__lang', type: 'button', onclick: () => setLanguage(LANGUAGE === 'en' ? 'pt-BR' : 'en') }, UI.header.languageHint)));
    // Focus the question itself: screen readers read it, and no button looks pressed before a choice.
    body.querySelector('h2')?.focus({ preventScroll: true });
  }

  dialog.append(h('img', { class: 'wizard__mascot', src: 'assets/alien-head.svg', alt: '' }), body);
  dialog.addEventListener('close', () => {
    stepScope?.dispose();
    dialog.remove();
    onClose?.();
  });
  dialog.addEventListener('cancel', (event) => event.preventDefault()); // Esc does nothing
  document.body.append(dialog);
  show(resumeIndex());
  dialog.showModal();
  body.querySelector('h2')?.focus({ preventScroll: true });
}
