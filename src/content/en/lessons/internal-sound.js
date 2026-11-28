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
      body: `<p>The SMK-37 Pro has its own sound engine, like the famous <b>Yamaha DX-7</b> from 1983. The DX-7 makes sound with <b>FM synthesis</b>: one wave changes another wave very fast, which gives bright electric pianos, bells and basses.</p>
<p>Press <b>PATCH</b> to turn the built-in sound on. When PATCH is off, the audio out jack is silent.</p>
<p class="muted">Yamaha and DX-7 are trademarks of Yamaha. The keyboard is not a Yamaha product.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'soundLab', props: {} }
    },
    {
      title: 'Listen to the patches',
      body: `<p>A <b>patch</b> is a saved sound. There are four banks: A, B, C and D. On the keyboard, hold PATCH and turn knobs 1 to 4 to choose a patch in bank A, B, C or D.</p>
<p>Click each patch below to hear it, then play it on the keys.</p>
<p class="muted">These are example sounds in the DX-7 style, made by this site. The patches on your keyboard may have other names and sound a bit different. You can also load new patches with MIDI Suite.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'soundLab', props: {} }
    },
    {
      title: 'PARA: shape the sound',
      body: `<ul>
  <li><b>Algorithm</b> (1 to 32): how the parts of the sound (operators) change each other. Each one gives a very different sound;</li>
  <li><b>Feedback</b>: one part changes itself. More feedback gives a richer or harsher sound;</li>
  <li><b>Mono/Poly</b>: Mono plays one note at a time, Poly plays many;</li>
  <li><b>Volume</b>: the level of the built-in sound.</li>
</ul>
<p class="muted">The app copies these in a simpler way than the real engine. You can save them in the current preset on the keyboard.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'soundLab', props: {} }
    },
    {
      title: 'FX: effects',
      body: `<ul>
  <li><b>Cutoff</b>: a filter. Lower makes the sound darker;</li>
  <li><b>Distortion</b>: makes the sound dirty and loud;</li>
  <li><b>Reverb</b>: the sound of a big room;</li>
  <li><b>Delay</b>: echoes.</li>
</ul>
<p>Hold a note and move each one slowly.</p>
<p class="muted">On the keyboard, Latch on these pages keeps the page on the screen, so you can change patches while you play.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'soundLab', props: {} }
    }
  ]
};
