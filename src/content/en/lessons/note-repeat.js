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
      body: `<p>With <b>NOTE REPEAT</b> on, the pad you hold plays again and again, in time.</p>
<p class="do">Click <b>REPEAT</b> on the drawing, then hold a pad with the mouse.</p>`,
      stage: { focus: 'pads' },
      task: { type: 'pad', index: 2 },
      widget: { name: 'repeatPanel', props: { only: ['on'] } }
    },
    {
      title: 'Settings',
      body: `<ul>
  <li><b>Tempo</b> and <b>Rate</b>: how <i>fast</i> the hits come;</li>
  <li><b>Gate</b>: how long each hit <i>lasts</i>;</li>
  <li><b>Swing</b>: groovier hits;</li>
  <li><b>Latch</b>: the pad keeps <i>repeating</i> after you let go.</li>
</ul>
<p class="do">Turn Latch on and let go of the pad. To stop, press the pad again.</p>
<p class="muted">While Latch is on, NOTE REPEAT does not stop the repeat. Turn Latch off first.</p>`,
      stage: { focus: 'pads' },
      widget: { name: 'repeatPanel', props: { only: ['on', 'speed', 'latch'] } }
    }
  ]
};
