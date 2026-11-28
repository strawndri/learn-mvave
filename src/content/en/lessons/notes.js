// Lesson: The notes
export default {
  id: 'notes',
  module: 'fundamentals',
  title: 'The notes',
  minutes: 10,
  steps: [
    {
      title: 'Seven names',
      body: `<p>The white keys are called <b>C D E F G A B</b>, and the sequence repeats.</p>
<table class="table">
  <tr><th>C</th><th>D</th><th>E</th><th>F</th><th>G</th><th>A</th><th>B</th></tr>
  <tr><td>Do</td><td>Re</td><td>Mi</td><td>Fa</td><td>Sol</td><td>La</td><td>Si</td></tr>
</table>
<p class="muted">The note names button at the top switches between letters and Do Re Mi.</p>`,
      stage: { focus: 'keys', keys: [60, 62, 64, 65, 67, 69, 71], labels: 'names' }
    },
    {
      title: 'Find the C',
      body: `<p>The black keys come in groups of <b>2</b> and <b>3</b>. <b>C</b> is just to the left of the group of 2.</p>
<div class="callout callout--try"><b>Try it</b><p>Find all the C keys without looking at the names.</p></div>`,
      stage: { focus: 'keys', keys: [60], labels: 'none' },
      task: { type: 'key', pitchClass: 0 },
      hint: 'Play any C.'
    },
    {
      title: 'Black keys',
      body: `<ul>
  <li>The black key to the right of a note is the <b>sharp (♯)</b>: C♯;</li>
  <li>The black key to the left is the <b>flat (♭)</b>: D♭;</li>
  <li>C♯ and D♭ are the same key;</li>
  <li>Between E and F, and between B and C, there is no black key.</li>
</ul>`,
      stage: { focus: 'keys', keys: [61, 63, 66, 68, 70], labels: 'all' }
    },
    {
      title: 'Octaves',
      body: '<p>From one C to the next C is 12 keys: one <b>octave</b>. <b>Middle C</b> (C4) is the second C from the left on your keyboard.</p>',
      stage: { focus: 'keys', keys: [60, 72], labels: 'c' }
    },
    {
      title: 'Practice',
      body: '<p>Say the name of the key that lights up.</p>',
      stage: { focus: 'keys', labels: 'none' },
      widget: { name: 'keyQuiz', props: {} }
    }
  ]
};
