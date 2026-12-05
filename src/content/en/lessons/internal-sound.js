// Lesson: The built-in sound (SMK-37 Pro only)
export default {
  id: 'internal-sound',
  module: 'features',
  devices: ['smk37'],
  title: 'The built-in sound',
  minutes: 12,
  steps: [
    {
      title: 'A synth inside',
      body: `<p>The SMK-37 Pro has its own sound engine, in the style of the <b>Yamaha DX-7</b>. It uses <b>FM synthesis</b>: one wave changes another very fast. It gives electric pianos, bells and basses.</p>
<p class="do">Press <b>PATCH</b> to turn the built-in sound on. When it is off, the audio out is silent.</p>
<p class="muted">Yamaha and DX-7 are trademarks of Yamaha. The keyboard is not a Yamaha product.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'soundLab', props: { only: ['power'] } }
    },
    {
      title: 'Listen to the patches',
      body: `<p>A <b>patch</b> is a saved sound, in four banks: A, B, C and D. On the keyboard, hold PATCH and turn knobs 1 to 4 to choose the bank.</p>
<p class="do">Click each patch to hear it and play it on the keys.</p>
<p class="muted">These are example sounds made by this site. The ones on your keyboard may have other names. New patches load with MIDI Suite.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'soundLab', props: { only: ['power', 'patches'] } }
    },
    {
      title: 'PARA: shape the sound',
      body: `<ul>
  <li><b>Algorithm</b> (1 to 32): how the parts of the sound (operators) change each other. Each one sounds very different;</li>
  <li><b>Feedback</b>: one part changes itself. More feedback makes the sound harsher;</li>
  <li><b>Mono/Poly</b>: Mono plays <i>one note at a time</i>, Poly plays <i>many</i>;</li>
  <li><b>Volume</b>: the level of the built-in sound.</li>
</ul>
<p class="do">Change the algorithm and play the same note.</p>
<p class="muted">The app copies this in a simpler way than the real engine.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'soundLab', props: { only: ['play', 'para'] } }
    },
    {
      title: 'FX: effects',
      body: `<ul>
  <li><b>Cutoff</b>: a filter. Lower makes the sound <i>darker</i>;</li>
  <li><b>Distortion</b>: makes the sound dirty and loud;</li>
  <li><b>Reverb</b>: the sound of a big room;</li>
  <li><b>Delay</b>: echoes.</li>
</ul>
<p class="do">Hold a note and move each one slowly.</p>
<p class="muted">On the keyboard, Latch keeps the page on screen while you play.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'soundLab', props: { only: ['play', 'fx'] } }
    }
  ]
};
