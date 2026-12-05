import { LESSONS as SOURCE_LESSONS, MODULES } from '../content/index.js';
import { UI } from '../content/index.js';
import { getDevice, getProfile } from '../state/settings.js';
import { orderPath } from './path.js';
import { isLessonDone } from '../state/progress.js';

/**
 * Lookups over the lesson list, already adapted to the keyboard the player picked.
 *
 * A lesson or a step can carry `variants: { smk25: { ...fields } }`: those fields replace the
 * default ones on that keyboard (a field set to null is removed, for example a task the model
 * cannot do). Every variant keeps the same number of steps, so saved progress still matches.
 * Text can use {device}, {keys} and {usb}; they are filled from the `devices` words in ui.js.
 * A lesson with `devices: ['smk37']` only shows on those keyboards (for a feature the other one lacks).
 * `getLessons` and `getModules` also follow the player's profile (see path.js): same lessons, another order.
 */

const TEXT_FIELDS = ['title', 'body', 'hint'];

function fillTokens(text, terms) {
  return text.replace(/\{(\w+)\}/g, (match, name) => (name in terms ? String(terms[name]) : match));
}

function applyVariant(item, deviceId, terms) {
  const { variants, ...base } = item;
  const merged = { ...base, ...variants?.[deviceId] };
  for (const [key, value] of Object.entries(merged)) {
    if (value === null) delete merged[key];
    else if (TEXT_FIELDS.includes(key) && typeof value === 'string') merged[key] = fillTokens(value, terms);
  }
  return merged;
}

/** The lesson list as seen on one keyboard ('smk37' | 'smk25'). */
export function lessonsFor(deviceId) {
  const terms = UI.devices[deviceId];
  return SOURCE_LESSONS.filter((lesson) => !lesson.devices || lesson.devices.includes(deviceId)).map((lesson) => {
    const resolved = applyVariant(lesson, deviceId, terms);
    resolved.steps = lesson.steps.map((step) => applyVariant(step, deviceId, terms));
    return resolved;
  });
}

const cache = new Map();
/** The lessons, modules and review marks for the keyboard and the profile of the player. */
function currentPath() {
  const { id } = getDevice();
  const profile = getProfile();
  const key = `${id}|${JSON.stringify(profile)}`;
  if (!cache.has(key)) {
    const all = lessonsFor(id);
    cache.set(key, { ...orderPath(all, MODULES, profile), all });
  }
  return cache.get(key);
}

/** The lesson list for the keyboard picked in the header, in the player's order. */
export const getLessons = () => currentPath().lessons;
/** The modules in the player's order. */
export const getModules = () => currentPath().modules;
/** True for a lesson the player probably knows already (still open, marked as a review). */
export const isReview = (lesson) => currentPath().review.has(lesson.id);

const indexOf = (lesson) => getLessons().findIndex((item) => item.id === lesson.id);

/** A lesson by id. One hidden on this level (the introduction) still opens from its address. */
export const findLesson = (id) => getLessons().find((lesson) => lesson.id === id) ?? currentPath().all.find((lesson) => lesson.id === id);
export const lessonNumber = (lesson) => indexOf(lesson) + 1;
export const moduleOf = (lesson) => MODULES.find((module) => module.id === lesson.module);
export const lessonsInModule = (module) => getLessons().filter((lesson) => lesson.module === module.id);
export const nextLesson = (lesson) => (indexOf(lesson) < 0 ? undefined : getLessons()[indexOf(lesson) + 1]);
export const previousLesson = (lesson) => (indexOf(lesson) < 0 ? undefined : getLessons()[indexOf(lesson) - 1]);

/** The first lesson the player has not finished, or undefined when everything is done. */
export const firstUnfinishedLesson = () => getLessons().find((lesson) => !isLessonDone(lesson.id));

/** 'done', 'current' (the next one to do) or 'open' (available, but not next). */
export function lessonStatus(lesson) {
  if (isLessonDone(lesson.id)) return 'done';
  return firstUnfinishedLesson()?.id === lesson.id ? 'current' : 'open';
}
