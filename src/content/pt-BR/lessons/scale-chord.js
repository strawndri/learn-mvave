// Lesson: Scale and chord modes
export default {
  id: 'scale-chord',
  module: 'features',
  title: 'Modos de escala e de acorde',
  minutes: 10,
  steps: [
    {
      title: 'Modo de escala',
      body: `<p>No <b>modo de escala</b>, toda tecla que você aperta cai em uma nota da escala escolhida. Uma tecla fora da escala é movida para a nota mais próxima dela, então você não toca nota "errada".</p>
<p>Clique em <b>SCALE</b> no desenho, escolha C maior e toque as teclas pretas. Elas soam como teclas brancas.</p>
<p class="muted">No teclado, a tela mostra as notas da escala em azul. Uma nota errada aparece em cinza e é corrigida.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'scaleChordPanel', props: {} },
      variants: {
        smk25: {
          title: 'Smart scale',
          body: `<p>Com a <b>smart scale</b>, toda tecla que você aperta cai em uma nota da escala escolhida. Uma tecla fora da escala é movida para uma nota da escala.</p>
<p>Para escolher no teclado: segure <b>SC/CH</b>, aperte a tecla (C a B) no lado esquerdo do teclado, depois Major ou Minor no lado direito. Para sair, segure SC/CH e aperte "off" no lado esquerdo.</p>
<p>Aqui: clique em <b>SC/CH</b> no desenho, escolha uma tonalidade e toque as teclas pretas.</p>`
        }
      }
    },
    {
      title: 'Tipos de escala',
      body: `<p>O SMK-37 Pro tem estas escalas: Major (maior), Minor (menor), Dorian (dórica), Lydian (lídia), pentatônica maior, pentatônica menor e cinco escalas "World" (do mundo).</p>
<p>Escolha uma escala e toque todas as teclas, da esquerda para a direita. Ouça como o clima muda.</p>
<p class="muted">O manual não diz quais escalas World estão no teclado. O app usa cinco escalas comuns como exemplo.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'scaleChordPanel', props: {} },
      variants: {
        smk25: {
          body: `<p>O SMK-25 tem maior e menor. Teste C maior e depois C menor com as mesmas teclas: a menor soa mais triste.</p>`
        }
      }
    },
    {
      title: 'Modo de acorde',
      body: `<p>No <b>modo de acorde</b>, uma tecla toca um acorde inteiro. A tecla que você aperta é a nota raiz do acorde.</p>
<ul>
  <li><b>Chord</b>: Major (maior), Minor (menor), Diminished (diminuto) ou Augmented (aumentado);</li>
  <li><b>Type</b>: Triad (tríade, 3 notas), ou notas a mais em cima: 7th (sétima), 9th (nona), 11th (décima primeira), 13th (décima terceira).</li>
</ul>
<p>Clique em <b>CHORD</b> no desenho e toque uma tecla de cada vez.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'scaleChordPanel', props: {} },
      variants: {
        smk25: {
          title: 'Smart chord',
          body: `<p>Com o <b>smart chord</b>, uma tecla toca um acorde inteiro, e todo acorde combina com a tonalidade escolhida. Em C maior, D toca D menor e G toca G maior, como uma música de verdade em C.</p>
<ul>
  <li><b>Type</b>: Triad (tríade), 7th (sétima), 9th (nona) ou Random (aleatório);</li>
  <li>Tonalidade <b>maior ou menor</b>, e a nota da tonalidade (C a B).</li>
</ul>
<p class="muted">No teclado: segure SC/CH e aperte as teclas do lado direito do teclado. Para sair, segure SC/CH e aperte "off" no lado direito.</p>`
        }
      }
    },
    {
      title: 'Os dois juntos',
      body: `<p>Os modos de escala e de acorde podem ficar ligados ao mesmo tempo. Desligar um mantém o outro ligado.</p>
<p>Teste também com o arpejador: segure uma tecla no modo de acorde com o ARP ligado, e o acorde toca como arpejo.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'scaleChordPanel', props: {} }
    }
  ]
};
