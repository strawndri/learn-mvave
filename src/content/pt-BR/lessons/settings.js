// Lesson: Octaves, banks and settings
export default {
  id: 'settings',
  module: 'features',
  title: 'Oitavas, bancos e ajustes',
  minutes: 10,
  steps: [
    {
      title: 'Oitava e transposição',
      body: `<p><b>OCTAVE-</b> e <b>OCTAVE+</b> movem todas as teclas 12 notas para baixo ou para cima. Use quando uma música precisa de notas fora das {keys} teclas.</p>
<p>Clique em OCTAVE+ no desenho e toque a mesma tecla: o som fica mais agudo.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'keyboardSettings', props: {} },
      variants: {
        smk25: {
          body: `<p><b>OCT-</b> e <b>OCT+</b> movem todas as teclas 12 notas para baixo ou para cima. Quanto mais longe você vai, mais rápido a luz do botão pisca. Aperte os dois juntos para voltar ao normal.</p>
<p>A <b>transposição</b> move as teclas um semitom por vez: segure OCT+ ou OCT- e gire o knob de transposição (knob 8).</p>`
        }
      }
    },
    {
      title: 'Curva de velocity',
      body: `<p>A <b>curva de velocity</b> (força do toque) decide o quanto você precisa apertar a tecla para tocar forte. Uma curva mais alta deixa os toques leves mais fortes. A curva 4 toca todas as notas com volume máximo.</p>
<p>As teclas e os pads têm cada um a sua curva. Teste a curva 1 e a curva 4 tocando de leve.</p>
<p class="muted">No teclado: segure GLOBE e gire o knob 4 (teclas) ou o knob 5 (pads).</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'keyboardSettings', props: {} },
      variants: {
        smk25: {
          body: `<p>A <b>curva de velocity</b> (força do toque) decide o quanto você precisa apertar a tecla para tocar forte. Uma curva mais alta deixa os toques leves mais fortes. A curva 4 toca todas as notas com volume máximo.</p>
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
<p>Ligue o KNOB BANK no desenho e mexa no primeiro knob. O teste de MIDI mostra o knob 9.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'keyboardSettings', props: {} },
      variants: {
        smk25: {
          body: `<ul>
  <li><b>KNOB-B</b>: os 8 knobs viram os knobs 9 a 16;</li>
  <li><b>PAD-B</b>: os 8 pads viram os pads 9 a 16.</li>
</ul>
<p>Ligue o KNOB-B no desenho e mexa no primeiro knob. O teste de MIDI mostra o knob 9.</p>`
        }
      }
    },
    {
      title: 'O menu Globe',
      body: `<p>Segure <b>GLOBE</b> e gire os knobs:</p>
<ul>
  <li><b>Knob 1</b>: preset de 1 a 8 (o que os knobs, pads e faders enviam, salvo com o MIDI Suite);</li>
  <li><b>Knob 2</b>: canal MIDI das teclas (1 a 16). Ou segure GLOBE e aperte a tecla com o número do canal;</li>
  <li><b>Knob 3</b>: canal MIDI dos pads. Ou segure GLOBE e aperte o pad de 1 a 16;</li>
  <li><b>Knobs 4 e 5</b>: curva de velocity das teclas e dos pads;</li>
  <li><b>Knob 6</b>: aftertouch dos pads ligado ou desligado. Ligado, apertar mais forte um pad já pressionado envia mais mensagens;</li>
  <li><b>Knob 7</b>: pedal como Sustain ou como Expression (um pedal que muda um valor aos poucos).</li>
</ul>
<p class="muted">GLOBE mais o botão Right abre a próxima página, com a restauração de fábrica.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'keyboardSettings', props: {} },
      variants: {
        smk25: {
          title: 'Presets',
          body: `<p>O SMK-25 guarda presets: o que os knobs e os pads enviam. Segure <b>BT</b> e aperte <b>PAD-B</b> para escolher um preset.</p>
<p>Você muda o que há dentro de um preset com o app CubeSuite. Os knobs podem enviar aftertouch, MIDI CC ou pitch, e os pads podem enviar notas, MIDI CC ou program change.</p>`
        }
      }
    },
    {
      title: 'Botões de transporte',
      body: `<p><b>SEQ PLAY</b> e <b>SEQ REC</b> controlam o sequenciador do teclado. Os botões Left e Right enviam mensagens MIDI que você define, ou trocam de página em um menu.</p>`,
      variants: {
        smk25: {
          body: `<p><b>PLAY</b>, <b>STOP</b> e <b>REC</b> controlam seu app de música: tocar, parar e gravar. Primeiro escolha o preset certo no teclado e configure o teclado no app.</p>`
        }
      },
      stage: { focus: 'buttons' }
    }
  ]
};
