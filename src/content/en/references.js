// External material used to explain terms in the lessons. Each item: title, url, the lessons
// that used it (a small star in those lessons lists it) and what it was used for.
export const REFERENCES = [
  {
    title: 'Pitch wheel (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/Pitch_wheel',
    lessons: ['device'],
    used: 'How the pitch bend wheel works, and that the default range is 2 semitones up or down. Used in the lesson "Meet your keyboard".'
  },
  {
    title: 'Vibrato (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/Vibrato',
    lessons: ['device'],
    used: 'The definition of vibrato as a regular change in the pitch of a note. Used in the lesson "Meet your keyboard".'
  },
  {
    title: 'MIDI 1.0 Control Change Messages (MIDI Association)',
    url: 'https://midi.org/midi-1-0-control-change-messages',
    lessons: ['device', 'expression'],
    used: 'The modulation wheel is MIDI control 1 and the sustain pedal is control 64. Used in the lessons "Meet your keyboard" and "Velocity, pedal and effects".'
  },
  {
    title: 'Sustain pedal (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/Sustain_pedal',
    lessons: ['expression'],
    used: 'What the pedal does to the sound after the key is released. Used in the lesson "Velocity, pedal and effects".'
  },
  {
    title: 'MIDI (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/MIDI',
    lessons: ['midi-basics', 'expression', 'glossary'],
    used: 'MIDI sends messages (note, velocity, wheels), not sound. Used in the glossary and in the lesson "Velocity, pedal and effects".'
  }
];
