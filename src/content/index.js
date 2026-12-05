import { LANGUAGE } from '../i18n/language.js';

/**
 * The texts in the language of the page. Code imports from here, never from a language folder.
 * Every language folder (en, pt-BR) has the same files with the same names and keys: the tests
 * check it, so a missing translation fails the build instead of showing a blank.
 */

export const FILES = [
  'ui', 'glossary', 'music-terms', 'songs', 'progressions', 'references', 'study-plan',
  'mode-panels-text', 'sequencer-text', 'sound-lab-text', 'patches', 'lessons/index',
];

/** Load every text file of one language. */
export function loadContent(language) {
  return Promise.all(FILES.map((file) => import(`./${language}/${file}.js`)));
}

const [ui, glossary, terms, songs, progressions, references, plan, panels, sequencer, soundLab, patches, lessons] =
  await loadContent(LANGUAGE);

export const { UI } = ui;
export const { GLOSSARY } = glossary;
export const { SCALE_TEXT, CHORD_TEXT, INTERVAL_TEXT } = terms;
export const { SONGS } = songs;
export const { PROGRESSIONS } = progressions;
export const { REFERENCES, REFERENCES_NOTE } = references;
export const { STUDY_PLAN } = plan;
export const { MODE_PANELS } = panels;
export const { SEQUENCER_TEXT } = sequencer;
export const { SOUND_LAB_TEXT } = soundLab;
export const { BANK_IDS, BANKS, getPatch } = patches;
export const { LESSONS, MODULES } = lessons;
