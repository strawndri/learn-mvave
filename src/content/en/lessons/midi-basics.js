// Lesson: What a MIDI keyboard is (only for people who never used one: see `profiles`)
export default {
  id: 'midi-basics',
  module: 'start',
  title: 'Before you start',
  minutes: 5,
  profiles: ['beginner'],
  steps: [
    {
      title: 'A keyboard that sends notes',
      body: `<p>Your {device} is a <b>MIDI controller</b>. It <i>does not make sound</i> by itself. When you press a key, it sends a message to the computer: <b>which key</b>, <b>how hard</b> and <b>for how long</b>.</p>`
    },
    {
      title: 'Where the sound comes from',
      body: `<p>On this site, the sound is made by your browser and comes out of the computer, in the speakers or headphones. The keyboard has no speaker.</p>
<p>The same keys play a piano, an organ or a synth. Each sound is called a <b>timbre</b> (or a <b>patch</b>).</p>`,
      hint: 'No sound? Go back to the home page and use the sound check.'
    },
    {
      title: 'Press a key',
      body: '<p class="do">Press any key on the {device} or click one on the screen.</p><p>The key lights up and you hear it.</p>',
      stage: { focus: 'keys' },
      task: { type: 'key' },
      hint: 'Any key will do, white or black. If you hear nothing, check the volume in the ⚙ at the top.'
    },
    {
      title: 'What you will learn',
      body: `<ul>
  <li><b>Notes</b>: the names of the keys;</li>
  <li><b>Scales</b>: notes that sound good together;</li>
  <li><b>Chords</b>: several notes at the same time;</li>
  <li><b>Timbres</b>: the same notes in different sounds;</li>
  <li>Then the buttons, pads and knobs of your {device}.</li>
</ul>
<p class="muted">Each lesson explains the words it uses.</p>`
    }
  ]
};
