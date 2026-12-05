// Lesson: Velocity, pedal and effects
export default {
  id: 'expression',
  module: 'practice',
  title: 'Velocity, pedal and effects',
  minutes: 8,
  steps: [
    {
      title: 'Velocity',
      body: `<p>The <i>harder</i> you press the key, the <i>louder</i> the sound. In sheet music: <b>p</b> soft, <b>mf</b> medium, <b>f</b> loud.</p>
<p class="muted">On screen, click lower on the key to play harder.</p>
<p class="do">Listen to the same key played softly and then hard:</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'soundDemo', props: { kind: 'velocity' } }
    },
    {
      title: 'Sustain',
      body: `<p>The <b>sustain pedal</b> plugs into the keyboard. While it is down, the sound keeps going after you let go of the key. Release it when the chord changes.</p>
<p class="do">Listen to three notes without the pedal and then with it:</p>`,
      widget: { name: 'soundDemo', props: { kind: 'sustain' } }
    },
    {
      title: 'Wheels, knobs and pads',
      body: `<ul>
  <li><b>Pitch bend</b>: bends the note and goes back to the center <i>by itself</i>;</li>
  <li><b>Modulation</b>: makes the note shake (vibrato). It <i>stays</i> where you leave it;</li>
  <li><b>Knobs</b>: change a setting, like volume;</li>
  <li><b>Pads</b>: play drum sounds.</li>
</ul>
<p class="do">Now push up the <b>modulation</b> wheel.</p>`,
      stage: { focus: 'wheels' },
      task: { type: 'wheel', which: 'mod' },
      variants: {
        smk25: {
          title: 'Touch strips, knobs and pads',
          body: `<ul>
  <li><b>Pitch</b>: bends the note and <i>goes back</i> to normal when you lift your finger;</li>
  <li><b>Modulation</b>: makes the note shake (vibrato);</li>
  <li><b>Knobs</b>: change a setting, like volume;</li>
  <li><b>Pads</b>: play drum sounds.</li>
</ul>
<p class="do">Now slide up the <b>modulation</b> touch strip.</p>`
        }
      }
    },
    {
      title: 'See what the keyboard sends',
      body: '<p class="do">Touch everything on the {device} and see what it sends.</p>',
      stage: { focus: 'keys' },
      widget: { name: 'midiMonitor', props: {} }
    }
  ]
};
