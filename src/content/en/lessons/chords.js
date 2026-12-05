// Lesson: Chords
export default {
  id: 'chords',
  module: 'fundamentals',
  title: 'Chords',
  minutes: 12,
  steps: [
    {
      title: 'The triad',
      body: `<p>Three notes, skipping one white key between them: <b>C E G</b>.</p>
<ul>
  <li><b>Major</b>: 4 semitones, then 3. It sounds <i>happy</i>;</li>
  <li><b>Minor</b>: 3 semitones, then 4. It sounds <i>sad</i>.</li>
</ul>`,
      stage: { focus: 'keys', keys: [60, 64, 67] }
    },
    {
      title: 'Explore',
      body: '<p class="do">Play C major, then C minor. Only the middle note changes.</p>',
      stage: { focus: 'keys' },
      widget: { name: 'chordExplorer', props: {} }
    },
    {
      title: 'Chord names',
      body: `<table class="table">
  <tr><th>Symbol</th><th>Name</th><th>Notes</th></tr>
  <tr><td><b>C</b></td><td>C major</td><td>C E G</td></tr>
  <tr><td><b>Cm</b></td><td>C minor</td><td>C E♭ G</td></tr>
  <tr><td><b>C7</b></td><td>C seventh</td><td>C E G B♭</td></tr>
  <tr><td><b>Cmaj7</b></td><td>C major seventh</td><td>C E G B</td></tr>
  <tr><td><b>Csus4</b></td><td>C suspended fourth</td><td>C F G</td></tr>
  <tr><td><b>C/E</b></td><td>C with E in the bass</td><td>E C E G</td></tr>
</table>`
    },
    {
      title: 'Inversions',
      body: '<p>The same notes with a different one at the <i>bottom</i>: C E G, E G C, G C E. This way you move your hand less.</p><p class="do">Try it under "<b>Position</b>".</p>',
      stage: { focus: 'keys' },
      widget: { name: 'chordExplorer', props: {} }
    },
    {
      title: 'Start with these',
      body: `<p>Learn <b>C, F, G and Am</b>. You can play many songs with them.</p>
<table class="table">
  <tr><th>Degree</th><th>I</th><th>ii</th><th>iii</th><th>IV</th><th>V</th><th>vi</th></tr>
  <tr><td>In C</td><td>C</td><td>Dm</td><td>Em</td><td>F</td><td>G</td><td>Am</td></tr>
</table>`
    }
  ]
};
