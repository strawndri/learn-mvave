// Lesson: The arpeggiator (ARP)
export default {
  id: 'arpeggiator',
  module: 'features',
  title: 'O arpejador',
  minutes: 10,
  steps: [
    {
      title: 'O que ele faz',
      body: `<p>Um <b>arpejo</b> é um acorde tocado uma nota de cada vez. Com o <b>ARP</b> (arpejador) ligado, você segura um acorde e o teclado toca as notas para você, no andamento.</p>
<p>Clique em <b>ARP</b> no desenho (ele acende) e segure C, E e G.</p>`,
      stage: { focus: 'buttons', keys: [60, 64, 67] },
      widget: { name: 'arpPanel', props: {} }
    },
    {
      title: 'Modos: a ordem das notas',
      body: `<ul>
  <li><b>Up</b>: da mais grave para a mais aguda;</li>
  <li><b>Down</b>: da mais aguda para a mais grave;</li>
  <li><b>Incl</b>: sobe e desce. A nota mais alta e a mais baixa tocam duas vezes;</li>
  <li><b>Excl</b>: sobe e desce. A nota mais alta e a mais baixa tocam uma vez;</li>
  <li><b>Random</b>: em qualquer ordem;</li>
  <li><b>Order</b>: na ordem em que você apertou as teclas;</li>
  <li><b>Repeat</b>: todas as notas seguradas juntas, de novo e de novo.</li>
</ul>
<p>Teste cada modo enquanto segura um acorde.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'arpPanel', props: {} }
    },
    {
      title: 'Velocidade e swing',
      body: `<ul>
  <li><b>Tempo</b>: velocidade em batidas por minuto (30 a 300);</li>
  <li><b>Rate</b>: quantas notas por batida. 1/8 são duas por batida, 1/16 são quatro. "T" quer dizer tercinas: três no espaço de duas;</li>
  <li><b>Gate</b>: quanto tempo cada nota soa. Baixo é curto e saltitante, alto é longo e suave;</li>
  <li><b>Swing</b>: empurra uma nota sim, outra não, um pouco para trás, para dar balanço;</li>
  <li><b>Octave</b>: toca o padrão de novo, uma ou mais oitavas acima.</li>
</ul>
<p class="muted">No teclado: segure ARP e gire um knob, ou segure ARP e aperte a tecla com o ajuste impresso em cima dela.</p>`,
      variants: {
        smk25: {
          body: `<ul>
  <li><b>Tempo</b>: velocidade em batidas por minuto. Segure TEMPO+ ou TEMPO- para mudar rápido;</li>
  <li><b>Tap</b>: toque uma tecla no ritmo e o teclado aprende o seu andamento. O display mostra o BPM;</li>
  <li><b>Rate</b> (divisão do tempo): 1/4, 1/8, 1/16, 1/32 e as tercinas "T";</li>
  <li><b>Gate</b>: quanto tempo cada nota soa;</li>
  <li><b>Swing</b>: empurra uma nota sim, outra não, um pouco para trás, para dar balanço;</li>
  <li><b>Oct+</b>: toca o padrão em mais oitavas. Aperte quatro vezes para voltar.</li>
</ul>
<p class="muted">No teclado: segure ARP e gire um knob (MODE, OCT, LATCH, GATE, SWING, TEMPO, RATE), ou segure ARP e aperte a tecla com o ajuste impresso em cima dela.</p>`
        }
      },
      stage: { focus: 'knobs' },
      widget: { name: 'arpPanel', props: {} }
    },
    {
      title: 'Latch',
      body: `<p>Com o <b>Latch</b> ligado, o arpejo continua tocando depois que você solta as teclas. Aperte um novo acorde para mudá-lo.</p>
<p class="muted">Com o Latch ligado, o botão ARP não desliga o arpejador. Desligue o Latch primeiro.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'arpPanel', props: {} }
    },
    {
      title: 'Sincronizar com seu app de música',
      body: `<p>O arpejador pode seguir o andamento do seu app de música. Ligue o "MIDI clock" ou o "sync" para o teclado no app.</p>
<p class="muted">Este site não tem o relógio de um app de música, então aqui o arpejador usa o próprio andamento.</p>`,
      variants: {
        smk25: {
          body: `<p>O <b>Sync</b> faz o arpejador seguir o andamento do seu app de música. Primeiro ligue, no app, o sync de controlador MIDI externo.</p>
<p class="muted">Com o Sync ligado, Tempo+, Tempo- e Tap não fazem nada. Este site não tem o relógio de um app de música, então aqui o arpejador usa o próprio andamento.</p>`
        }
      }
    }
  ]
};
