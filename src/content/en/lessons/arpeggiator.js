// Lesson: The arpeggiator (ARP)
export default {
  id: 'arpeggiator',
  module: 'features',
  title: 'The arpeggiator',
  minutes: 10,
  steps: [
    {
      title: 'What it does',
      body: `<p>An <b>arpeggio</b> is a chord played one note at a time. With <b>ARP</b> on, you hold a chord and the keyboard plays its notes for you, in time.</p>
<p>Click <b>ARP</b> on the drawing (it lights up), then hold C, E and G.</p>`,
      stage: { focus: 'buttons', keys: [60, 64, 67] },
      widget: { name: 'arpPanel', props: {} }
    },
    {
      title: 'Modes: the order of the notes',
      body: `<ul>
  <li><b>Up</b>: lowest to highest;</li>
  <li><b>Down</b>: highest to lowest;</li>
  <li><b>Incl</b>: up and back down. The top and bottom notes play twice;</li>
  <li><b>Excl</b>: up and back down. The top and bottom notes play once;</li>
  <li><b>Random</b>: any order;</li>
  <li><b>Order</b>: the order you pressed the keys;</li>
  <li><b>Repeat</b>: all held notes together, again and again.</li>
</ul>
<p>Try each mode while you hold a chord.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'arpPanel', props: {} }
    },
    {
      title: 'Speed and feel',
      body: `<ul>
  <li><b>Tempo</b>: speed in beats per minute (30 to 300);</li>
  <li><b>Rate</b>: how many notes per beat. 1/8 is two per beat, 1/16 is four. "T" means triplets: three in the space of two;</li>
  <li><b>Gate</b>: how long each note sounds. Low is short and bouncy, high is long and smooth;</li>
  <li><b>Swing</b>: pushes every second note a little late, for a groovy feel;</li>
  <li><b>Octave</b>: plays the pattern again one or more octaves higher.</li>
</ul>
<p class="muted">On the keyboard: hold ARP and turn a knob, or hold ARP and press the key with the setting printed above it.</p>`,
      variants: {
        smk25: {
          body: `<ul>
  <li><b>Tempo</b>: speed in beats per minute. Hold TEMPO+ or TEMPO- to change it fast;</li>
  <li><b>Tap</b>: tap a key in time and the keyboard learns your tempo. The display shows the BPM;</li>
  <li><b>Rate</b> (time division): 1/4, 1/8, 1/16, 1/32 and their triplets "T";</li>
  <li><b>Gate</b>: how long each note sounds;</li>
  <li><b>Swing</b>: pushes every second note a little late, for a groovy feel;</li>
  <li><b>Oct+</b>: plays the pattern in more octaves. Press it four times to go back.</li>
</ul>
<p class="muted">On the keyboard: hold ARP and turn a knob (MODE, OCT, LATCH, GATE, SWING, TEMPO, RATE), or hold ARP and press the key with the setting printed above it.</p>`
        }
      },
      stage: { focus: 'knobs' },
      widget: { name: 'arpPanel', props: {} }
    },
    {
      title: 'Latch',
      body: `<p>With <b>Latch</b> on, the arpeggio keeps playing after you let go of the keys. Press a new chord to change it.</p>
<p class="muted">While Latch is on, the ARP button does not turn the arpeggiator off. Turn Latch off first.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'arpPanel', props: {} }
    },
    {
      title: 'Sync with your music app',
      body: `<p>The arpeggiator can follow the tempo of your music app. Turn on "MIDI clock" or "sync" for the keyboard in the app.</p>
<p class="muted">This site has no music app clock, so here the arpeggiator uses its own tempo.</p>`,
      variants: {
        smk25: {
          body: `<p><b>Sync</b> makes the arpeggiator follow the tempo of your music app. Turn on the external MIDI controller sync in the app first.</p>
<p class="muted">With Sync on, Tempo+, Tempo- and Tap do nothing. This site has no music app clock, so here the arpeggiator uses its own tempo.</p>`
        }
      }
    }
  ]
};
