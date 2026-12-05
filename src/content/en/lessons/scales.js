// Lesson: Scales
export default {
  id: 'scales',
  module: 'fundamentals',
  title: 'Scales',
  minutes: 12,
  steps: [
    {
      title: 'Whole step and half step',
      body: `<ul>
  <li><b>Half step</b>: the <i>next</i> key. E to F;</li>
  <li><b>Whole step</b>: <i>skips</i> one key. C to D.</li>
</ul>`,
      stage: { focus: 'keys', keys: [64, 65, 60, 62] }
    },
    {
      title: 'Major scale',
      body: `<p>The pattern is <b>W W H W W W H</b>. In C, you use only white keys.</p>
<p class="do">Change to G, then to F, and see which black keys appear.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'scaleExplorer', props: {} }
    },
    {
      title: 'Major and minor',
      body: `<ul>
  <li>The minor scale has another pattern: <b>W H W W H W W</b>;</li>
  <li>It sounds <i>sadder</i> than the major;</li>
  <li>A minor uses the same keys as C major.</li>
</ul>`,
      stage: { focus: 'keys', keys: [69, 71, 72, 74, 76, 77, 79, 81] }
    },
    {
      title: 'Scale fingering',
      body: `<ul>
  <li>Right hand: 1 2 3, tuck the thumb under, 1 2 3 4 5;</li>
  <li>Left hand: 5 4 3 2 1, cross finger 3 over, 3 2 1.</li>
</ul>`,
      stage: { focus: 'keys', keys: [60, 62, 64, 65, 67, 69, 71, 72] },
      widget: {
        name: 'fingering',
        props: {
          right: { 60: 1, 62: 2, 64: 3, 65: 1, 67: 2, 69: 3, 71: 4, 72: 5 },
          left: { 48: 5, 50: 4, 52: 3, 53: 2, 55: 1, 57: 3, 59: 2, 60: 1 }
        }
      }
    }
  ]
};
