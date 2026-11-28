// Lesson: The sequencer (SMK-37 Pro only)
export default {
  id: 'sequencer',
  module: 'features',
  devices: ['smk37'],
  title: 'The sequencer',
  minutes: 15,
  steps: [
    {
      title: 'A loop of steps',
      body: `<p>The <b>sequencer</b> plays a pattern in a loop: up to 64 steps of notes or drums. The keyboard keeps 8 patterns, and every change is saved in the current one.</p>
<p>Press <b>SEQ</b> to open it, <b>SEQ PLAY</b> to play or stop, and <b>SEQ REC</b> to record.</p>
<p class="muted">The sequencer cannot start while ARP or NOTE REPEAT is on.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'sequencer', props: { mode: 'drum' } }
    },
    {
      title: 'Drum mode',
      body: `<p>In <b>Drum mode</b> the 16 pads are 16 drum tracks. Press a pad to choose a track, press it again to edit it, then turn steps on and off.</p>
<p>Make a simple beat: kick on steps 1, 5, 9 and 13, snare on 5 and 13, hi-hat on every odd step.</p>`,
      stage: { focus: 'pads' },
      widget: { name: 'sequencer', props: { mode: 'drum' } }
    },
    {
      title: 'Key mode',
      body: `<p>In <b>Key mode</b> the 16 pads are 16 steps. There are two ways to record:</p>
<ul>
  <li><b>By hand</b>: hold a step pad and press keys to put them in that step. Press a key again to take it out;</li>
  <li><b>Step by step</b>: turn SEQ REC on. Each key you press goes into the current step, and the sequencer moves to the next one. Press several keys together to record a chord.</li>
</ul>
<p class="muted">To make a note last longer, hold the first and the last step together and press the key. Left and Right show the next 16 steps.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'sequencer', props: { mode: 'keys' } }
    },
    {
      title: 'Live mode',
      body: `<p>In <b>Live mode</b> you just play. The sequencer records your notes in real time, with finer timing than steps, and plays them back in a loop.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'sequencer', props: { mode: 'live' } }
    },
    {
      title: 'Settings',
      body: `<ul>
  <li><b>Step</b>: how many steps the loop has (up to 64);</li>
  <li><b>Gate</b>: how long each note lasts;</li>
  <li><b>Swing</b>: a less robotic, groovier feel;</li>
  <li><b>Tempo</b>: the speed in BPM;</li>
  <li><b>Rate</b>: how long one step is (1/4 to 1/32, and triplets).</li>
</ul>
<p class="muted">To clear a pattern on the keyboard: hold SEQ, press the Right button, go to Clear Pattern and press the Reset key (the last C). SAVE stores the pattern by hand.</p>`,
      widget: { name: 'sequencer', props: {} }
    }
  ]
};
