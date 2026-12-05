// Lesson: Scale and chord modes
export default {
  id: 'scale-chord',
  module: 'features',
  title: 'Scale and chord modes',
  minutes: 10,
  steps: [
    {
      title: 'Scale mode',
      body: `<p>In <b>scale mode</b>, a key outside the scale goes to the <i>nearest</i> scale note. So there is no "wrong" note.</p>
<p class="do">Click <b>SCALE</b> on the drawing, choose C major, and play the black keys.</p>
<p class="muted">On screen, scale notes are blue and corrected notes are grey.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'scaleChordPanel', props: { only: ['scale'] } },
      variants: {
        smk25: {
          title: 'Smart scale',
          body: `<p>With <b>smart scale</b>, a key outside the scale goes to a scale note.</p>
<p>On the keyboard: hold <b>SC/CH</b>, press a key (C to B) on the left, then Major or Minor on the right. To leave, hold SC/CH and press "off" on the left.</p>
<p class="do">Here: click <b>SC/CH</b>, pick a key and play the black keys.</p>`
        }
      }
    },
    {
      title: 'Scale types',
      body: `<p>The SMK-37 Pro has Major, Minor, Dorian, Lydian, Major pentatonic, Minor pentatonic and five "World" scales.</p>
<p class="do">Choose a scale and play from left to right. Listen to how the mood changes.</p>
<p class="muted">The manual does not say which World scales it has. The app uses five common ones as examples.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'scaleChordPanel', props: { only: ['scale'] } },
      variants: {
        smk25: {
          body: `<p>The SMK-25 has major and minor.</p>
<p class="do">Try C major and then C minor with the same keys: minor sounds sadder.</p>`
        }
      }
    },
    {
      title: 'Chord mode',
      body: `<p>In <b>chord mode</b> one key plays a whole chord. The key is the <i>root</i>.</p>
<ul>
  <li><b>Chord</b>: Major, Minor, Diminished or Augmented;</li>
  <li><b>Type</b>: Triad (3 notes) or with extra notes: 7th, 9th, 11th, 13th.</li>
</ul>
<p class="do">Click <b>CHORD</b> on the drawing and play one key at a time.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'scaleChordPanel', props: { only: ['chord', 'last'] } },
      variants: {
        smk25: {
          title: 'Smart chord',
          body: `<p>With <b>smart chord</b>, one key plays a chord that <i>fits</i> the key. In C major, D plays D minor and G plays G major.</p>
<ul>
  <li><b>Type</b>: Triad, 7th, 9th or Random;</li>
  <li><b>Major or minor</b> key and the key note (C to B).</li>
</ul>
<p class="muted">On the keyboard: hold SC/CH and press the keys on the right. To leave, hold SC/CH and press "off" on the right.</p>`
        }
      }
    },
    {
      title: 'Both together',
      body: `<p>You can turn on scale and chord <i>at the same time</i>. Turning one off does not turn off the other.</p>
<p class="do">Try it with the arpeggiator: with ARP on, hold one key in chord mode and it plays as an arpeggio.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'scaleChordPanel', props: { only: ['scale', 'chord', 'last'] } }
    }
  ]
};
