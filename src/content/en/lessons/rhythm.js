// Lesson: Rhythm
export default {
  id: 'rhythm',
  module: 'fundamentals',
  title: 'Rhythm',
  minutes: 8,
  steps: [
    {
      title: 'Pulse and tempo',
      body: `<ul>
  <li><b>Pulse</b>: the steady beat, like tapping your foot;</li>
  <li><b>Tempo</b>: the speed, in bpm. 60 bpm is one beat per second;</li>
  <li><b>Measure</b>: groups of beats. In 4/4, count 1 2 3 4.</li>
</ul>`
    },
    {
      title: 'Metronome',
      body: '<p>Play one note on each click, at 60 bpm.</p>',
      stage: { focus: 'keys' },
      widget: { name: 'metronome', props: {} }
    },
    {
      title: 'Note lengths',
      body: '<p class="muted">For eighth notes, count "1 and 2 and 3 and 4 and".</p>',
      visual: { name: 'noteValues' }
    }
  ]
};
