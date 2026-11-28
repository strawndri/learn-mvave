// Lesson: Sounds and apps
export default {
  id: 'sound',
  module: 'extras',
  title: 'Sounds and apps',
  minutes: 6,
  steps: [
    {
      title: 'Where the sound comes from',
      body: `<ul>
  <li><b>This site</b>: open it and play;</li>
  <li><b>Built-in synth</b> of the SMK-37 Pro: plug in headphones, if your model has an audio output;</li>
  <li><b>Learning apps</b>: Synthesia, Flowkey, Simply Piano;</li>
  <li><b>Music software</b>: GarageBand on Mac, Reaper, LMMS and Ardour.</li>
</ul>`,
      variants: {
        smk25: {
          body: `<p>The SMK-25 has no sound of its own: the sound comes from your computer or phone.</p>
<ul>
  <li><b>This site</b>: open it and play;</li>
  <li><b>Learning apps</b>: Synthesia, Flowkey, Simply Piano;</li>
  <li><b>Music software</b>: GarageBand on Mac, Reaper, LMMS and Ardour.</li>
</ul>`
        }
      }
    },
    {
      title: 'Linux',
      body: `<pre><code>sudo pacman -S fluidsynth soundfont-fluid
ls /usr/share/soundfonts
fluidsynth -a pipewire -m alsa_seq /usr/share/soundfonts/FILE.sf2
aconnect -l
aconnect 20:0 128:0</code></pre>
<p class="muted">Replace FILE and the port numbers with what shows up on your computer.</p>`
    },
    {
      title: 'Delayed sound',
      body: `<ul>
  <li>Use a cable, not Bluetooth;</li>
  <li>In your software, lower the audio "buffer";</li>
  <li>On Windows, use an ASIO driver.</li>
</ul>`
    }
  ]
};
