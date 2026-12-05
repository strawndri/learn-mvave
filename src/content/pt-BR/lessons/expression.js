// Lesson: Velocity, pedal and effects
export default {
  id: 'expression',
  module: 'practice',
  title: 'Força, pedal e efeitos',
  minutes: 8,
  steps: [
    {
      title: 'Força',
      body: `<p>Quanto mais <i>forte</i> você aperta a tecla, mais <i>alto</i> o som. Na partitura: <b>p</b> fraco, <b>mf</b> médio, <b>f</b> forte.</p>
<p class="muted">Na tela, clique mais embaixo na tecla para tocar mais forte.</p>
<p class="do">Ouça a mesma tecla tocada de leve e depois com força:</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'soundDemo', props: { kind: 'velocity' } }
    },
    {
      title: 'Sustain',
      body: `<p>O <b>pedal sustain</b> liga no teclado. Com ele apertado, o som continua depois que você solta a tecla. Solte o pedal quando o acorde mudar.</p>
<p class="do">Ouça três notas sem o pedal e depois com ele:</p>`,
      widget: { name: 'soundDemo', props: { kind: 'sustain' } }
    },
    {
      title: 'Rodas, knobs e pads',
      body: `<ul>
  <li><b>Pitch bend</b>: entorta a nota e volta <i>sozinha</i> ao centro;</li>
  <li><b>Modulação</b>: faz a nota tremer (vibrato). <i>Fica</i> onde você deixar;</li>
  <li><b>Knobs</b>: mudam um ajuste, como o volume;</li>
  <li><b>Pads</b>: tocam sons de bateria.</li>
</ul>
<p class="do">Agora suba a roda de <b>modulação</b>.</p>`,
      stage: { focus: 'wheels' },
      task: { type: 'wheel', which: 'mod' },
      variants: {
        smk25: {
          title: 'Faixas de toque, knobs e pads',
          body: `<ul>
  <li><b>Pitch</b>: entorta a nota e <i>volta</i> ao normal quando você tira o dedo;</li>
  <li><b>Modulação</b>: faz a nota tremer (vibrato);</li>
  <li><b>Knobs</b>: mudam um ajuste, como o volume;</li>
  <li><b>Pads</b>: tocam sons de bateria.</li>
</ul>
<p class="do">Agora deslize o dedo para cima na faixa de <b>modulação</b>.</p>`
        }
      }
    },
    {
      title: 'Veja o que o teclado envia',
      body: '<p class="do">Toque e mexa em tudo no {device} e veja o que ele envia.</p>',
      stage: { focus: 'keys' },
      widget: { name: 'midiMonitor', props: {} }
    }
  ]
};
