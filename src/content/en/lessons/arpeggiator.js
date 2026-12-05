// Lesson: The arpeggiator (ARP)
export default {
  id: 'arpeggiator',
  module: 'features',
  title: 'The arpeggiator',
  minutes: 10,
  steps: [
    {
      title: 'What it does',
      body: `<p>An <b>arpeggio</b> is a chord played one note at a time. With <b>ARP</b> on, the keyboard plays the notes of your chord by itself, in time.</p>
<p class="do">Click <b>ARP</b> (it lights up) and hold C, E and G.</p>`,
      stage: { focus: 'buttons', keys: [60, 64, 67] },
      widget: { name: 'arpPanel', props: { only: ['on', 'mode'] } }
    },
    {
      title: 'Modes: the order of the notes',
      body: `<ul>
  <li><b>Up</b>: <i>low</i> to <i>high</i>;</li>
  <li><b>Down</b>: <i>high</i> to <i>low</i>;</li>
  <li><b>Incl</b>: up and down, the end notes play <i>twice</i>;</li>
  <li><b>Excl</b>: up and down, the end notes play <i>once</i>;</li>
  <li><b>Random</b>: any order;</li>
  <li><b>Order</b>: the order you pressed;</li>
  <li><b>Repeat</b>: all held notes together, nonstop.</li>
</ul>
<p class="do">Hold a chord and try each mode.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'arpPanel', props: { only: ['on', 'mode'] } }
    },
    {
      title: 'Speed and feel',
      body: `<ul>
  <li><b>Tempo</b>: beats per minute (30 to 300);</li>
  <li><b>Rate</b>: notes per beat. 1/8 is two and 1/16 is four. "T" is for triplets: three notes in the space of two;</li>
  <li><b>Gate</b>: how long each note sounds. <i>Low</i> is short and bouncy, <i>high</i> is long and smooth;</li>
  <li><b>Swing</b>: delays every second note, for groove;</li>
  <li><b>Octave</b>: repeats the pattern octaves higher.</li>
</ul>
<p class="muted">On the keyboard: hold ARP and turn a knob, or press the key with the setting printed on it.</p>`,
      variants: {
        smk25: {
          body: `<ul>
  <li><b>Tempo</b>: beats per minute. Hold TEMPO+ or TEMPO- to change it fast;</li>
  <li><b>Tap</b>: tap a key in time and the keyboard learns the tempo (the display shows the BPM);</li>
  <li><b>Rate</b>: 1/4, 1/8, 1/16, 1/32 and triplets "T";</li>
  <li><b>Gate</b>: how long each note sounds;</li>
  <li><b>Swing</b>: delays every second note;</li>
  <li><b>Oct+</b>: plays the pattern in more octaves. Press it four times to go back.</li>
</ul>
<p class="muted">On the keyboard: hold ARP and turn a knob (MODE, OCT, LATCH, GATE, SWING, TEMPO, RATE), or press the key with the setting printed on it.</p>`
        }
      },
      stage: { focus: 'knobs' },
      widget: { name: 'arpPanel', props: { only: ['on', 'speed'] } }
    },
    {
      title: 'Latch',
      body: `<p>With <b>Latch</b> on, the arpeggio keeps playing after you <i>let go</i>.</p>
<p class="do">To change it, press a new chord.</p>
<p class="muted">With Latch on, ARP does not turn off. Turn Latch off first.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'arpPanel', props: { only: ['on', 'latch'] } }
    },
    {
      title: 'Sync with your music app',
      body: `<p>The arpeggiator can follow your music app's tempo. In the app, turn on "MIDI clock" or "sync" for the keyboard.</p>
<p class="muted">This site has no such clock: here the arpeggiator uses its own tempo.</p>`,
      variants: {
        smk25: {
          body: `<p><b>Sync</b> makes the arpeggiator follow the tempo of your music app. First, turn on the external MIDI controller sync in the app.</p>
<p class="muted">With Sync on, Tempo+, Tempo- and Tap do nothing. This site has no such clock.</p>`
        }
      }
    }
  ]
};
