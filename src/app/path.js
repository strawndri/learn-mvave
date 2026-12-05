/**
 * The path through the lessons for one player. Four questions on the home page describe the
 * player; from the answers the lessons are only REORDERED and marked, never hidden, so anyone can
 * still open everything. The one exception is a lesson with `profiles: [...]`, which only appears
 * on those levels (the introduction for people who never touched a MIDI keyboard).
 */

/** The questions in the order they are asked, with the answers in order from least to most. */
export const QUESTIONS = {
  played: ['none', 'little', 'plays'],
  reads: ['no', 'little', 'well'],
  theory: ['nothing', 'basics', 'well'],
  mvave: ['no', 'yes'],
};
export const QUESTION_IDS = Object.keys(QUESTIONS);

const MUSIC_QUESTIONS = ['played', 'reads', 'theory'];

/** 'beginner' | 'intermediate' | 'experienced', or null while no music question is answered. */
export function levelOf(profile) {
  const answered = MUSIC_QUESTIONS.filter((id) => QUESTIONS[id].includes(profile?.[id]));
  if (!answered.length) return null;
  const score = answered.reduce((sum, id) => sum + QUESTIONS[id].indexOf(profile[id]), 0);
  if (score <= 1) return 'beginner';
  return score <= 4 ? 'intermediate' : 'experienced';
}

/** Module order for each level. Whoever knows the theory meets the keyboard's features sooner. */
const MODULE_ORDER = {
  beginner: ['start', 'fundamentals', 'practice', 'features', 'extras'],
  intermediate: ['start', 'fundamentals', 'features', 'practice', 'extras'],
  experienced: ['start', 'features', 'practice', 'fundamentals', 'extras'],
};

/** Modules the player already knows from experience: still there, but marked as a review. */
const REVIEW_MODULES = { experienced: ['fundamentals'] };

/** Lessons about the keyboard itself, for someone who already used an M-VAVE: moved to the end of their module. */
const KEYBOARD_BASICS = ['device', 'connect'];

const rank = (list, id) => {
  const index = list.indexOf(id);
  return index === -1 ? list.length : index;
};

/**
 * @returns {{ lessons: object[], modules: object[], review: Set<string> }}
 *   the lessons and modules in the player's order, and the ids of the lessons to mark as a review.
 */
export function orderPath(lessons, modules, profile) {
  const level = levelOf(profile);
  const knowsKeyboard = profile?.mvave === 'yes';
  // No answers yet: keep the lessons exactly as they are written.
  const moduleOrder = MODULE_ORDER[level] || [];

  const visible = lessons.filter((lesson) => !lesson.profiles || (level && lesson.profiles.includes(level)));
  const position = new Map(visible.map((lesson, index) => [lesson.id, index]));
  const sorted = [...visible].sort((a, b) =>
    (level ? rank(moduleOrder, a.module) - rank(moduleOrder, b.module) : 0)
    || (knowsKeyboard ? KEYBOARD_BASICS.includes(a.id) - KEYBOARD_BASICS.includes(b.id) : 0)
    || position.get(a.id) - position.get(b.id));

  const review = new Set(sorted
    .filter((lesson) => REVIEW_MODULES[level]?.includes(lesson.module) || (knowsKeyboard && KEYBOARD_BASICS.includes(lesson.id)))
    .map((lesson) => lesson.id));

  return {
    lessons: sorted,
    modules: level ? [...modules].sort((a, b) => rank(moduleOrder, a.id) - rank(moduleOrder, b.id)) : modules,
    review,
  };
}
