// Lesson: Scale and chord modes
export default {
  id: 'scale-chord',
  module: 'features',
  title: 'Scale and chord modes',
  minutes: 10,
  steps: [
    {
      title: 'Scale mode',
      body: `<p>In <b>scale mode</b> every key you press lands on a note of the scale you choose. A key outside the scale is moved to the nearest scale note, so you cannot play a "wrong" note.</p>
<p>Click <b>SCALE</b> on the drawing, choose C major, and play the black keys. They sound as white keys.</p>
<p class="muted">On the keyboard the screen shows the scale notes in blue. A wrong note shows in grey and is corrected.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'scaleChordPanel', props: {} },
      variants: {
        smk25: {
          title: 'Smart scale',
          body: `<p>With <b>smart scale</b>, every key you press lands on a note of the scale you choose. A key outside the scale is moved to a scale note.</p>
<p>To choose on the keyboard: hold <b>SC/CH</b>, press the key (C to B) on the left side of the keybed, then Major or Minor on the right side. To leave, hold SC/CH and press "off" on the left side.</p>
<p>Here: click <b>SC/CH</b> on the drawing, pick a key and play the black keys.</p>`
        }
      }
    },
    {
      title: 'Scale types',
      body: `<p>The SMK-37 Pro has these scales: Major, Minor, Dorian, Lydian, Major pentatonic, Minor pentatonic and five "World" scales.</p>
<p>Choose a scale and play every key from left to right. Listen to how the mood changes.</p>
<p class="muted">The manual does not say which World scales are inside. The app uses five common ones as examples.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'scaleChordPanel', props: {} },
      variants: {
        smk25: {
          body: `<p>The SMK-25 has major and minor. Try C major and then C minor with the same keys: minor sounds sadder.</p>`
        }
      }
    },
    {
      title: 'Chord mode',
      body: `<p>In <b>chord mode</b> one key plays a whole chord. The key you press is the root of the chord.</p>
<ul>
  <li><b>Chord</b>: Major, Minor, Diminished or Augmented;</li>
  <li><b>Type</b>: Triad (3 notes), or add notes on top: 7th, 9th, 11th, 13th.</li>
</ul>
<p>Click <b>CHORD</b> on the drawing and play one key at a time.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'scaleChordPanel', props: {} },
      variants: {
        smk25: {
          title: 'Smart chord',
          body: `<p>With <b>smart chord</b>, one key plays a whole chord, and every chord fits the key you choose. In C major, D plays D minor and G plays G major, like a real song in C.</p>
<ul>
  <li><b>Type</b>: Triad, 7th, 9th or Random;</li>
  <li><b>Major or minor</b> key, and the key note (C to B).</li>
</ul>
<p class="muted">On the keyboard: hold SC/CH and press the keys on the right side of the keybed. To leave, hold SC/CH and press "off" on the right side.</p>`
        }
      }
    },
    {
      title: 'Both together',
      body: `<p>Scale and chord mode can be on at the same time. Turning one off keeps the other on.</p>
<p>Try it with the arpeggiator too: hold one key in chord mode with ARP on, and the chord plays as an arpeggio.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'scaleChordPanel', props: {} }
    }
  ]
};
