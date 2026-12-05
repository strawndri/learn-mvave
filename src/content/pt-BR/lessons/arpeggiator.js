// Lesson: The arpeggiator (ARP)
export default {
  id: 'arpeggiator',
  module: 'features',
  title: 'O arpejador',
  minutes: 10,
  steps: [
    {
      title: 'O que ele faz',
      body: `<p>Um <b>arpejo</b> é um acorde tocado uma nota de cada vez. Com o <b>ARP</b> ligado, o teclado toca as notas do acorde sozinho, no andamento.</p>
<p class="do">Clique em <b>ARP</b> (ele acende) e segure C, E e G.</p>`,
      stage: { focus: 'buttons', keys: [60, 64, 67] },
      widget: { name: 'arpPanel', props: { only: ['on', 'mode'] } }
    },
    {
      title: 'Modos: a ordem das notas',
      body: `<ul>
  <li><b>Up</b>: da <i>grave</i> para a <i>aguda</i>;</li>
  <li><b>Down</b>: da <i>aguda</i> para a <i>grave</i>;</li>
  <li><b>Incl</b>: sobe e desce, as pontas tocam <i>duas vezes</i>;</li>
  <li><b>Excl</b>: sobe e desce, as pontas tocam <i>uma vez</i>;</li>
  <li><b>Random</b>: qualquer ordem;</li>
  <li><b>Order</b>: a ordem em que você apertou;</li>
  <li><b>Repeat</b>: todas as notas juntas, sem parar.</li>
</ul>
<p class="do">Segure um acorde e teste cada modo.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'arpPanel', props: { only: ['on', 'mode'] } }
    },
    {
      title: 'Velocidade e swing',
      body: `<ul>
  <li><b>Tempo</b>: batidas por minuto (30 a 300);</li>
  <li><b>Rate</b>: notas por batida. 1/8 são duas e 1/16 são quatro. "T" é tercina: três notas no espaço de duas;</li>
  <li><b>Gate</b>: quanto cada nota soa. <i>Baixo</i> é curto e saltitante, <i>alto</i> é longo e suave;</li>
  <li><b>Swing</b>: atrasa uma nota sim, outra não, para dar balanço;</li>
  <li><b>Octave</b>: repete o padrão oitavas acima.</li>
</ul>
<p class="muted">No teclado: segure ARP e gire um knob, ou aperte a tecla com o ajuste impresso nela.</p>`,
      variants: {
        smk25: {
          body: `<ul>
  <li><b>Tempo</b>: batidas por minuto. Segure TEMPO+ ou TEMPO- para mudar rápido;</li>
  <li><b>Tap</b>: toque uma tecla no ritmo e o teclado aprende o andamento (o display mostra o BPM);</li>
  <li><b>Rate</b>: 1/4, 1/8, 1/16, 1/32 e tercinas "T";</li>
  <li><b>Gate</b>: quanto cada nota soa;</li>
  <li><b>Swing</b>: atrasa uma nota sim, outra não;</li>
  <li><b>Oct+</b>: toca o padrão em mais oitavas. Aperte quatro vezes para voltar.</li>
</ul>
<p class="muted">No teclado: segure ARP e gire um knob (MODE, OCT, LATCH, GATE, SWING, TEMPO, RATE), ou aperte a tecla com o ajuste impresso nela.</p>`
        }
      },
      stage: { focus: 'knobs' },
      widget: { name: 'arpPanel', props: { only: ['on', 'speed'] } }
    },
    {
      title: 'Latch',
      body: `<p>Com o <b>Latch</b> ligado, o arpejo continua depois que você <i>solta</i> as teclas.</p>
<p class="do">Para mudar, aperte um novo acorde.</p>
<p class="muted">Com o Latch ligado, o ARP não desliga. Desligue o Latch primeiro.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'arpPanel', props: { only: ['on', 'latch'] } }
    },
    {
      title: 'Sincronizar com seu app de música',
      body: `<p>O arpejador pode seguir o andamento do seu app de música. No app, ligue o "MIDI clock" ou o "sync" para o teclado.</p>
<p class="muted">Este site não tem esse relógio: aqui o arpejador usa o próprio andamento.</p>`,
      variants: {
        smk25: {
          body: `<p>O <b>Sync</b> faz o arpejador seguir o andamento do seu app de música. Antes, ligue no app o sync de controlador MIDI externo.</p>
<p class="muted">Com o Sync ligado, Tempo+, Tempo- e Tap não fazem nada. Este site não tem esse relógio.</p>`
        }
      }
    }
  ]
};
