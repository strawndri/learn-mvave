import { readStored, writeStored } from '../utils/storage.js';

/** The languages the site is written in. The first one is the fallback. */
export const LANGUAGES = ['en', 'pt-BR'];

/** The language the browser asks for: Portuguese for any "pt", English for everything else. */
function browserLanguage() {
  const wanted = typeof navigator === 'undefined' ? '' : String(navigator.language || '');
  return wanted.toLowerCase().startsWith('pt') ? 'pt-BR' : 'en';
}

/** The saved choice, or the browser language until the player picks one. */
export function detectLanguage() {
  const saved = readStored('language', null);
  return LANGUAGES.includes(saved) ? saved : browserLanguage();
}

export const LANGUAGE = detectLanguage();

if (typeof document !== 'undefined') document.documentElement.lang = LANGUAGE;

/** Save a language and reload: every text is read once at load time, so a reload is the safe switch. */
export function setLanguage(language) {
  if (!LANGUAGES.includes(language) || language === LANGUAGE) return;
  writeStored('language', language);
  location.reload();
}
