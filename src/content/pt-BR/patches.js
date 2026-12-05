// Portuguese names for the SMK-37 Pro example sounds. The sound data comes from the English file.
import { BANK_IDS, BANKS as EN_BANKS } from '../en/patches.js';

const BANK_NAMES = ['Teclas', 'Baixos e solos', 'Metais, cordas e pads', 'Sinos e efeitos', 'Solos de sintetizador', 'Baixos e pads de sintetizador', 'Vozes e diversão', 'Mundo e cordas dedilhadas'];

const PATCH_NAMES = [
  ['Piano elétrico', 'Piano brilhante', 'Clavinet', 'Cravo', 'Vibrafone', 'Marimba', 'Celesta', 'Órgão'],
  ['Baixo sintetizado', 'Baixo slap', 'Baixo acústico', 'Sub baixo', 'Lead quadrado', 'Lead serra', 'Lead sync', 'Lead assobio'],
  ['Seção de metais', 'Trompete', 'Cordas', 'Cordas lentas', 'Pad quente', 'Pad de vidro', 'Coro', 'Pad com varredura'],
  ['Sinos tubulares', 'Sino de igreja', 'Glockenspiel', 'Caixa de música', 'Batida de metal', 'Drone sombrio', 'Vento de ruído', 'Tiro de laser'],
  ['Lead de borracha', 'Lead anos 80', 'Supersaw', 'Chiptune', 'Lead ácido', 'Metais de sintetizador', 'Lead suave', 'Pluck'],
  ['Baixo analógico', 'Baixo ácido', 'Baixo reese', 'Baixo de pulso', 'Pad analógico', 'Cordas anos 80', 'Pad com varredura lenta', 'Pluck de arpejo'],
  ['Voz de desenho', 'Coro aah', 'Coro uuh', 'Voz de robô', 'Talk box', 'Kazoo', 'Teremim', 'Ocarina'],
  ['Kalimba', 'Steel drum', 'Koto', 'Cítara', 'Banjo', 'Harpa', 'Flauta de pã', 'Acordeão'],
];

if (EN_BANKS.length !== BANK_NAMES.length || EN_BANKS.length !== PATCH_NAMES.length) {
  throw new Error(`pt-BR patches: expected ${EN_BANKS.length} banks, got ${BANK_NAMES.length} names and ${PATCH_NAMES.length} patch lists`);
}
EN_BANKS.forEach((bank, i) => {
  if (bank.patches.length !== PATCH_NAMES[i].length) {
    throw new Error(`pt-BR patches: bank ${bank.id} has ${bank.patches.length} patches, got ${PATCH_NAMES[i].length} names`);
  }
});

export { BANK_IDS };

export const BANKS = EN_BANKS.map((bank, i) => ({
  ...bank,
  name: BANK_NAMES[i],
  patches: bank.patches.map((patch, j) => ({ ...patch, name: PATCH_NAMES[i][j] })),
}));

/** The patch at a bank (0..7) and an index (0..7). */
export const getPatch = (bank, index) => BANKS[bank]?.patches[index];
