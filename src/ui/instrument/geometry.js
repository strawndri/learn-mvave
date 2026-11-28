/**
 * Where everything sits on the drawing of each keyboard.
 * Positions are in "device pixels": the body is `width` x `height` and the whole
 * drawing is scaled to fit its container.
 *
 * A control group a model does not have is `null` (or an empty list), and the drawing skips it.
 */

const BLACK_PITCH_CLASSES = [1, 3, 6, 8, 10];

const SMK37 = {
  id: 'smk37',
  name: 'SMK-37',
  width: 953,
  height: 380,
  keys: { first: 48, last: 84 }, // C3 to C6: 37 keys
  labelTops: { wheels: 30, screen: 10, knobs: 6, pads: 60, faders: 10, keys: 192 },
  logo: { left: 25, top: 148 },
  wheels: [
    { id: 'pitch', left: 25, top: 46, width: 40, height: 92 },
    { id: 'modulation', left: 71, top: 46, width: 34, height: 92 },
  ],
  screen: { left: 128, top: 24, width: 76, height: 76, lines: ['Preset-1', 'Octave 0', 'Channel 1', 'Velocity', 'Tempo 90'] },
  screenButtons: { left: 128, tops: [112, 131], width: 80, height: 14, labels: [['KNOB BANK', 'FADER BANK'], ['OCTAVE-', 'OCTAVE+']] },
  knobs: { count: 8, columns: 8, firstCenterX: 259, spacing: 58.4, top: 26, rowSpacing: 0, size: 34 },
  pads: { columns: 8, rows: 2, left: 240, top: 73, width: 52, height: 37, stepX: 58, stepY: 43 },
  transport: { symbols: ['▶', '❚❚', '■', '«', '»', '‹‹', '››', 'LOOP'], top: 158 },
  faders: {
    count: 4,
    firstCenterX: 733,
    spacing: 58,
    slotTop: 28,
    slotHeight: 100,
    capWidth: 30,
    capHeight: 18,
    startValues: [0.55, 0.85, 0.2, 1], // 1 = top of the slot
  },
  buttons: {
    rows: 2, columns: 6, left: 718, top: 150, width: 32, height: 14, stepX: 35, stepY: 19,
    labels: ['ARP', 'REPEAT', 'SCALE', 'CHORD', 'GLOBE', 'BT', 'PATCH', 'PARA', 'FX', 'SEQ', 'PLAY', 'REC'],
  },
  keybed: { left: 28, top: 208, height: 172, whiteWidth: 40, whiteStep: 40.7, blackWidth: 24, blackHeight: 106 },
};

/** The SMK-25: two touch strips, a small display with buttons, 8 knobs (4 x 2), 8 pads (4 x 2), 25 keys, no faders. */
const SMK25 = {
  id: 'smk25',
  name: 'SMK-25',
  width: 750,
  height: 380,
  keys: { first: 48, last: 72 }, // C3 to C5: 25 keys
  labelTops: { wheels: 30, screen: 10, knobs: 6, pads: 14, keys: 192 },
  logo: { left: 25, top: 148 },
  wheels: [
    { id: 'pitch', left: 25, top: 46, width: 34, height: 92 },
    { id: 'modulation', left: 65, top: 46, width: 34, height: 92 },
  ],
  screen: { left: 118, top: 24, width: 76, height: 36, lines: ['120'] },
  screenButtons: { left: 118, tops: [], width: 80, height: 14 },
  knobs: { count: 8, columns: 4, firstCenterX: 322, spacing: 50, top: 26, rowSpacing: 52, size: 34 },
  pads: { columns: 4, rows: 2, left: 495, top: 30, width: 52, height: 42, stepX: 58, stepY: 50 },
  transport: { symbols: [], top: 0 },
  faders: null,
  buttons: {
    rows: 3, columns: 4, left: 118, top: 70, width: 36, height: 18, stepX: 42, stepY: 26,
    labels: ['PLAY', 'STOP', 'REC', 'BT', 'ARP', 'SC/CH', 'KNOB-B', 'PAD-B', 'OCT-', 'OCT+', null, null], // null = no button there
  },
  keybed: { left: 70, top: 208, height: 172, whiteWidth: 40, whiteStep: 40.7, blackWidth: 24, blackHeight: 106 },
};

export const DEVICES = { smk37: SMK37, smk25: SMK25 };
export const DEVICE_IDS = Object.keys(DEVICES);
export const DEFAULT_DEVICE = 'smk37';

/** Positions of every key of a device: [{ midi, black, left, width, height }]. */
export function layoutKeys(device) {
  const { keybed, keys: range } = device;
  const keys = [];
  let whiteKeysBefore = 0;
  for (let midi = range.first; midi <= range.last; midi++) {
    const black = BLACK_PITCH_CLASSES.includes(midi % 12);
    if (black) {
      keys.push({
        midi,
        black,
        left: keybed.left + whiteKeysBefore * keybed.whiteStep - keybed.blackWidth / 2,
        width: keybed.blackWidth,
        height: keybed.blackHeight,
      });
    } else {
      keys.push({ midi, black, left: keybed.left + whiteKeysBefore * keybed.whiteStep, width: keybed.whiteWidth, height: keybed.height });
      whiteKeysBefore += 1;
    }
  }
  return keys;
}

export const keyCount = (device) => device.keys.last - device.keys.first + 1;

/**
 * Move a group of notes by whole octaves so they all land on the device's keys, keeping the
 * shape. Notes that already fit are returned as they are. If the group is wider than the
 * keyboard, it is only moved as far as needed to make the lowest note fit.
 */
export function fitToKeys(midis, device) {
  if (!midis.length) return midis;
  const { first, last } = device.keys;
  const low = Math.min(...midis);
  const high = Math.max(...midis);
  let shift = 0;
  while (high + shift > last && low + shift - 12 >= first) shift -= 12;
  while (low + shift < first) shift += 12;
  return shift ? midis.map((midi) => midi + shift) : midis;
}
