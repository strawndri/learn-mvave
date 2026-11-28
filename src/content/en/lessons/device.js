// Lesson: Meet your keyboard
export default {
  id: 'device',
  module: 'start',
  title: 'Meet your keyboard',
  minutes: 10,
  steps: [
    {
      title: 'The two wheels',
      body: `<p>On the left of the keyboard there are two wheels. They change the sound of the note you are playing:</p>
<ul>
  <li><b>Pitch bend</b> (the left one): bends the note up or down;</li>
  <li><b>Modulation</b> (the right one): makes the note shake a little. This effect is called <b>vibrato</b>.</li>
</ul>
<p class="muted">In the next steps you hear each effect and then try it.</p>`,
      stage: { focus: 'wheels' },
      variants: {
        smk25: {
          title: 'The two touch strips',
          body: `<p>On the left of the keyboard there are two touch strips. You slide your finger on them to change the sound of the note you are playing:</p>
<ul>
  <li><b>Pitch</b> (the left one): bends the note up or down;</li>
  <li><b>Modulation</b> (the right one): makes the note shake a little. This effect is called <b>vibrato</b>.</li>
</ul>
<p class="muted">In the next steps you hear each effect and then try it.</p>`
        }
      }
    },
    {
      title: 'Pitch bend: bending the note',
      body: `<p>On a piano, to go from one note to another you change keys and the note <i>jumps</i>. Pitch bend makes the note <i>slide</i>, without jumping, through all the sounds between one key and the next.</p>
<p>It is the same effect as when a guitarist pulls the string to the side and the note goes up. Here the wheel goes up and down by up to 2 keys (2 half steps).</p>
<p>Press the button and hear the same note go up, come back, go down and come back.</p>`,
      stage: { focus: 'wheels' },
      variants: {
        smk25: {
          body: `<p>On a piano, to go from one note to another you change keys and the note <i>jumps</i>. Pitch bend makes the note <i>slide</i>, without jumping, through all the sounds between one key and the next.</p>
<p>It is the same effect as when a guitarist pulls the string to the side and the note goes up. Here the pitch strip goes up and down by up to 2 keys (2 half steps). The middle of the strip is the normal note.</p>
<p>Press the button and hear the same note go up, come back, go down and come back.</p>`
        }
      },
      widget: { name: 'soundDemo', props: { kind: 'bend' } }
    },
    {
      title: 'Try pitch bend',
      body: `<p>Hold a key and move the left wheel up and down. Let go of the wheel: it returns to the center by itself and the note goes back to normal.</p>
<p class="muted">Tip: play a long note and move the wheel up slowly. Then try moving it up fast and letting go.</p>`,
      stage: { focus: 'wheels' },
      task: { type: 'wheel', which: 'pitch' },
      hint: 'Move the left wheel while you hold a key.',
      variants: {
        smk25: {
          body: `<p>Hold a key and slide your finger on the left strip, up and down. Lift your finger: the note goes back to normal by itself.</p>
<p class="muted">Tip: play a long note and slide your finger up slowly. Then try sliding up fast and letting go.</p>`,
          hint: 'Slide your finger on the left strip while you hold a key.'
        }
      }
    },
    {
      title: 'Modulation: vibrato',
      body: `<p>Vibrato is a light shake: the note goes up and down a tiny bit, many times per second. Singers and violinists do this to make the note sound more alive, instead of hard and flat.</p>
<p>Press the button and hear the same note straight, then with light vibrato, then with strong vibrato.</p>`,
      stage: { focus: 'wheels' },
      widget: { name: 'soundDemo', props: { kind: 'vibrato' } }
    },
    {
      title: 'Try modulation',
      body: `<p>Hold a key and move the right wheel up little by little. The higher it goes, the stronger the vibrato.</p>
<p class="muted">This wheel does not return by itself. When you finish, move it all the way down to stop the vibrato.</p>`,
      stage: { focus: 'wheels' },
      task: { type: 'wheel', which: 'mod' },
      hint: 'Move the right wheel while you hold a key.',
      variants: {
        smk25: {
          body: `<p>Hold a key and slide your finger up the right strip, little by little. The higher it goes, the stronger the vibrato.</p>
<p class="muted">When you finish, slide your finger all the way down the strip to stop the vibrato.</p>`,
          hint: 'Slide your finger on the right strip while you hold a key.'
        }
      }
    },
    {
      title: 'Screen',
      body: `<p>The 1.54 inch screen shows what the keyboard is doing: the preset, the octave, the MIDI channel, and the page of the button you hold (ARP, SCALE, GLOBE...).</p>
<p class="muted">On the drawing, the screen changes when you turn on a function button.</p>`,
      stage: { focus: 'screen' },
      variants: {
        smk25: {
          title: 'Display',
          body: `<p>The display is small, with 3 digits. It shows values like the tempo (BPM) of the arpeggiator.</p>
<p class="muted">When it blinks by itself, the battery is low: plug in the cable to charge.</p>`
        }
      }
    },
    {
      title: 'Knobs',
      body: `<p>The knobs do not play notes. Each one changes something in the sound app, like the volume or an effect. What each knob changes depends on how the app was set up.</p>
<p class="muted">To see the number each knob sends, use the "MIDI keyboard test" in the playground.</p>`,
      stage: { focus: 'knobs' },
      task: { type: 'control', group: 'knobs', index: 0 },
      hint: 'Turn the first knob.',
      variants: {
        smk25: {
          body: `<p>There are 8 knobs. They do not play notes: each one changes something in the sound app, like the volume or an effect. What each knob changes depends on how the app was set up.</p>
<p>The <b>KNOB-B</b> button switches the 8 knobs to a second group (9 to 16). This gives you 16 controls with 8 knobs.</p>
<p class="muted">To see the number each knob sends, use the "MIDI keyboard test" in the playground.</p>`
        }
      }
    },
    {
      title: 'Pads',
      body: `<p>The pads are squares that you press with your fingertips. Each pad plays a drum sound: kick, snare, cymbal.</p>
<p class="muted">The harder you hit, the louder the sound, like on the keys.</p>`,
      stage: { focus: 'pads', pads: [0] },
      task: { type: 'pad', index: 0 },
      hint: 'Press the first pad.',
      variants: {
        smk25: {
          body: `<p>The 8 pads are squares that you press with your fingertips. Each pad plays a drum sound: kick, snare, cymbal.</p>
<p>The <b>PAD-B</b> button switches to a second group of pads (9 to 16).</p>
<p class="muted">The harder you hit, the louder the sound, like on the keys.</p>`
        }
      }
    },
    {
      title: 'Faders',
      body: `<p>The faders are the bars that slide. Like the knobs, they change something in the app, like the volume of an instrument. Up increases it, down decreases it.</p>
<p class="muted">There are 4 faders. FADER BANK turns them into faders 5 to 8. What each one sends is set with the MIDI Suite app.</p>`,
      stage: { focus: 'faders' },
      task: { type: 'control', group: 'faders', index: 0 },
      hint: 'Slide the first fader.',
      variants: {
        smk25: {
          title: 'ARP and SC/CH',
          body: `<p>The SMK-25 has no faders. Instead, it has two buttons that help you play:</p>
<ul>
  <li><b>ARP</b> (arpeggiator): you hold a chord and the keyboard plays the notes one at a time, at the tempo you choose;</li>
  <li><b>SC/CH</b> (scale and chord): in scale mode, every key falls inside the chosen scale; in chord mode, each key plays a whole chord.</li>
</ul>
<p class="muted">To change the settings, hold ARP or SC/CH and press the key marked on the panel. The manual explains each one.</p>`,
          stage: { focus: 'buttons' },
          task: null,
          hint: null
        }
      }
    },
    {
      title: 'Buttons',
      body: `<p>OCTAVE- and OCTAVE+ make the keyboard lower or higher. An octave is 12 keys: the note is the same, just lower or higher. Use this when the music asks for notes beyond the {keys} keys.</p>
<p>The other buttons turn on the keyboard's functions: ARP, NOTE REPEAT, SCALE, CHORD, GLOBE (settings), BT (Bluetooth), PATCH, PARA and FX (built-in sound) and SEQ (sequencer). Each one has its own lesson in "Your keyboard's features", and on the drawing you can click them.</p>
<p>The USB-C port gives power and connects the keyboard to the computer.</p>`,
      stage: { focus: 'buttons' },
      variants: {
        smk25: {
          body: `<p><b>OCT-</b> and <b>OCT+</b> make the keyboard lower or higher. An octave is 12 keys: the note is the same, just lower or higher. Use this when the music asks for notes beyond the 25 keys. Press both together to go back to normal.</p>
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
      body: `<p>The keys play the notes. More force, more volume. Hear the difference:</p>`,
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
      body: `<p>Play the key on the far left and the key on the far right.</p>
<p class="muted">If the lowest one is not a C, adjust it with the octave buttons.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'keyFinder', props: {} }
    }
  ]
};
