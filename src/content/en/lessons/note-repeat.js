// Lesson: Note repeat (SMK-37 Pro only)
export default {
  id: 'note-repeat',
  module: 'features',
  devices: ['smk37'],
  title: 'Note repeat',
  minutes: 5,
  steps: [
    {
      title: 'Hold a pad, it repeats',
      body: `<p>With <b>NOTE REPEAT</b> on, a pad you hold plays again and again, in time. It is great for fast hi-hats and drum rolls.</p>
<p>Click <b>REPEAT</b> on the drawing (it lights up), then hold a pad with the mouse.</p>`,
      stage: { focus: 'pads' },
      task: { type: 'pad', index: 2 },
      widget: { name: 'repeatPanel', props: {} }
    },
    {
      title: 'Settings',
      body: `<ul>
  <li><b>Tempo</b> and <b>Rate</b>: how fast the hits come;</li>
  <li><b>Gate</b>: how long each hit lasts;</li>
  <li><b>Swing</b>: makes the hits groovy;</li>
  <li><b>Latch</b>: the pad keeps repeating after you let go. Press it again to stop.</li>
</ul>
<p class="muted">While Latch is on, the NOTE REPEAT button does not turn the repeat off. Turn Latch off first.</p>`,
      stage: { focus: 'pads' },
      widget: { name: 'repeatPanel', props: {} }
    }
  ]
};
