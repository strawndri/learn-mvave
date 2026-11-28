// Lesson: Posture and fingers
export default {
  id: 'posture',
  module: 'fundamentals',
  title: 'Posture and fingers',
  minutes: 8,
  steps: [
    {
      title: 'How to sit',
      body: `<ul>
  <li>Elbows at the height of the keys;</li>
  <li>Straight back and feet on the floor;</li>
  <li>Relaxed shoulders.</li>
</ul>`
    },
    {
      title: 'Hand position',
      body: `<ul>
  <li>Curved fingers, as if you were holding a ball;</li>
  <li>Play with the tips of your fingers;</li>
  <li>Relaxed wrist, not low and not high.</li>
</ul>
<div class="callout callout--warn"><b>Careful</b><p>If it hurts, stop and rest.</p></div>`
    },
    {
      title: 'Finger numbers',
      body: '<p>The thumb is <b>1</b> on both hands.</p>',
      visual: { name: 'hands' }
    },
    {
      title: 'Five fingers',
      body: `<p>One finger on each key, from C to G.</p>
<div class="callout callout--try"><b>Try it</b><p>Play 1 2 3 4 5 4 3 2 1, slowly, with each hand.</p></div>`,
      stage: { focus: 'keys', keys: [60, 62, 64, 65, 67], labels: 'names' },
      widget: {
        name: 'fingering',
        props: { right: { 60: 1, 62: 2, 64: 3, 65: 4, 67: 5 }, left: { 48: 5, 50: 4, 52: 3, 53: 2, 55: 1 } }
      }
    }
  ]
};
