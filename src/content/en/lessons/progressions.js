// Lesson: Chord progressions
export default {
  id: 'progressions',
  module: 'fundamentals',
  title: 'Chord progressions',
  minutes: 10,
  steps: [
    {
      title: 'Degrees',
      body: '<p>Chords get Roman numerals: capital is major, lowercase is minor. <b>I V vi IV</b> in C is <b>C G Am F</b>.</p>'
    },
    {
      title: 'Play along',
      body: '<p>Listen to the progression and play along.</p>',
      stage: { focus: 'keys' },
      widget: { name: 'progressionPlayer', props: {} }
    },
    {
      title: 'Left hand',
      body: `<ul>
  <li>Full chord on beat 1;</li>
  <li>Low note on beat 1 and chord on the others;</li>
  <li>Arpeggio: one note at a time.</li>
</ul>`
    }
  ]
};
