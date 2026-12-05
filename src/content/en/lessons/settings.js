// Lesson: Octaves, banks and settings
export default {
  id: 'settings',
  module: 'features',
  title: 'Octaves, banks and settings',
  minutes: 10,
  steps: [
    {
      title: 'Octave and transpose',
      body: `<p><b>OCTAVE-</b> and <b>OCTAVE+</b> move the keys 12 notes down or up. Use them to play notes outside the {keys} keys.</p>
<p class="do">Click <b>OCTAVE+</b> and play the same key. It sounds <i>higher</i>.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'keyboardSettings', props: { only: ['octave'] } },
      variants: {
        smk25: {
          body: `<p><b>OCT-</b> and <b>OCT+</b> move the keys 12 notes. The further you go, the faster the light blinks. Press both together to reset.</p>
<p class="do">For <b>transpose</b> (one <i>half step</i> at a time), hold <b>OCT+</b> or <b>OCT-</b> and turn knob 8.</p>`
        }
      }
    },
    {
      title: 'Velocity curve',
      body: `<p>The <b>velocity curve</b> sets how hard you must press to play loud. On a higher curve, even a soft touch sounds loud. Curve 4 plays everything at full volume.</p>
<p class="do">Play softly on <b>curve 1</b> and then on <b>curve 4</b>.</p>
<p class="muted">On the keyboard: hold GLOBE and turn knob 4 (keys) or 5 (pads).</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'keyboardSettings', props: { only: ['curves'] } },
      variants: {
        smk25: {
          body: `<p>The <b>velocity curve</b> sets how hard you must press to play loud. On a higher curve, even a soft touch sounds loud. Curve 4 plays everything at full volume.</p>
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
<p class="do">Turn on <b>KNOB BANK</b> and move the first knob. The MIDI test shows knob 9.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'keyboardSettings', props: { only: ['banks'] } },
      variants: {
        smk25: {
          body: `<ul>
  <li><b>KNOB-B</b>: the 8 knobs become knobs 9 to 16;</li>
  <li><b>PAD-B</b>: the 8 pads become pads 9 to 16.</li>
</ul>
<p class="do">Turn on <b>KNOB-B</b> and move the first knob. The MIDI test shows knob 9.</p>`
        }
      }
    },
    {
      title: 'The Globe menu',
      body: `<p class="do">Hold <b>GLOBE</b> and turn the knobs:</p>
<ul>
  <li><b>Knob 1</b>: preset 1 to 8;</li>
  <li><b>Knob 2</b>: MIDI channel of the keys (1 to 16);</li>
  <li><b>Knob 3</b>: MIDI channel of the pads;</li>
  <li><b>Knobs 4 and 5</b>: velocity curve of keys and pads;</li>
  <li><b>Knob 6</b>: pad aftertouch. When on, pressing a held pad harder sends more messages;</li>
  <li><b>Knob 7</b>: pedal as Sustain or Expression (changes a value smoothly).</li>
</ul>
<p class="muted">GLOBE and the Right button open the page with the factory reset.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'keyboardSettings', props: { only: ['reset'] } },
      variants: {
        smk25: {
          title: 'Presets',
          body: `<p>The SMK-25 <b>presets</b> set what knobs and pads send. You edit them in CubeSuite.</p>
<p class="do">Hold <b>BT</b> and press <b>PAD-B</b> to choose one.</p>`
        }
      }
    },
    {
      title: 'Transport buttons',
      body: `<p><b>SEQ PLAY</b> and <b>SEQ REC</b> control the built-in sequencer. Left and Right send the MIDI you set or change the menu page.</p>`,
      variants: {
        smk25: {
          body: `<p><b>PLAY</b>, <b>STOP</b> and <b>REC</b> control your music app. First choose the right preset and set up the keyboard in the app.</p>`
        }
      },
      stage: { focus: 'buttons' }
    }
  ]
};
