// Lesson: Octaves, banks and settings
export default {
  id: 'settings',
  module: 'features',
  title: 'Oitavas, bancos e ajustes',
  minutes: 10,
  steps: [
    {
      title: 'Oitava e transposição',
      body: `<p><b>OCTAVE-</b> e <b>OCTAVE+</b> movem as teclas 12 notas para baixo ou para cima. Serve para tocar notas fora das {keys} teclas.</p>
<p class="do">Clique em <b>OCTAVE+</b> e toque a mesma tecla. O som fica mais <i>agudo</i>.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'keyboardSettings', props: { only: ['octave'] } },
      variants: {
        smk25: {
          body: `<p><b>OCT-</b> e <b>OCT+</b> movem as teclas 12 notas. Quanto mais longe, mais rápido a luz pisca. Aperte os dois juntos para voltar ao normal.</p>
<p class="do">Para a <b>transposição</b> (um <i>semitom</i> por vez), segure <b>OCT+</b> ou <b>OCT-</b> e gire o knob 8.</p>`
        }
      }
    },
    {
      title: 'Curva de velocity',
      body: `<p>A <b>curva de velocity</b> define quanto você precisa apertar para tocar forte. Numa curva mais alta, até um toque leve soa forte. A curva 4 toca tudo no máximo.</p>
<p class="do">Toque de leve na <b>curva 1</b> e depois na <b>curva 4</b>.</p>
<p class="muted">No teclado: segure GLOBE e gire o knob 4 (teclas) ou o 5 (pads).</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'keyboardSettings', props: { only: ['curves'] } },
      variants: {
        smk25: {
          body: `<p>A <b>curva de velocity</b> define quanto você precisa apertar para tocar forte. Numa curva mais alta, até um toque leve soa forte. A curva 4 toca tudo no máximo.</p>
<p class="muted">No teclado: segure KNOB-B e PAD-B juntos para mudar a curva das teclas e dos pads.</p>`
        }
      }
    },
    {
      title: 'Bancos: mais controles',
      body: `<ul>
  <li><b>KNOB BANK</b>: os 8 knobs viram os knobs 9 a 16;</li>
  <li><b>FADER BANK</b>: os 4 faders viram os faders 5 a 8;</li>
  <li><b>Os dois juntos</b>: os 16 pads viram os pads 17 a 32.</li>
</ul>
<p class="do">Ligue o <b>KNOB BANK</b> e mexa no primeiro knob. O teste de MIDI mostra o knob 9.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'keyboardSettings', props: { only: ['banks'] } },
      variants: {
        smk25: {
          body: `<ul>
  <li><b>KNOB-B</b>: os 8 knobs viram os knobs 9 a 16;</li>
  <li><b>PAD-B</b>: os 8 pads viram os pads 9 a 16.</li>
</ul>
<p class="do">Ligue o <b>KNOB-B</b> e mexa no primeiro knob. O teste de MIDI mostra o knob 9.</p>`
        }
      }
    },
    {
      title: 'O menu Globe',
      body: `<p class="do">Segure <b>GLOBE</b> e gire os knobs:</p>
<ul>
  <li><b>Knob 1</b>: preset de 1 a 8;</li>
  <li><b>Knob 2</b>: canal MIDI das teclas (1 a 16);</li>
  <li><b>Knob 3</b>: canal MIDI dos pads;</li>
  <li><b>Knobs 4 e 5</b>: curva de velocity das teclas e dos pads;</li>
  <li><b>Knob 6</b>: aftertouch dos pads. Ligado, apertar mais forte um pad já pressionado envia mais mensagens;</li>
  <li><b>Knob 7</b>: pedal como Sustain ou Expression (muda um valor aos poucos).</li>
</ul>
<p class="muted">GLOBE e o botão Right abrem a página da restauração de fábrica.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'keyboardSettings', props: { only: ['reset'] } },
      variants: {
        smk25: {
          title: 'Presets',
          body: `<p>Os <b>presets</b> do SMK-25 definem o que knobs e pads enviam. Você edita o conteúdo no CubeSuite.</p>
<p class="do">Segure <b>BT</b> e aperte <b>PAD-B</b> para escolher um.</p>`
        }
      }
    },
    {
      title: 'Botões de transporte',
      body: `<p><b>SEQ PLAY</b> e <b>SEQ REC</b> controlam o sequenciador do teclado. Left e Right enviam o MIDI que você definir ou trocam a página do menu.</p>`,
      variants: {
        smk25: {
          body: `<p><b>PLAY</b>, <b>STOP</b> e <b>REC</b> controlam seu app de música. Antes, escolha o preset certo e configure o teclado no app.</p>`
        }
      },
      stage: { focus: 'buttons' }
    }
  ]
};
