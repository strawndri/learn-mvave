// Lesson: The built-in sound (SMK-37 Pro only)
export default {
  id: 'internal-sound',
  module: 'features',
  devices: ['smk37'],
  title: 'O som interno',
  minutes: 12,
  steps: [
    {
      title: 'Um sintetizador por dentro',
      body: `<p>O SMK-37 Pro tem um motor de som próprio, no estilo do <b>Yamaha DX-7</b>. Ele usa <b>síntese FM</b>: uma onda muda outra muito rápido. Dá pianos elétricos, sinos e baixos.</p>
<p class="do">Aperte <b>PATCH</b> para ligar o som interno. Com ele desligado, a saída de áudio fica muda.</p>
<p class="muted">Yamaha e DX-7 são marcas da Yamaha. O teclado não é um produto da Yamaha.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'soundLab', props: { only: ['power'] } }
    },
    {
      title: 'Ouça os patches',
      body: `<p>Um <b>patch</b> é um som salvo, em quatro bancos: A, B, C e D. No teclado, segure PATCH e gire os knobs 1 a 4 para escolher o banco.</p>
<p class="do">Clique em cada patch para ouvir e toque nas teclas.</p>
<p class="muted">São sons de exemplo feitos por este site. Os do seu teclado podem ter outros nomes. Novos patches entram pelo MIDI Suite.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'soundLab', props: { only: ['power', 'patches'] } }
    },
    {
      title: 'PARA: modele o som',
      body: `<ul>
  <li><b>Algorithm</b> (1 a 32): como as partes do som (operadores) mudam umas às outras. Cada um soa bem diferente;</li>
  <li><b>Feedback</b>: uma parte muda a si mesma. Mais feedback deixa o som mais áspero;</li>
  <li><b>Mono/Poly</b>: Mono toca <i>uma nota por vez</i>, Poly toca <i>várias</i>;</li>
  <li><b>Volume</b>: o nível do som interno.</li>
</ul>
<p class="do">Troque o algorithm e toque a mesma nota.</p>
<p class="muted">O app copia isso de forma mais simples que o motor real.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'soundLab', props: { only: ['play', 'para'] } }
    },
    {
      title: 'FX: efeitos',
      body: `<ul>
  <li><b>Cutoff</b>: um filtro. Mais baixo deixa o som <i>mais escuro</i>;</li>
  <li><b>Distortion</b> (distorção): deixa o som sujo e alto;</li>
  <li><b>Reverb</b>: o som de uma sala grande;</li>
  <li><b>Delay</b>: ecos.</li>
</ul>
<p class="do">Segure uma nota e mexa em cada um devagar.</p>
<p class="muted">No teclado, Latch mantém a página na tela enquanto você toca.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'soundLab', props: { only: ['play', 'fx'] } }
    }
  ]
};
