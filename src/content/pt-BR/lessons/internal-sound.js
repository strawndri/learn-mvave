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
      body: `<p>O SMK-37 Pro tem o seu próprio motor de som, como o famoso <b>Yamaha DX-7</b> de 1983. O DX-7 faz som com a <b>síntese FM</b>: uma onda muda outra onda muito rápido, o que dá pianos elétricos brilhantes, sinos e baixos.</p>
<p>Aperte <b>PATCH</b> para ligar o som interno. Com o PATCH desligado, a saída de áudio fica muda.</p>
<p class="muted">Yamaha e DX-7 são marcas da Yamaha. O teclado não é um produto da Yamaha.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'soundLab', props: {} }
    },
    {
      title: 'Ouça os patches',
      body: `<p>Um <b>patch</b> é um som salvo. Há quatro bancos: A, B, C e D. No teclado, segure PATCH e gire os knobs 1 a 4 para escolher um patch no banco A, B, C ou D.</p>
<p>Clique em cada patch abaixo para ouvir e depois toque nas teclas.</p>
<p class="muted">Estes são sons de exemplo no estilo do DX-7, feitos por este site. Os patches do seu teclado podem ter outros nomes e soar um pouco diferente. Você também pode carregar novos patches com o MIDI Suite.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'soundLab', props: {} }
    },
    {
      title: 'PARA: modele o som',
      body: `<ul>
  <li><b>Algorithm</b> (1 a 32): como as partes do som (operadores) mudam umas às outras. Cada um dá um som bem diferente;</li>
  <li><b>Feedback</b>: uma parte muda a si mesma. Mais feedback dá um som mais rico ou mais áspero;</li>
  <li><b>Mono/Poly</b>: Mono toca uma nota por vez, Poly toca várias;</li>
  <li><b>Volume</b>: o nível do som interno.</li>
</ul>
<p class="muted">O app copia isso de um jeito mais simples que o motor de verdade. Você pode salvar esses ajustes no preset atual do teclado.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'soundLab', props: {} }
    },
    {
      title: 'FX: efeitos',
      body: `<ul>
  <li><b>Cutoff</b>: um filtro. Mais baixo deixa o som mais escuro;</li>
  <li><b>Distortion</b> (distorção): deixa o som sujo e alto;</li>
  <li><b>Reverb</b>: o som de uma sala grande;</li>
  <li><b>Delay</b>: ecos.</li>
</ul>
<p>Segure uma nota e mexa em cada um devagar.</p>
<p class="muted">No teclado, o Latch nessas páginas mantém a página na tela, para você trocar de patch enquanto toca.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'soundLab', props: {} }
    }
  ]
};
