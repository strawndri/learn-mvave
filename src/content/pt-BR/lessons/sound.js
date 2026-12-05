// Lesson: Sons e programas
export default {
  id: 'sound',
  module: 'extras',
  title: 'Sons e programas',
  minutes: 6,
  steps: [
    {
      title: 'De onde sai o som',
      body: `<ul>
  <li><b>Este site</b>: abre e toca;</li>
  <li><b>Sintetizador interno</b> do SMK-37 Pro: ligue um fone;</li>
  <li><b>Apps de aprender</b>: Synthesia, Flowkey, Simply Piano;</li>
  <li><b>Programas de música</b>: GarageBand no Mac, Reaper, LMMS e Ardour.</li>
</ul>`,
      variants: {
        smk25: {
          body: `<p>O SMK-25 não tem som <i>próprio</i>: o som sai do computador ou celular.</p>
<ul>
  <li><b>Este site</b>: abre e toca;</li>
  <li><b>Apps de aprender</b>: Synthesia, Flowkey, Simply Piano;</li>
  <li><b>Programas de música</b>: GarageBand no Mac, Reaper, LMMS e Ardour.</li>
</ul>`
        }
      }
    },
    {
      title: 'Linux',
      body: `<pre><code>sudo pacman -S fluidsynth soundfont-fluid
ls /usr/share/soundfonts
fluidsynth -a pipewire -m alsa_seq /usr/share/soundfonts/ARQUIVO.sf2
aconnect -l
aconnect 20:0 128:0</code></pre>
<p class="muted">Troque ARQUIVO e as portas pelo que aparecer no seu computador.</p>`
    },
    {
      title: 'Som atrasado',
      body: `<ul>
  <li>Use <i>cabo</i>, não <i>Bluetooth</i>;</li>
  <li>No programa, diminua o "<b>buffer</b>" de áudio;</li>
  <li>No Windows, use um driver <b>ASIO</b>.</li>
</ul>`
    }
  ]
};
