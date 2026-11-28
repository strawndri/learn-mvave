// Lesson: Octaves, banks and settings
export default {
  id: 'settings',
  module: 'features',
  title: 'Octaves, banks and settings',
  minutes: 10,
  steps: [
    {
      title: 'Octave and transpose',
      body: `<p><b>OCTAVE-</b> and <b>OCTAVE+</b> move all keys 12 notes down or up. Use them when a song needs notes outside the {keys} keys.</p>
<p>Click OCTAVE+ on the drawing and play the same key: it sounds higher.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'keyboardSettings', props: {} },
      variants: {
        smk25: {
          body: `<p><b>OCT-</b> and <b>OCT+</b> move all keys 12 notes down or up. The further you go, the faster the button light blinks. Press both together to go back to normal.</p>
<p><b>Transpose</b> moves the keys one half step at a time: hold OCT+ or OCT- and turn the transpose knob (knob 8).</p>`
        }
      }
    },
    {
      title: 'Velocity curve',
      body: `<p>The <b>velocity curve</b> decides how hard you must press to play loud. A higher curve makes soft presses louder. Curve 4 plays every note at full volume.</p>
<p>Keys and pads have their own curve. Try curve 1 and curve 4 and play soft.</p>
<p class="muted">On the keyboard: hold GLOBE and turn knob 4 (keys) or knob 5 (pads).</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'keyboardSettings', props: {} },
      variants: {
        smk25: {
          body: `<p>The <b>velocity curve</b> decides how hard you must press to play loud. A higher curve makes soft presses louder. Curve 4 plays every note at full volume.</p>
<p class="muted">On the keyboard: hold KNOB-B and PAD-B together to change the curve of the keys and the pads.</p>`
        }
      }
    },
    {
      title: 'Banks: more controls',
      body: `<ul>
  <li><b>KNOB BANK</b>: the 8 knobs become knobs 9 to 16;</li>
  <li><b>FADER BANK</b>: the 4 faders become faders 5 to 8;</li>
  <li><b>Both together</b>: the 16 pads become pads 17 to 32.</li>
</ul>
<p>Turn on KNOB BANK on the drawing and move the first knob. The MIDI test shows knob 9.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'keyboardSettings', props: {} },
      variants: {
        smk25: {
          body: `<ul>
  <li><b>KNOB-B</b>: the 8 knobs become knobs 9 to 16;</li>
  <li><b>PAD-B</b>: the 8 pads become pads 9 to 16.</li>
</ul>
<p>Turn on KNOB-B on the drawing and move the first knob. The MIDI test shows knob 9.</p>`
        }
      }
    },
    {
      title: 'The Globe menu',
      body: `<p>Hold <b>GLOBE</b> and turn the knobs:</p>
<ul>
  <li><b>Knob 1</b>: preset 1 to 8 (what knobs, pads and faders send, saved with MIDI Suite);</li>
  <li><b>Knob 2</b>: MIDI channel of the keys (1 to 16). Or hold GLOBE and press the key with the channel number;</li>
  <li><b>Knob 3</b>: MIDI channel of the pads. Or hold GLOBE and press pad 1 to 16;</li>
  <li><b>Knobs 4 and 5</b>: velocity curve of keys and pads;</li>
  <li><b>Knob 6</b>: pad aftertouch on or off. When on, pressing a held pad harder sends more messages;</li>
  <li><b>Knob 7</b>: pedal as Sustain or as Expression (a pedal that changes a value smoothly).</li>
</ul>
<p class="muted">GLOBE plus the Right button opens the next page, with factory reset.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'keyboardSettings', props: {} },
      variants: {
        smk25: {
          title: 'Presets',
          body: `<p>The SMK-25 keeps presets: what the knobs and pads send. Hold <b>BT</b> and press <b>PAD-B</b> to choose a preset.</p>
<p>You change what is inside a preset with the CubeSuite app. The knobs can send aftertouch, MIDI CC or pitch, and the pads can send notes, MIDI CC or program change.</p>`
        }
      }
    },
    {
      title: 'Transport buttons',
      body: `<p><b>SEQ PLAY</b> and <b>SEQ REC</b> control the built-in sequencer. The Left and Right buttons send your own MIDI messages, or change pages in a menu.</p>`,
      variants: {
        smk25: {
          body: `<p><b>PLAY</b>, <b>STOP</b> and <b>REC</b> control your music app: play, stop and record. First choose the right preset on the keyboard and set up the keyboard in the app.</p>`
        }
      },
      stage: { focus: 'buttons' }
    }
  ]
};
