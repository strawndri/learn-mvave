// Lesson: Velocity, pedal and effects
export default {
  id: 'expression',
  module: 'practice',
  title: 'Velocity, pedal and effects',
  minutes: 8,
  steps: [
    {
      title: 'Velocity',
      body: `<p>The harder you press, the louder the sound. In sheet music: <b>p</b> is soft, <b>mf</b> is medium, <b>f</b> is loud.</p>
<p class="muted">On the on-screen keyboard, click lower on the key to play harder.</p>
<p>Listen to the same key played softly and then hard:</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'soundDemo', props: { kind: 'velocity' } }
    },
    {
      title: 'Sustain',
      body: `<p>The sustain pedal is a pedal you plug into the keyboard. While it is pressed, the sound keeps going after you let go of the key. Release the pedal when the chord changes, so the notes do not mix.</p>
<p>Listen to three notes played one by one, and then the same three with the pedal pressed:</p>`,
      widget: { name: 'soundDemo', props: { kind: 'sustain' } }
    },
    {
      title: 'Wheels, knobs and pads',
      body: `<ul>
  <li><b>Pitch bend</b>: bends the note, like a guitar bend, and goes back to the center by itself;</li>
  <li><b>Modulation</b>: makes the note shake a little (vibrato). It stays where you leave it;</li>
  <li><b>Knobs</b>: change a setting in the app, like volume;</li>
  <li><b>Pads</b>: play drum sounds.</li>
</ul>
<p class="muted">If you do not remember the sound of each wheel, go back to the "Meet your keyboard" lesson. Now push up the modulation wheel.</p>`,
      stage: { focus: 'wheels' },
      task: { type: 'wheel', which: 'mod' },
      variants: {
        smk25: {
          title: 'Touch strips, knobs and pads',
          body: `<ul>
  <li><b>Pitch</b>: bends the note, like a guitar bend, and goes back to normal when you lift your finger;</li>
  <li><b>Modulation</b>: makes the note shake a little (vibrato);</li>
  <li><b>Knobs</b>: change a setting in the app, like volume;</li>
  <li><b>Pads</b>: play drum sounds.</li>
</ul>
<p class="muted">If you do not remember the sound of each touch strip, go back to the "Meet your keyboard" lesson. Now slide up the modulation touch strip.</p>`
        }
      }
    },
    {
      title: 'See what the keyboard sends',
      body: '<p>Touch everything on the {device}.</p>',
      stage: { focus: 'keys' },
      widget: { name: 'midiMonitor', props: {} }
    }
  ]
};
