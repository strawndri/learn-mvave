import { events } from '../utils/events.js';
import { readStored, writeStored } from '../utils/storage.js';

/**
 * Lesson progress and the "energy" score that rewards practice.
 * Stored as { steps: { lessonId: [stepIndex] }, lessons: [lessonId], energy, notes: { lessonId: text },
 * last: { lessonId: stepIndex } }. `last` is the step the player saw last, so a lesson opens where they stopped.
 */

export const ENERGY_REWARD = { step: 10, quizAnswer: 5, lesson: 30 };
const ENERGY_PER_LEVEL = 100;

const data = readStored('progress', { steps: {}, lessons: [], energy: 0, notes: {} });
data.last ??= {}; // older saves have no `last`

function save() {
  writeStored('progress', data);
  events.emit('progress:change');
}

export function addEnergy(amount) {
  data.energy += amount;
  save();
}

export const getEnergy = () => data.energy;
export const getLevel = () => Math.floor(data.energy / ENERGY_PER_LEVEL) + 1;

export const isStepDone = (lessonId, stepIndex) => (data.steps[lessonId] || []).includes(stepIndex);
export const countDoneSteps = (lessonId) => (data.steps[lessonId] || []).length;

/** Mark a step as done; the reward is paid only the first time. */
export function completeStep(lessonId, stepIndex) {
  if (isStepDone(lessonId, stepIndex)) return;
  data.steps[lessonId] = [...(data.steps[lessonId] || []), stepIndex];
  data.energy += ENERGY_REWARD.step;
  save();
}

export const isLessonDone = (lessonId) => data.lessons.includes(lessonId);

export function completeLesson(lessonId) {
  if (isLessonDone(lessonId)) return;
  data.lessons.push(lessonId);
  data.energy += ENERGY_REWARD.lesson;
  save();
}

/** Take the "done" mark back (the energy already earned stays). */
export function reopenLesson(lessonId) {
  data.lessons = data.lessons.filter((id) => id !== lessonId);
  save();
}

export const getLessonNote = (lessonId) => data.notes[lessonId] || '';

export function saveLessonNote(lessonId, text) {
  data.notes[lessonId] = text;
  writeStored('progress', data);
}

/** The step to open when a lesson is picked from a list: the last one seen, else the first not done. */
export function getResumeStep(lessonId, stepCount) {
  const last = data.last[lessonId];
  if (Number.isInteger(last) && last < stepCount) return last;
  for (let index = 0; index < stepCount; index++) if (!isStepDone(lessonId, index)) return index;
  return 0;
}

/** Remember the step on screen. Saved without the change event: nothing on screen depends on it. */
export function saveLastStep(lessonId, stepIndex) {
  if (data.last[lessonId] === stepIndex) return;
  data.last[lessonId] = stepIndex;
  writeStored('progress', data);
}
