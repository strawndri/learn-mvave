// English display text for the music theory data in src/theory.

export const SCALE_TEXT = {
  major: { label: 'Major', pattern: 'W W H W W W H', feel: 'happy and stable. It is the base scale of Western music.' },
  minor: { label: 'Natural minor', pattern: 'W H W W H W W', feel: 'sad or serious. It uses the same notes as the major scale that starts 3 keys higher.' },
  harmonicMinor: { label: 'Harmonic minor', pattern: 'W H W W H 1½ H', feel: 'dramatic, classical or Arabic sound. The seventh note goes up a half step.' },
  melodicMinor: { label: 'Melodic minor (going up)', pattern: 'W H W W W W H', feel: 'smooth. Often used in jazz.' },
  majorPentatonic: { label: 'Major pentatonic', pattern: 'W W 1½ W 1½', feel: 'five notes that almost never sound wrong. Great for improvising.' },
  minorPentatonic: { label: 'Minor pentatonic', pattern: '1½ W W 1½ W', feel: 'rock and blues. It is also hard to get wrong.' },
  blues: { label: 'Blues', pattern: '1½ W H H 1½ W', feel: 'the minor pentatonic with the "blue note" (flat fifth).' },
  dorian: { label: 'Dorian mode', pattern: 'W H W W W H W', feel: 'minor, but more open. It shows up in a lot of pop and jazz.' },
  mixolydian: { label: 'Mixolydian mode', pattern: 'W W H W W H W', feel: 'major with a touch of blues and rock.' },
  chromatic: { label: 'Chromatic', pattern: 'H H H H H H H H H H H H', feel: 'all 12 notes, one key at a time.' },
};

export const CHORD_TEXT = {
  major: { label: 'Major', feel: 'happy and stable.' },
  minor: { label: 'Minor', feel: 'sad or serious.' },
  diminished: { label: 'Diminished', feel: 'tense and unstable.' },
  augmented: { label: 'Augmented', feel: 'mysterious, seems to float.' },
  sus2: { label: 'Sus2', feel: 'open, with no third (neither happy nor sad).' },
  sus4: { label: 'Sus4', feel: 'hanging, wants to resolve to the major chord.' },
  dominant7: { label: 'Dominant seventh', feel: 'bluesy, wants to move to the next chord.' },
  major7: { label: 'Major seventh', feel: 'smooth and sophisticated.' },
  minor7: { label: 'Minor seventh', feel: 'mellow, common in jazz and soul.' },
  halfDiminished: { label: 'Half diminished', feel: 'dark.' },
};

// Indexed by semitones, 0 (unison) to 12 (octave).
export const INTERVAL_TEXT = [
  { short: 'P1', name: 'Unison', reference: null },
  { short: 'm2', name: 'Minor second', reference: 'Jaws theme' },
  { short: 'M2', name: 'Major second', reference: 'Frère Jacques (the first two notes)' },
  { short: 'm3', name: 'Minor third', reference: 'Greensleeves (the start)' },
  { short: 'M3', name: 'Major third', reference: 'When the Saints Go Marching In (the start)' },
  { short: 'P4', name: 'Perfect fourth', reference: 'Wedding March ("Here comes the bride")' },
  { short: 'A4', name: 'Tritone (augmented fourth)', reference: 'Maria (West Side Story)' },
  { short: 'P5', name: 'Perfect fifth', reference: 'Star Wars theme (the first two notes)' },
  { short: 'm6', name: 'Minor sixth', reference: null },
  { short: 'M6', name: 'Major sixth', reference: 'My Bonnie Lies over the Ocean' },
  { short: 'm7', name: 'Minor seventh', reference: null },
  { short: 'M7', name: 'Major seventh', reference: null },
  { short: 'P8', name: 'Perfect octave', reference: 'Somewhere Over the Rainbow (the first two notes)' },
];
