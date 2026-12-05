import { findLesson } from '../app/catalog.js';
import { navigate, replaceRoute } from '../app/router.js';
import { UI } from '../content/index.js';
import { stopModes } from '../modes/performance.js';
import {
  ENERGY_REWARD, completeLesson, completeStep, getResumeStep, isLessonDone, isStepDone, saveLastStep,
} from '../state/progress.js';
import { getDevice } from '../state/settings.js';
import { button } from '../ui/components.js';
import { fitToKeys } from '../ui/instrument/geometry.js';
import { sourcesBadge } from '../ui/sources.js';
import { h } from '../utils/dom.js';
import { createScope } from '../utils/scope.js';
import { VISUALS, WIDGETS } from '../widgets/index.js';
import { createStage } from './stage.js';
import { watchTask } from './task.js';

/** Which element types should not react to the Enter shortcut (Enter already does something there). */
const ENTER_IGNORED = /^(INPUT|TEXTAREA|SELECT|BUTTON|A|SUMMARY)$/;

const SMALL_TOOL_PX = 220;

/** Light up the instrument as the step asks (what to focus, which keys and pads to mark). */
function applyStage(instrument, stage = {}, task = null) {
  instrument.reset();
  instrument.setFocus(stage.focus ?? null);
  instrument.setKeyLabels(stage.labels ?? 'names');
  if (stage.keys) instrument.markKeys(fitToKeys(stage.keys, getDevice()), 'target');
  // A pad task always shows its pad in green, so "press the green pad" is true.
  const pads = stage.pads ?? (task?.type === 'pad' ? [task.index] : null);
  if (pads) instrument.markPads(pads);
}

/** What the step asks the player to do. "The green key" only when a key is really marked in green. */
function taskText(step) {
  const { task } = step;
  const T = UI.lesson.taskHint;
  if (task.type !== 'key' || step.stage?.keys) return T[task.type];
  return task.midi != null || task.pitchClass != null ? T.note : T.anyKey;
}

/**
 * The lesson screen: text on the left (one step at a time), the keyboard on the right.
 * Route: #/lesson/<id>/<step number>. Returns a cleanup function.
 */
export function renderLessonPage(container, [lessonId, stepParam]) {
  const lesson = findLesson(lessonId);
  if (!lesson) {
    container.append(h('p', { class: 'page-message' }, UI.lesson.notFound));
    return undefined;
  }

  const pageScope = createScope();
  let stepScope = createScope(); // everything that belongs to the step on screen
  const stepCount = lesson.steps.length;
  // With no step in the route (picked from a list), open the step where the player stopped.
  let stepIndex = stepParam
    ? Math.min(Math.max((Number(stepParam) || 1) - 1, 0), stepCount - 1)
    : getResumeStep(lesson.id, stepCount);

  const { element: stageElement, instrument } = createStage(pageScope);

  // ----- left column
  const chips = h('nav', { class: 'lesson__chips', 'aria-label': UI.lesson.stepList });
  const stepLabel = h('p', { class: 'sr-only' }); // the chips already show the step on screen
  const stepTitle = h('h1', { class: 'lesson__title' });
  const body = h('div', { class: 'lesson__body' });
  const tool = h('div', { class: 'lesson__tool' });
  const taskNote = h('p', { class: 'sr-only', role: 'status' }); // read aloud when the task is done
  const reward = h('span', { class: 'lesson__reward' });
  const nextButton = button('', { primary: true, onClick: goNext });
  const backButton = button(UI.lesson.back, { onClick: goBack });
  const scrollArea = h('div', { class: 'lesson__scroll' }, stepLabel, stepTitle, body, tool);
  const hintBubble = h('p', { class: 'lesson__bubble', hidden: true });

  const hintLink = h('button', { class: 'link', type: 'button', onclick: toggleHint }, UI.lesson.hintLink);
  const mascot = h('img', { class: 'lesson__mascot', src: 'assets/alien-head.svg', alt: '' });

  const textColumn = h('section', { class: 'lesson__text' },
    h('div', { class: 'lesson__top' },
      h('a', { class: 'lesson__back-link', href: '#/lessons' }, `‹ ${UI.nav.lessons}`),
      h('span', { class: 'lesson__lesson-name' }, UI.lesson.label(lesson.title)),
      chips),
    h('div', { class: 'lesson__card' },
      sourcesBadge(lesson.id),
      scrollArea,
      taskNote,
      h('div', { class: 'lesson__actions' },
        backButton, nextButton, h('span', { class: 'lesson__enter' }, UI.lesson.orEnter), reward)),
    h('div', { class: 'lesson__hint' }, mascot, h('div', null, h('span', null, `${UI.lesson.hintQuestion} `), hintLink, hintBubble)));

  container.append(h('div', { class: 'lesson' }, textColumn, stageElement));

  // ----- behaviour
  function drawChips() {
    chips.replaceChildren(...lesson.steps.map((step, index) => {
      const state = isStepDone(lesson.id, index) ? ' is-done' : '';
      const current = index === stepIndex ? ' is-current' : '';
      return h('button', {
        class: `lesson__chip${state}${current}`, type: 'button', title: step.title,
        'aria-current': index === stepIndex ? 'step' : null, onclick: () => showStep(index),
      }, isStepDone(lesson.id, index) && index !== stepIndex ? '✓' : String(index + 1));
    }));
  }

  function toggleHint() {
    hintBubble.hidden = !hintBubble.hidden;
  }

  function showStep(index) {
    stopModes(); // a latched arpeggio or repeating pad from the last step stops here
    stepScope.dispose();
    stepScope = createScope();
    stepIndex = index;
    const step = lesson.steps[index];

    applyStage(instrument, step.stage, step.task);
    stepLabel.textContent = UI.lesson.stepOf(index + 1, stepCount);
    stepTitle.textContent = step.title;
    body.innerHTML = step.body || '';
    tool.replaceChildren();
    if (step.widget) WIDGETS[step.widget.name](tool, { instrument, scope: stepScope, props: step.widget.props || {} });
    if (step.visual) tool.append(VISUALS[step.visual.name](step.visual.props || {}));
    // "Your turn": one block with what to do now, the small tool for it (a play button and its caption)
    // and, once the task is done, a check. Big panels keep their own place under the text.
    scrollArea.append(tool);
    let action = [...body.querySelectorAll('.do')].at(-1) ?? null;
    if (!action && step.task) {
      action = h('p', { class: 'do' }, taskText(step));
      body.append(action);
    }
    let turn = null;
    if (action) {
      const label = h('span', { class: 'lesson__turn-label' }, UI.lesson.yourTurn);
      turn = h('div', { class: 'lesson__turn' }, label);
      action.before(turn);
      turn.append(action);
      if (tool.childElementCount && tool.offsetHeight <= SMALL_TOOL_PX) turn.append(tool);
    }

    hintBubble.hidden = true;
    hintBubble.textContent = step.hint || UI.lesson.hintFallback;
    reward.textContent = '';
    taskNote.textContent = '';
    if (step.task) {
      watchTask(step.task, stepScope, () => {
        taskNote.textContent = UI.lesson.taskDone;
        if (!turn) return;
        turn.classList.add('is-done');
        turn.querySelector('.lesson__turn-label').textContent = `✓ ${UI.lesson.taskDone}`;
      });
    }

    const isLast = index === stepCount - 1;
    nextButton.textContent = !isLast ? UI.lesson.done : isLessonDone(lesson.id) ? UI.lesson.summary : UI.lesson.finish;
    backButton.hidden = index === 0;
    drawChips();
    replaceRoute(`lesson/${lesson.id}/${index + 1}`);
    saveLastStep(lesson.id, index);
    document.title = `${step.title} · ${lesson.title} · ${UI.brand}`;
    scrollArea.scrollTop = 0;
  }

  function goNext() {
    if (!isStepDone(lesson.id, stepIndex)) {
      completeStep(lesson.id, stepIndex);
      reward.textContent = `✦ +${ENERGY_REWARD.step}`;
    }
    if (stepIndex < stepCount - 1) return showStep(stepIndex + 1);
    completeLesson(lesson.id);
    return navigate(`done/${lesson.id}`);
  }

  function goBack() {
    if (stepIndex > 0) showStep(stepIndex - 1);
  }

  pageScope.listen(window, 'keydown', (event) => {
    if (event.key !== 'Enter' || event.ctrlKey || event.metaKey || event.altKey) return;
    if (ENTER_IGNORED.test(event.target.tagName)) return;
    event.preventDefault();
    goNext();
  });
  pageScope.on('settings:change', () => showStep(stepIndex)); // note names changed: redraw the step
  pageScope.on('progress:change', drawChips);

  showStep(stepIndex);
  return () => {
    stepScope.dispose();
    pageScope.dispose();
  };
}

