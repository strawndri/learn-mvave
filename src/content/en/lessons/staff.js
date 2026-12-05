// Lesson: Reading music
export default {
  id: 'staff',
  module: 'fundamentals',
  title: 'Reading music',
  minutes: 12,
  steps: [
    {
      title: 'Staff and clefs',
      body: `<ul>
  <li>Notes sit on 5 lines. The higher on the staff, the higher the sound;</li>
  <li><b>Treble clef</b>: <i>right</i> hand;</li>
  <li><b>Bass clef</b>: <i>left</i> hand.</li>
</ul>
<p class="muted">Middle C sits on the short line between the two.</p>`,
      visual: {
        name: 'staff',
        props: { clef: 'grand', notes: [48, 55, 60, 64, 67, 72], labels: true }
      }
    },
    {
      title: 'Line and space names',
      body: `<table class="table">
  <tr><th></th><th>Lines, from bottom to top</th><th>Spaces</th></tr>
  <tr><td><b>Treble clef</b></td><td>E G B D F</td><td>F A C E</td></tr>
  <tr><td><b>Bass clef</b></td><td>G B D F A</td><td>A C E G</td></tr>
</table>`
    },
    {
      title: 'Notes in the treble clef',
      body: '<p>The lines and spaces of the treble clef, with the name of each note.</p>',
      visual: {
        name: 'staff',
        props: { clef: 'treble', notes: [64, 67, 71, 74, 77, 65, 69, 72, 76], labels: true }
      }
    },
    {
      title: 'Signs',
      body: `<ul>
  <li><b>♯</b> <i>raises</i> a half step;</li>
  <li><b>♭</b> <i>lowers</i> a half step;</li>
  <li><b>♮</b> cancels the sign;</li>
  <li><b>p</b> is soft and <b>f</b> is loud.</li>
</ul>`
    },
    {
      title: 'Practice',
      body: '<p class="do">Say the name of the note. You can also play it on the keyboard.</p>',
      stage: { focus: 'keys' },
      widget: { name: 'staffQuiz', props: {} }
    }
  ]
};
