// Lesson: The sequencer (SMK-37 Pro only)
export default {
  id: 'sequencer',
  module: 'features',
  devices: ['smk37'],
  title: 'O sequenciador',
  minutes: 15,
  steps: [
    {
      title: 'Um loop de passos',
      body: `<p>O <b>sequenciador</b> toca um padrão em loop: até 64 passos de notas ou de bateria. O teclado guarda 8 padrões, e cada mudança é salva no padrão atual.</p>
<p>Aperte <b>SEQ</b> para abrir, <b>SEQ PLAY</b> para tocar ou parar, e <b>SEQ REC</b> para gravar.</p>
<p class="muted">O sequenciador não começa enquanto ARP ou NOTE REPEAT estiver ligado.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'sequencer', props: { mode: 'drum' } }
    },
    {
      title: 'Modo Drum',
      body: `<p>No <b>modo Drum</b>, os 16 pads são 16 faixas de bateria. Aperte um pad para escolher a faixa, aperte de novo para editar, e depois ligue e desligue os passos.</p>
<p>Faça uma batida simples: bumbo nos passos 1, 5, 9 e 13, caixa no 5 e no 13, hi-hat em todos os passos ímpares.</p>`,
      stage: { focus: 'pads' },
      widget: { name: 'sequencer', props: { mode: 'drum' } }
    },
    {
      title: 'Modo Key',
      body: `<p>No <b>modo Key</b>, os 16 pads são 16 passos. Há duas formas de gravar:</p>
<ul>
  <li><b>À mão</b>: segure o pad de um passo e aperte teclas para colocá-las nesse passo. Aperte a tecla de novo para tirar;</li>
  <li><b>Passo a passo</b>: ligue SEQ REC. Cada tecla que você aperta entra no passo atual, e o sequenciador vai para o próximo. Aperte várias teclas juntas para gravar um acorde.</li>
</ul>
<p class="muted">Para a nota durar mais, segure o primeiro e o último passo juntos e aperte a tecla. Esquerda e Direita mostram os próximos 16 passos.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'sequencer', props: { mode: 'keys' } }
    },
    {
      title: 'Modo Live',
      body: `<p>No <b>modo Live</b>, você só toca. O sequenciador grava suas notas em tempo real, com um tempo mais fino que os passos, e toca de volta em loop.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'sequencer', props: { mode: 'live' } }
    },
    {
      title: 'Ajustes',
      body: `<ul>
  <li><b>Step</b>: quantos passos o loop tem (até 64);</li>
  <li><b>Gate</b>: quanto tempo cada nota dura;</li>
  <li><b>Swing</b>: um ritmo menos robótico, mais gingado;</li>
  <li><b>Tempo</b>: a velocidade em BPM;</li>
  <li><b>Rate</b>: o tamanho de um passo (1/4 a 1/32, e tercinas).</li>
</ul>
<p class="muted">Para limpar um padrão no teclado: segure SEQ, aperte o botão Direita, vá até Clear Pattern e aperte a tecla Reset (o último Dó). SAVE guarda o padrão à mão.</p>`,
      widget: { name: 'sequencer', props: {} }
    }
  ]
};
