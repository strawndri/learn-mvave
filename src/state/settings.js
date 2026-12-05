import { LANGUAGE } from '../i18n/language.js';
import { setMasterVolume } from '../audio/synth.js';
import { setNotation } from '../theory/notes.js';
import { DEFAULT_DEVICE, DEVICES } from '../ui/instrument/geometry.js';
import { events } from '../utils/events.js';
import { readStored, writeStored } from '../utils/storage.js';

/** User preferences that survive a reload: note naming, volume and which keyboard is drawn. */

const settings = {
  notation: readStored('notation', LANGUAGE === 'pt-BR' ? 'solfege' : 'en'), // 'en' = C D E, 'solfege' = Do Re Mi (Portuguese starts on Do Re Mi)
  volume: readStored('volume', 0.7),
  device: readStored('device', DEFAULT_DEVICE), // 'smk37' | 'smk25'
};
if (!(settings.device in DEVICES)) settings.device = DEFAULT_DEVICE;
if (settings.notation === 'pt') settings.notation = 'solfege'; // saved by the Portuguese version of the site

/** Apply the saved preferences (call once at startup). */
export function initSettings() {
  setNotation(settings.notation);
  setMasterVolume(settings.volume);
}

export const getNotation = () => settings.notation;
export const getVolume = () => settings.volume;
export const getDevice = () => DEVICES[settings.device];
/** False until the player picks a keyboard on the home page (the SMK-37 is used until then). */
export const hasChosenDevice = () => readStored('device', null) !== null;

export function toggleNotation() {
  settings.notation = settings.notation === 'en' ? 'solfege' : 'en';
  writeStored('notation', settings.notation);
  setNotation(settings.notation);
  events.emit('settings:change');
}

export function changeVolume(value) {
  settings.volume = value;
  writeStored('volume', value);
  setMasterVolume(value);
}

export function setDevice(id) {
  if (!(id in DEVICES)) return;
  writeStored('device', id); // also when it is the same: it marks the choice as made
  if (id === settings.device) return;
  settings.device = id;
  events.emit('device:change', DEVICES[id]);
}
