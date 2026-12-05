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
      body: `<p>The <b>sequencer</b> plays a pattern in a loop, with up to 64 steps. The keyboard keeps 8 patterns and saves every change.</p>
<p class="do">Press <b>SEQ</b> to open it, <b>SEQ PLAY</b> to play or stop and <b>SEQ REC</b> to record.</p>
<p class="muted">With ARP or NOTE REPEAT on, the sequencer does not start.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'sequencer', props: { mode: 'drum' } }
    },
    {
      title: 'Drum mode',
      body: `<p>In <b>Drum mode</b>, each pad is a drum track. Press a pad to <i>choose</i> a track and again to <i>edit</i> its steps.</p>
<p class="do">Make a beat: kick on steps 1, 5, 9 and 13, snare on 5 and 13, hi-hat on the odd steps.</p>`,
      stage: { focus: 'pads' },
      widget: { name: 'sequencer', props: { mode: 'drum' } }
    },
    {
      title: 'Key mode',
      body: `<p>In <b>Key mode</b>, each pad is a step. You record in two ways:</p>
<ul>
  <li><b>By hand</b>: hold the pad of a step and press keys to put the notes in. Press again to take one out;</li>
  <li><b>Step by step</b>: turn SEQ REC on. Each key goes into the current step and moves on. For a chord, press the keys together.</li>
</ul>
<p class="muted">Longer note: hold the first and last step and press the key. Left and Right show the next 16 steps.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'sequencer', props: { mode: 'keys' } }
    },
    {
      title: 'Live mode',
      body: `<p>In <b>Live mode</b> you just <i>play</i>. The sequencer records in <i>real time</i>, with finer timing than steps, and loops it.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'sequencer', props: { mode: 'live' } }
    },
    {
      title: 'Settings',
      body: `<ul>
  <li><b>Step</b>: how many steps the loop has (up to 64);</li>
  <li><b>Gate</b>: how long each note lasts;</li>
  <li><b>Swing</b>: a groovier rhythm;</li>
  <li><b>Tempo</b>: the speed, in BPM;</li>
  <li><b>Rate</b>: the size of one step (1/4 to 1/32, and triplets).</li>
</ul>
<p class="muted">Clear a pattern on the keyboard: hold SEQ, press Right, go to Clear Pattern and press the Reset key (the last C). SAVE stores the pattern.</p>`,
      widget: { name: 'sequencer', props: {} }
    }
  ]
};
