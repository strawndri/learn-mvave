// Lesson: Scale and chord modes
export default {
  id: 'scale-chord',
  module: 'features',
  title: 'Modos de escala e de acorde',
  minutes: 10,
  steps: [
    {
      title: 'Modo de escala',
      body: `<p>No <b>modo de escala</b>, a tecla fora da escala vai para a nota <i>mais próxima</i> dela. Por isso não existe nota "errada".</p>
<p class="do">Clique em <b>SCALE</b> no desenho, escolha C maior e toque as teclas pretas.</p>
<p class="muted">Na tela, as notas da escala ficam azuis e as corrigidas, cinza.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'scaleChordPanel', props: { only: ['scale'] } },
      variants: {
        smk25: {
          title: 'Smart scale',
          body: `<p>Com a <b>smart scale</b>, a tecla fora da escala vai para uma nota da escala.</p>
<p>No teclado: segure <b>SC/CH</b>, aperte uma tecla (C a B) à esquerda e depois Major ou Minor à direita. Para sair, segure SC/CH e aperte "off" à esquerda.</p>
<p class="do">Aqui: clique em <b>SC/CH</b>, escolha uma tonalidade e toque as teclas pretas.</p>`
        }
      }
    },
    {
      title: 'Tipos de escala',
      body: `<p>O SMK-37 Pro tem Major, Minor, Dorian, Lydian, pentatônica maior, pentatônica menor e cinco escalas "World".</p>
<p class="do">Escolha uma escala e toque da esquerda para a direita. Ouça como o clima muda.</p>
<p class="muted">O manual não diz quais são as World. O app usa cinco comuns como exemplo.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'scaleChordPanel', props: { only: ['scale'] } },
      variants: {
        smk25: {
          body: `<p>O SMK-25 tem maior e menor.</p>
<p class="do">Teste C maior e depois C menor com as mesmas teclas: a menor soa mais triste.</p>`
        }
      }
    },
    {
      title: 'Modo de acorde',
      body: `<p>No <b>modo de acorde</b>, uma tecla toca um acorde inteiro. A tecla é a nota <i>raiz</i>.</p>
<ul>
  <li><b>Chord</b>: Major, Minor, Diminished ou Augmented;</li>
  <li><b>Type</b>: Triad (3 notas) ou com notas a mais: 7th, 9th, 11th, 13th.</li>
</ul>
<p class="do">Clique em <b>CHORD</b> no desenho e toque uma tecla de cada vez.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'scaleChordPanel', props: { only: ['chord', 'last'] } },
      variants: {
        smk25: {
          title: 'Smart chord',
          body: `<p>Com o <b>smart chord</b>, uma tecla toca um acorde que <i>combina</i> com a tonalidade. Em C maior, D toca D menor e G toca G maior.</p>
<ul>
  <li><b>Type</b>: Triad, 7th, 9th ou Random;</li>
  <li>Tonalidade <b>maior ou menor</b> e a nota (C a B).</li>
</ul>
<p class="muted">No teclado: segure SC/CH e aperte as teclas à direita. Para sair, segure SC/CH e aperte "off" à direita.</p>`
        }
      }
    },
    {
      title: 'Os dois juntos',
      body: `<p>Você pode ligar escala e acorde <i>ao mesmo tempo</i>. Desligar um não desliga o outro.</p>
<p class="do">Teste com o arpejador: com ARP ligado, segure uma tecla no modo de acorde e ele toca como arpejo.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'scaleChordPanel', props: { only: ['scale', 'chord', 'last'] } }
    }
  ]
};
