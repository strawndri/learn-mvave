// Chord progressions, written with scale degrees so they work in any key.
// `degree`: position of the chord root in the major scale (1..7); `roman`: how it is written in a score.

export const PROGRESSIONS = [
  {
    id: 'pop', name: 'I V vi IV (the most used in pop)', note: 'The most used progression in pop.',
    chords: [{ degree: 1, chord: 'major', roman: 'I' }, { degree: 5, chord: 'major', roman: 'V' }, { degree: 6, chord: 'minor', roman: 'vi' }, { degree: 4, chord: 'major', roman: 'IV' }],
  },
  {
    id: 'fifties', name: 'I vi IV V (the 50s)', note: 'The sound of old, romantic music.',
    chords: [{ degree: 1, chord: 'major', roman: 'I' }, { degree: 6, chord: 'minor', roman: 'vi' }, { degree: 4, chord: 'major', roman: 'IV' }, { degree: 5, chord: 'major', roman: 'V' }],
  },
  {
    id: 'basic', name: 'I IV V I (the base of everything)', note: 'The three main chords of a key.',
    chords: [{ degree: 1, chord: 'major', roman: 'I' }, { degree: 4, chord: 'major', roman: 'IV' }, { degree: 5, chord: 'major', roman: 'V' }, { degree: 1, chord: 'major', roman: 'I' }],
  },
  {
    id: 'emotional', name: 'vi IV I V (emotional)', note: 'The first one, but starting on the minor chord.',
    chords: [{ degree: 6, chord: 'minor', roman: 'vi' }, { degree: 4, chord: 'major', roman: 'IV' }, { degree: 1, chord: 'major', roman: 'I' }, { degree: 5, chord: 'major', roman: 'V' }],
  },
  {
    id: 'canon', name: 'Pachelbel\'s Canon', note: 'Eight chords that go down step by step.',
    chords: [
      { degree: 1, chord: 'major', roman: 'I' }, { degree: 5, chord: 'major', roman: 'V' }, { degree: 6, chord: 'minor', roman: 'vi' }, { degree: 3, chord: 'minor', roman: 'iii' },
      { degree: 4, chord: 'major', roman: 'IV' }, { degree: 1, chord: 'major', roman: 'I' }, { degree: 4, chord: 'major', roman: 'IV' }, { degree: 5, chord: 'major', roman: 'V' },
    ],
  },
  {
    id: 'jazz', name: 'ii V I (the jazz classic)', note: 'Common in jazz. It uses seventh chords.',
    chords: [{ degree: 2, chord: 'minor7', roman: 'ii7' }, { degree: 5, chord: 'dominant7', roman: 'V7' }, { degree: 1, chord: 'major7', roman: 'Imaj7' }],
  },
  {
    id: 'blues', name: '12-bar blues', note: 'The base of blues and old rock.',
    chords: [
      ...Array.from({ length: 4 }, () => ({ degree: 1, chord: 'dominant7', roman: 'I7' })),
      { degree: 4, chord: 'dominant7', roman: 'IV7' }, { degree: 4, chord: 'dominant7', roman: 'IV7' },
      { degree: 1, chord: 'dominant7', roman: 'I7' }, { degree: 1, chord: 'dominant7', roman: 'I7' },
      { degree: 5, chord: 'dominant7', roman: 'V7' }, { degree: 4, chord: 'dominant7', roman: 'IV7' },
      { degree: 1, chord: 'dominant7', roman: 'I7' }, { degree: 5, chord: 'dominant7', roman: 'V7' },
    ],
  },
];
