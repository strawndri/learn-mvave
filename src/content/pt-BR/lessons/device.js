// Lição: Conheça seu teclado
export default {
  id: 'device',
  module: 'start',
  title: 'Conheça seu teclado',
  minutes: 10,
  steps: [
    {
      title: 'As duas rodas',
      body: `<p>À esquerda do teclado ficam duas rodas. Elas mudam o som da nota que você está tocando:</p>
<ul>
  <li><b>Pitch bend</b> (a da esquerda): entorta a nota, para cima ou para baixo;</li>
  <li><b>Modulação</b> (a da direita): faz a nota tremer de leve. Esse efeito se chama <b>vibrato</b>.</li>
</ul>
<p class="muted">Nos próximos passos você ouve cada efeito e depois testa.</p>`,
      stage: { focus: 'wheels' },
      variants: {
        smk25: {
          title: 'As duas faixas de toque',
          body: `<p>À esquerda do teclado ficam duas faixas de toque. Você desliza o dedo nelas para mudar o som da nota que está tocando:</p>
<ul>
  <li><b>Pitch</b> (a da esquerda): entorta a nota, para cima ou para baixo;</li>
  <li><b>Modulação</b> (a da direita): faz a nota tremer de leve. Esse efeito se chama <b>vibrato</b>.</li>
</ul>
<p class="muted">Nos próximos passos você ouve cada efeito e depois testa.</p>`
        }
      }
    },
    {
      title: 'Pitch bend: entortar a nota',
      body: `<p>No piano, para ir de uma nota à outra você troca de tecla e a nota <i>pula</i>. O pitch bend faz a nota <i>deslizar</i>, sem pular, passando por todos os sons entre uma tecla e outra.</p>
<p>É o mesmo efeito de quando o guitarrista puxa a corda para o lado e a nota sobe. Aqui a roda sobe e desce até 2 teclas (2 semitons).</p>
<p>Aperte o botão e ouça a mesma nota subir, voltar, descer e voltar.</p>`,
      stage: { focus: 'wheels' },
      variants: {
        smk25: {
          body: `<p>No piano, para ir de uma nota à outra você troca de tecla e a nota <i>pula</i>. O pitch bend faz a nota <i>deslizar</i>, sem pular, passando por todos os sons entre uma tecla e outra.</p>
<p>É o mesmo efeito de quando o guitarrista puxa a corda para o lado e a nota sobe. Aqui a faixa de pitch sobe e desce até 2 teclas (2 semitons). O meio da faixa é a nota normal.</p>
<p>Aperte o botão e ouça a mesma nota subir, voltar, descer e voltar.</p>`
        }
      },
      widget: { name: 'soundDemo', props: { kind: 'bend' } }
    },
    {
      title: 'Teste o pitch bend',
      body: `<p>Segure uma tecla e mexa na roda da esquerda, para cima e para baixo. Solte a roda: ela volta sozinha ao centro e a nota volta ao normal.</p>
<p class="muted">Dica: toque uma nota longa e suba a roda devagar. Depois tente subir rápido e soltar.</p>`,
      stage: { focus: 'wheels' },
      task: { type: 'wheel', which: 'pitch' },
      hint: 'Mexa na roda da esquerda enquanto segura uma tecla.',
      variants: {
        smk25: {
          body: `<p>Segure uma tecla e deslize o dedo na faixa da esquerda, para cima e para baixo. Tire o dedo: a nota volta ao normal sozinha.</p>
<p class="muted">Dica: toque uma nota longa e suba o dedo devagar. Depois tente subir rápido e soltar.</p>`,
          hint: 'Deslize o dedo na faixa da esquerda enquanto segura uma tecla.'
        }
      }
    },
    {
      title: 'Modulação: vibrato',
      body: `<p>Vibrato é um tremido leve: a nota sobe e desce um pouquinho, muitas vezes por segundo. Cantores e violinistas fazem isso para a nota soar mais viva, em vez de dura e reta.</p>
<p>Aperte o botão e ouça a mesma nota reta, depois com vibrato leve e depois com vibrato forte.</p>`,
      stage: { focus: 'wheels' },
      widget: { name: 'soundDemo', props: { kind: 'vibrato' } }
    },
    {
      title: 'Teste a modulação',
      body: `<p>Segure uma tecla e suba a roda da direita aos poucos. Quanto mais alta, mais forte o vibrato.</p>
<p class="muted">Essa roda não volta sozinha. Quando terminar, desça ela até o fim para o vibrato parar.</p>`,
      stage: { focus: 'wheels' },
      task: { type: 'wheel', which: 'mod' },
      hint: 'Mexa na roda da direita enquanto segura uma tecla.',
      variants: {
        smk25: {
          body: `<p>Segure uma tecla e deslize o dedo para cima na faixa da direita, aos poucos. Quanto mais alto, mais forte o vibrato.</p>
<p class="muted">Quando terminar, desça o dedo até o fim da faixa para o vibrato parar.</p>`,
          hint: 'Deslize o dedo na faixa da direita enquanto segura uma tecla.'
        }
      }
    },
    {
      title: 'Tela',
      body: `<p>A tela de 1,54 polegada mostra o que o teclado está fazendo: o preset, a oitava, o canal MIDI e a página do botão que você segura (ARP, SCALE, GLOBE...).</p>
<p class="muted">No desenho, a tela muda quando você liga um botão de função.</p>`,
      stage: { focus: 'screen' },
      variants: {
        smk25: {
          title: 'Visor',
          body: `<p>O visor é pequeno, com 3 números. Ele mostra valores como o andamento (BPM) do arpejador.</p>
<p class="muted">Quando ele pisca sozinho, a bateria está fraca: ligue o cabo para carregar.</p>`
        }
      }
    },
    {
      title: 'Knobs',
      body: `<p>Os knobs (botões giratórios) não tocam nota. Cada um muda uma coisa no programa de som, como o volume ou um efeito. O que cada knob muda depende de como o programa foi configurado.</p>
<p class="muted">Para ver o número que cada knob envia, use o "Teste do teclado MIDI" na prática livre.</p>`,
      stage: { focus: 'knobs' },
      task: { type: 'control', group: 'knobs', index: 0 },
      hint: 'Gire o primeiro knob.',
      variants: {
        smk25: {
          body: `<p>São 8 knobs. Eles não tocam nota: cada um muda uma coisa no programa de som, como o volume ou um efeito. O que cada knob muda depende de como o programa foi configurado.</p>
<p>O botão <b>KNOB-B</b> troca os 8 knobs para um segundo grupo (9 a 16). Assim você tem 16 controles com 8 knobs.</p>
<p class="muted">Para ver o número que cada knob envia, use o "Teste do teclado MIDI" na prática livre.</p>`
        }
      }
    },
    {
      title: 'Pads',
      body: `<p>Os pads são quadrados que você aperta com a ponta dos dedos. Cada pad toca um som de bateria: bumbo, caixa, prato.</p>
<p class="muted">Quanto mais forte você bate, mais alto o som, como nas teclas.</p>`,
      stage: { focus: 'pads', pads: [0] },
      task: { type: 'pad', index: 0 },
      hint: 'Aperte o primeiro pad.',
      variants: {
        smk25: {
          body: `<p>Os 8 pads são quadrados que você aperta com a ponta dos dedos. Cada pad toca um som de bateria: bumbo, caixa, prato.</p>
<p>O botão <b>PAD-B</b> troca para um segundo grupo de pads (9 a 16).</p>
<p class="muted">Quanto mais forte você bate, mais alto o som, como nas teclas.</p>`
        }
      }
    },
    {
      title: 'Faders',
      body: `<p>Os faders são as barras que deslizam. Como os knobs, eles mudam uma coisa no programa, como o volume de um instrumento. Para cima aumenta, para baixo diminui.</p>
<p class="muted">São 4 faders. O FADER BANK troca eles pelos faders 5 a 8. O que cada um envia é definido no programa MIDI Suite.</p>`,
      stage: { focus: 'faders' },
      task: { type: 'control', group: 'faders', index: 0 },
      hint: 'Deslize o primeiro fader.',
      variants: {
        smk25: {
          title: 'ARP e SC/CH',
          body: `<p>O SMK-25 não tem faders. No lugar, ele tem dois botões que ajudam a tocar:</p>
<ul>
  <li><b>ARP</b> (arpejador): você segura um acorde e o teclado toca as notas uma de cada vez, no andamento escolhido;</li>
  <li><b>SC/CH</b> (escala e acorde): no modo escala, toda tecla cai dentro da escala escolhida; no modo acorde, cada tecla toca um acorde inteiro.</li>
</ul>
<p class="muted">Para mudar os ajustes, segure ARP ou SC/CH e aperte a tecla marcada no painel. O manual explica cada um.</p>`,
          stage: { focus: 'buttons' },
          task: null,
          hint: null
        }
      }
    },
    {
      title: 'Botões',
      body: `<p>OCTAVE- e OCTAVE+ deixam o teclado mais grave ou mais agudo. Uma oitava são 12 teclas: a nota é a mesma, só que mais grave ou mais aguda. Use isso quando a música pedir notas além das {keys} teclas.</p>
<p>Os outros botões ligam as funções do teclado: ARP, NOTE REPEAT, SCALE, CHORD, GLOBE (ajustes), BT (Bluetooth), PATCH, PARA e FX (som interno) e SEQ (sequenciador). Cada um tem uma lição própria em "Recursos do seu teclado", e no desenho você pode clicar neles.</p>
<p>A porta USB-C dá energia e conecta o teclado ao computador.</p>`,
      stage: { focus: 'buttons' },
      variants: {
        smk25: {
          body: `<p><b>OCT-</b> e <b>OCT+</b> deixam o teclado mais grave ou mais agudo. Uma oitava são 12 teclas: a nota é a mesma, só que mais grave ou mais aguda. Use isso quando a música pedir notas além das 25 teclas. Aperte os dois juntos para voltar ao normal.</p>
<ul>
  <li><b>PLAY</b>, <b>STOP</b> e <b>REC</b> tocam, param e gravam no programa de música;</li>
  <li><b>BT</b> liga o Bluetooth: segure até a luz piscar.</li>
</ul>
<p>A porta USB atrás dá energia e conecta o teclado ao computador.</p>`
        }
      }
    },
    {
      title: 'Teclas',
      body: `<p>As teclas tocam as notas. Mais força, mais volume. Ouça a diferença:</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'soundDemo', props: { kind: 'velocity' } }
    },
    {
      title: 'Se não conectar',
      body: `<ul>
  <li>Use o cabo da caixa: alguns cabos só carregam;</li>
  <li>Use Chrome ou Edge. O Safari não funciona;</li>
  <li>Feche outros programas de música;</li>
  <li>Recarregue a página e clique em Conectar de novo.</li>
</ul>`
    },
    {
      title: 'Descubra o alcance',
      body: `<p>Toque a tecla mais à esquerda e a mais à direita.</p>
<p class="muted">Se a mais grave não for um Dó, ajuste com os botões de oitava.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'keyFinder', props: {} }
    }
  ]
};
