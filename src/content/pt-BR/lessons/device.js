// Lição: Conheça seu teclado
export default {
  id: 'device',
  module: 'start',
  title: 'Conheça seu teclado',
  minutes: 10,
  steps: [
    {
      title: 'As duas rodas',
      body: `<p>À esquerda ficam duas rodas. Elas mudam o som da nota que você toca:</p>
<ul>
  <li><b>Pitch bend</b> (esquerda): entorta a nota, para cima ou para baixo;</li>
  <li><b>Modulação</b> (direita): faz a nota tremer de leve, o <b>vibrato</b>.</li>
</ul>`,
      stage: { focus: 'wheels' },
      variants: {
        smk25: {
          title: 'As duas faixas de toque',
          body: `<p>À esquerda ficam duas faixas de toque. Você desliza o dedo nelas para mudar o som da nota:</p>
<ul>
  <li><b>Pitch</b> (esquerda): entorta a nota, para cima ou para baixo;</li>
  <li><b>Modulação</b> (direita): faz a nota tremer de leve, o <b>vibrato</b>.</li>
</ul>`
        }
      }
    },
    {
      title: 'Pitch bend: entortar a nota',
      body: `<p>Ao trocar de tecla, a nota <i>pula</i>. O <b>pitch bend</b> faz a nota <i>deslizar</i> por todos os sons do caminho, como o guitarrista que puxa a corda. A roda vai até 2 teclas (2 semitons) para cima ou para baixo e volta sozinha ao centro.</p>
<p class="do">Aperte o <b>botão</b> para ouvir o exemplo. Depois segure uma tecla e mexa na <b>roda da esquerda</b>.</p>`,
      stage: { focus: 'wheels' },
      widget: { name: 'soundDemo', props: { kind: 'bend' } },
      task: { type: 'wheel', which: 'pitch' },
      hint: 'Mexa na roda da esquerda enquanto segura uma tecla.',
      variants: {
        smk25: {
          body: `<p>Ao trocar de tecla, a nota <i>pula</i>. O <b>pitch bend</b> faz a nota <i>deslizar</i> por todos os sons do caminho, como o guitarrista que puxa a corda. A faixa vai até 2 teclas (2 semitons) para cima ou para baixo. O meio é a nota normal.</p>
<p class="do">Aperte o <b>botão</b> para ouvir o exemplo. Depois segure uma tecla e deslize o dedo na <b>faixa da esquerda</b>.</p>`,
          hint: 'Deslize o dedo na faixa da esquerda enquanto segura uma tecla.'
        }
      }
    },
    {
      title: 'Modulação: vibrato',
      body: `<p><b>Vibrato</b> é um tremido leve: a nota sobe e desce um pouquinho, muitas vezes por segundo. Quanto mais alta a roda, mais forte. Ela não volta sozinha: desça até o fim para parar.</p>
<p class="do">Aperte o <b>botão</b> para ouvir o exemplo. Depois segure uma tecla e suba a <b>roda da direita</b> aos poucos.</p>`,
      stage: { focus: 'wheels' },
      widget: { name: 'soundDemo', props: { kind: 'vibrato' } },
      task: { type: 'wheel', which: 'mod' },
      hint: 'Mexa na roda da direita enquanto segura uma tecla.',
      variants: {
        smk25: {
          body: `<p><b>Vibrato</b> é um tremido leve: a nota sobe e desce um pouquinho, muitas vezes por segundo. Quanto mais alto o dedo na faixa, mais forte. Para parar, desça o dedo até o fim.</p>
<p class="do">Aperte o <b>botão</b> para ouvir o exemplo. Depois segure uma tecla e deslize o dedo para cima na <b>faixa da direita</b>.</p>`,
          hint: 'Deslize o dedo na faixa da direita enquanto segura uma tecla.'
        }
      }
    },
    {
      title: 'Tela',
      body: `<p>A tela mostra o que o teclado está fazendo: o preset, a oitava, o canal MIDI e a página do botão que você segura (ARP, SCALE, GLOBE...).</p>`,
      stage: { focus: 'screen' },
      variants: {
        smk25: {
          title: 'Visor',
          body: `<p>O visor tem 3 números e mostra valores como o andamento (BPM) do arpejador.</p>
<p class="muted">Se ele pisca sozinho, a bateria está fraca: ligue o cabo.</p>`
        }
      }
    },
    {
      title: 'Knobs',
      body: `<p>Os <b>knobs</b> (botões giratórios) não tocam nota. Cada um muda algo no programa de som, como o volume ou um efeito, conforme a configuração dele.</p>
<p class="callout callout--warn">Aqui no site os knobs não fazem nada útil. <b>Evite girá-los</b>: em alguns presets eles mudam a altura da nota e fazem um barulho estranho.</p>`,
      stage: { focus: 'knobs' },
      variants: {
        smk25: {
          body: `<p>São 8 <b>knobs</b>. Eles não tocam nota: cada um muda algo no programa de som, como o volume ou um efeito, conforme a configuração dele.</p>
<p>O botão <b>KNOB-B</b> troca para um segundo grupo (9 a 16): 16 controles com 8 knobs.</p>
<p class="callout callout--warn">Aqui no site os knobs não fazem nada útil. <b>Evite girá-los</b>: em alguns presets eles mudam a altura da nota e fazem um barulho estranho.</p>`
        }
      }
    },
    {
      title: 'Pads',
      body: `<p>Os <b>pads</b> são quadrados que você aperta com a ponta dos dedos. Cada um toca um som de bateria: bumbo, caixa, prato. Quanto mais forte você bate, mais alto o som.</p>`,
      stage: { focus: 'pads', pads: [0] },
      task: { type: 'pad', index: 0 },
      hint: 'Aperte o pad verde, embaixo à esquerda.',
      variants: {
        smk25: {
          body: `<p>Os 8 <b>pads</b> são quadrados que você aperta com a ponta dos dedos. Cada um toca um som de bateria: bumbo, caixa, prato. Quanto mais forte você bate, mais alto o som.</p>
<p>O botão <b>PAD-B</b> troca para um segundo grupo (9 a 16).</p>`
        }
      }
    },
    {
      title: 'Faders: o mixer',
      body: `<p>Os <b>faders</b> são barras que deslizam. Num programa de música eles funcionam como um <i>mixer</i>: cada um cuida do volume de uma parte do som. Para cima aumenta, para baixo diminui.</p>
<p>Aqui no site, com a luz do <b>FADER BANK</b> apagada:</p>
<ul>
  <li><b>Fader 1</b>: volume das <i>teclas</i>;</li>
  <li><b>Fader 2</b>: volume dos <i>pads</i>, a bateria;</li>
  <li><b>Fader 3</b>: volume do <i>metrônomo</i>, o clique regular que marca o tempo. Ele fica no playground, porque o teclado não tem metrônomo;</li>
  <li><b>Fader 4</b>: volume <i>geral</i>, de tudo junto.</li>
</ul>
<p class="do">Toque algumas teclas e desça o <b>fader 1</b> aos poucos.</p>`,
      stage: { focus: 'faders' },
      task: { type: 'control', group: 'faders', index: 0 },
      hint: 'Deslize o primeiro fader, o da esquerda.',
      variants: {
        smk25: {
          title: 'ARP',
          body: `<p>O SMK-25 não tem faders. No lugar deles, ele tem dois botões que ajudam a tocar. O primeiro é o <b>ARP</b>, o arpejador.</p>
<p>Com o ARP ligado, você segura um acorde e o teclado toca as notas <i>uma de cada vez</i>, no andamento, sem parar. É assim que se faz aquele som de notas rápidas que sobem e descem.</p>
<p class="muted">Para mudar os ajustes, segure o ARP e aperte a tecla marcada no painel. A lição "O arpejador" mostra tudo.</p>`,
          stage: { focus: 'buttons' },
          task: null,
          hint: null
        }
      }
    },
    {
      title: 'Faders 5 a 8: os efeitos',
      body: `<p>Aperte o <b>FADER BANK</b> e a luz acende: os mesmos 4 faders viram os faders 5 a 8. Eles mudam o <i>timbre</i>, o jeito do som. Embaixo, o efeito fica desligado; quanto mais alto, mais forte:</p>
<ul>
  <li><b>Fader 5, corte</b>: subindo, os agudos somem e o som fica abafado, como música ouvida do outro lado da parede;</li>
  <li><b>Fader 6, distorção</b>: deixa o som sujo e áspero, como uma guitarra de rock;</li>
  <li><b>Fader 7, reverb</b>: faz parecer que você toca numa sala grande ou numa igreja;</li>
  <li><b>Fader 8, delay</b>: repete cada nota como um eco que vai sumindo.</li>
</ul>
<p class="muted">Os efeitos valem para tudo que o site toca. Com os 4 faders embaixo, o som fica limpo.</p>
<p class="do">Aperte o <b>FADER BANK</b>, toque algumas teclas e suba o <b>fader 5</b> aos poucos.</p>`,
      stage: { focus: 'faders' },
      task: { type: 'control', group: 'faders', index: 4 },
      hint: 'Com a luz do FADER BANK acesa, deslize o primeiro fader.',
      variants: {
        smk25: {
          title: 'SC/CH',
          body: `<p>O segundo botão é o <b>SC/CH</b>, de escala e acorde. Ele tem dois modos:</p>
<ul>
  <li><b>Escala</b>: toda tecla cai dentro da escala escolhida, então nenhuma nota soa fora;</li>
  <li><b>Acorde</b>: cada tecla toca um acorde inteiro, com um dedo só.</li>
</ul>
<p class="muted">Para mudar os ajustes, segure o SC/CH e aperte a tecla marcada no painel. A lição "Modos de escala e de acorde" mostra tudo.</p>`,
          stage: { focus: 'buttons' },
          task: null,
          hint: null
        }
      }
    },
    {
      title: 'Botões',
      body: `<p>OCTAVE- e OCTAVE+ deixam o teclado mais grave ou mais agudo. Uma <b>oitava</b> são 12 teclas, com a mesma nota mais grave ou mais aguda. Use quando a música pedir notas além das {keys} teclas.</p>
<p>Os outros botões ligam funções: ARP, NOTE REPEAT, SCALE, CHORD, GLOBE (ajustes), BT (Bluetooth), PATCH, PARA e FX (som interno) e SEQ (sequenciador). Cada um tem uma lição em "Recursos do seu teclado".</p>
<p>A porta USB-C dá energia e liga o teclado ao computador.</p>`,
      stage: { focus: 'buttons' },
      variants: {
        smk25: {
          body: `<p><b>OCT-</b> e <b>OCT+</b> deixam o teclado mais grave ou mais agudo. Uma <b>oitava</b> são 12 teclas, com a mesma nota mais grave ou mais aguda. Use quando a música pedir notas além das 25 teclas.</p>
<p class="do">Aperte os dois juntos para voltar ao normal.</p>
<ul>
  <li><b>PLAY</b>, <b>STOP</b> e <b>REC</b> tocam, param e gravam no programa de música;</li>
  <li><b>BT</b> liga o Bluetooth: segure até a luz piscar.</li>
</ul>
<p>A porta USB atrás dá energia e liga o teclado ao computador.</p>`
        }
      }
    },
    {
      title: 'Teclas',
      body: `<p>As teclas tocam as notas. Quanto mais força, mais volume.</p>
<p class="do">Ouça a diferença:</p>`,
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
      body: `<p class="do">Toque a tecla mais à esquerda e a mais à direita.</p>
<p class="muted">Se a mais grave não for um Dó, ajuste com os botões de oitava.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'keyFinder', props: {} }
    }
  ]
};
