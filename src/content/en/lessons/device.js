// Lesson: Meet your keyboard
export default {
  id: 'device',
  module: 'start',
  title: 'Meet your keyboard',
  minutes: 10,
  steps: [
    {
      title: 'The two wheels',
      body: `<p>On the left there are two wheels. They change the sound of the note you play:</p>
<ul>
  <li><b>Pitch bend</b> (left): bends the note up or down;</li>
  <li><b>Modulation</b> (right): makes the note shake a little, the <b>vibrato</b>.</li>
</ul>`,
      stage: { focus: 'wheels' },
      variants: {
        smk25: {
          title: 'The two touch strips',
          body: `<p>On the left there are two touch strips. You slide your finger on them to change the sound of the note:</p>
<ul>
  <li><b>Pitch</b> (left): bends the note up or down;</li>
  <li><b>Modulation</b> (right): makes the note shake a little, the <b>vibrato</b>.</li>
</ul>`
        }
      }
    },
    {
      title: 'Pitch bend: bending the note',
      body: `<p>When you change keys, the note <i>jumps</i>. <b>Pitch bend</b> makes the note <i>slide</i> through all the sounds in between, like a guitarist pulling the string. The wheel goes up to 2 keys (2 half steps) up or down and returns to the center by itself.</p>
<p class="do">Press the <b>button</b> to hear the example. Then hold a key and move the <b>left wheel</b>.</p>`,
      stage: { focus: 'wheels' },
      widget: { name: 'soundDemo', props: { kind: 'bend' } },
      task: { type: 'wheel', which: 'pitch' },
      hint: 'Move the left wheel while you hold a key.',
      variants: {
        smk25: {
          body: `<p>When you change keys, the note <i>jumps</i>. <b>Pitch bend</b> makes the note <i>slide</i> through all the sounds in between, like a guitarist pulling the string. The strip goes up to 2 keys (2 half steps) up or down. The middle is the normal note.</p>
<p class="do">Press the <b>button</b> to hear the example. Then hold a key and slide your finger on the <b>left strip</b>.</p>`,
          hint: 'Slide your finger on the left strip while you hold a key.'
        }
      }
    },
    {
      title: 'Modulation: vibrato',
      body: `<p><b>Vibrato</b> is a light shake: the note goes up and down a tiny bit, many times per second. The higher the wheel, the stronger it is. It does not return by itself: move it all the way down to stop.</p>
<p class="do">Press the <b>button</b> to hear the example. Then hold a key and move the <b>right wheel</b> up little by little.</p>`,
      stage: { focus: 'wheels' },
      widget: { name: 'soundDemo', props: { kind: 'vibrato' } },
      task: { type: 'wheel', which: 'mod' },
      hint: 'Move the right wheel while you hold a key.',
      variants: {
        smk25: {
          body: `<p><b>Vibrato</b> is a light shake: the note goes up and down a tiny bit, many times per second. The higher your finger on the strip, the stronger it is. To stop, slide your finger all the way down.</p>
<p class="do">Press the <b>button</b> to hear the example. Then hold a key and slide your finger up the <b>right strip</b>.</p>`,
          hint: 'Slide your finger on the right strip while you hold a key.'
        }
      }
    },
    {
      title: 'Screen',
      body: `<p>The screen shows what the keyboard is doing: the preset, the octave, the MIDI channel and the page of the button you hold (ARP, SCALE, GLOBE...).</p>`,
      stage: { focus: 'screen' },
      variants: {
        smk25: {
          title: 'Display',
          body: `<p>The display has 3 digits and shows values like the tempo (BPM) of the arpeggiator.</p>
<p class="muted">If it blinks by itself, the battery is low: plug in the cable.</p>`
        }
      }
    },
    {
      title: 'Knobs',
      body: `<p>The <b>knobs</b> do not play notes. Each one changes something in the sound app, like the volume or an effect, depending on how the app is set up.</p>
<p class="callout callout--warn">On this site the knobs do nothing useful. <b>Avoid turning them</b>: in some presets they change how high the note sounds and make a strange noise.</p>`,
      stage: { focus: 'knobs' },
      variants: {
        smk25: {
          body: `<p>There are 8 <b>knobs</b>. They do not play notes: each one changes something in the sound app, like the volume or an effect, depending on how the app is set up.</p>
<p>The <b>KNOB-B</b> button switches to a second group (9 to 16): 16 controls with 8 knobs.</p>
<p class="callout callout--warn">On this site the knobs do nothing useful. <b>Avoid turning them</b>: in some presets they change how high the note sounds and make a strange noise.</p>`
        }
      }
    },
    {
      title: 'Pads',
      body: `<p>The <b>pads</b> are squares that you press with your fingertips. Each one plays a drum sound: kick, snare, cymbal. The harder you hit, the louder the sound.</p>`,
      stage: { focus: 'pads', pads: [0] },
      task: { type: 'pad', index: 0 },
      hint: 'Press the green pad, bottom left.',
      variants: {
        smk25: {
          body: `<p>The 8 <b>pads</b> are squares that you press with your fingertips. Each one plays a drum sound: kick, snare, cymbal. The harder you hit, the louder the sound.</p>
<p>The <b>PAD-B</b> button switches to a second group (9 to 16).</p>`
        }
      }
    },
    {
      title: 'Faders: the mixer',
      body: `<p>The <b>faders</b> are bars that slide. In a music app they work like a <i>mixer</i>: each one sets the volume of one part of the sound. Up makes it louder, down makes it quieter.</p>
<p>On this site, with the <b>FADER BANK</b> light off:</p>
<ul>
  <li><b>Fader 1</b>: volume of the <i>keys</i>;</li>
  <li><b>Fader 2</b>: volume of the <i>pads</i>, the drums;</li>
  <li><b>Fader 3</b>: volume of the <i>metronome</i>, the steady click that marks the beat. It is in the playground, since the keyboard has no metronome;</li>
  <li><b>Fader 4</b>: <i>master</i> volume, everything together.</li>
</ul>
<p class="do">Play a few keys and slowly move <b>fader 1</b> down.</p>`,
      stage: { focus: 'faders' },
      task: { type: 'control', group: 'faders', index: 0 },
      hint: 'Slide the first fader, the one on the left.',
      variants: {
        smk25: {
          title: 'ARP',
          body: `<p>The SMK-25 has no faders. In their place it has two buttons that help you play. The first one is <b>ARP</b>, the arpeggiator.</p>
<p>With ARP on, you hold a chord and the keyboard plays its notes <i>one at a time</i>, in time, without stopping. That is how you get the sound of fast notes going up and down.</p>
<p class="muted">To change the settings, hold ARP and press the key marked on the panel. The "The arpeggiator" lesson shows everything.</p>`,
          stage: { focus: 'buttons' },
          task: null,
          hint: null
        }
      }
    },
    {
      title: 'Faders 5 to 8: the effects',
      body: `<p>Press <b>FADER BANK</b> and its light turns on: the same 4 faders become faders 5 to 8. They change the <i>tone</i>, the character of the sound. Down, the effect is off; the higher, the stronger:</p>
<ul>
  <li><b>Fader 5, cutoff</b>: going up, the high sounds fade and it gets muffled, like music heard through a wall;</li>
  <li><b>Fader 6, distortion</b>: makes the sound dirty and rough, like a rock guitar;</li>
  <li><b>Fader 7, reverb</b>: makes it sound like you play in a big room or a church;</li>
  <li><b>Fader 8, delay</b>: repeats each note like an echo that fades away.</li>
</ul>
<p class="muted">The effects apply to everything the site plays. With all 4 faders down, the sound is clean.</p>
<p class="do">Press <b>FADER BANK</b>, play a few keys and slowly move <b>fader 5</b> up.</p>`,
      stage: { focus: 'faders' },
      task: { type: 'control', group: 'faders', index: 4 },
      hint: 'With the FADER BANK light on, slide the first fader.',
      variants: {
        smk25: {
          title: 'SC/CH',
          body: `<p>The second button is <b>SC/CH</b>, for scale and chord. It has two modes:</p>
<ul>
  <li><b>Scale</b>: every key falls inside the chosen scale, so no note sounds wrong;</li>
  <li><b>Chord</b>: each key plays a whole chord, with one finger.</li>
</ul>
<p class="muted">To change the settings, hold SC/CH and press the key marked on the panel. The "Scale and chord modes" lesson shows everything.</p>`,
          stage: { focus: 'buttons' },
          task: null,
          hint: null
        }
      }
    },
    {
      title: 'Buttons',
      body: `<p>OCTAVE- and OCTAVE+ make the keyboard lower or higher. An <b>octave</b> is 12 keys: the same note, lower or higher. Use it when the music needs notes beyond the {keys} keys.</p>
<p>The other buttons turn on functions: ARP, NOTE REPEAT, SCALE, CHORD, GLOBE (settings), BT (Bluetooth), PATCH, PARA and FX (built-in sound) and SEQ (sequencer). Each one has a lesson in "Your keyboard's features".</p>
<p>The USB-C port gives power and connects the keyboard to the computer.</p>`,
      stage: { focus: 'buttons' },
      variants: {
        smk25: {
          body: `<p><b>OCT-</b> and <b>OCT+</b> make the keyboard lower or higher. An <b>octave</b> is 12 keys: the same note, lower or higher. Use it when the music needs notes beyond the 25 keys.</p>
<p class="do">Press both together to go back to normal.</p>
<ul>
  <li><b>PLAY</b>, <b>STOP</b> and <b>REC</b> play, stop and record in the music app;</li>
  <li><b>BT</b> turns on Bluetooth: hold it until the light blinks.</li>
</ul>
<p>The USB port on the back gives power and connects the keyboard to the computer.</p>`
        }
      }
    },
    {
      title: 'Keys',
      body: `<p>The keys play the notes. The harder you press, the louder it is.</p>
<p class="do">Hear the difference:</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'soundDemo', props: { kind: 'velocity' } }
    },
    {
      title: 'If it does not connect',
      body: `<ul>
  <li>Use the cable from the box: some cables only charge;</li>
  <li>Use Chrome or Edge. Safari does not work;</li>
  <li>Close other music apps;</li>
  <li>Reload the page and click Connect again.</li>
</ul>`
    },
    {
      title: 'Find your range',
      body: `<p class="do">Play the key on the far left and the key on the far right.</p>
<p class="muted">If the lowest one is not a C, adjust it with the octave buttons.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'keyFinder', props: {} }
    }
  ]
};
