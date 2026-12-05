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
      body: `<p>O <b>sequenciador</b> toca um padrão em loop, com até 64 passos. O teclado guarda 8 padrões e salva cada mudança.</p>
<p class="do">Aperte <b>SEQ</b> para abrir, <b>SEQ PLAY</b> para tocar ou parar e <b>SEQ REC</b> para gravar.</p>
<p class="muted">Com ARP ou NOTE REPEAT ligado, o sequenciador não começa.</p>`,
      stage: { focus: 'buttons' },
      widget: { name: 'sequencer', props: { mode: 'drum' } }
    },
    {
      title: 'Modo Drum',
      body: `<p>No <b>modo Drum</b>, cada pad é uma faixa de bateria. Aperte um pad para <i>escolher</i> a faixa e de novo para <i>editar</i> os passos.</p>
<p class="do">Monte uma batida: bumbo nos passos 1, 5, 9 e 13, caixa no 5 e no 13, hi-hat nos ímpares.</p>`,
      stage: { focus: 'pads' },
      widget: { name: 'sequencer', props: { mode: 'drum' } }
    },
    {
      title: 'Modo Key',
      body: `<p>No <b>modo Key</b>, cada pad é um passo. Você grava de duas formas:</p>
<ul>
  <li><b>À mão</b>: segure o pad de um passo e aperte teclas para pôr as notas. Aperte de novo para tirar;</li>
  <li><b>Passo a passo</b>: ligue o SEQ REC. Cada tecla entra no passo atual e avança. Para um acorde, aperte as teclas juntas.</li>
</ul>
<p class="muted">Nota mais longa: segure o primeiro e o último passo e aperte a tecla. Esquerda e Direita mostram os 16 passos seguintes.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'sequencer', props: { mode: 'keys' } }
    },
    {
      title: 'Modo Live',
      body: `<p>No <b>modo Live</b> você só <i>toca</i>. O sequenciador grava em <i>tempo real</i>, com mais precisão que os passos, e repete em loop.</p>`,
      stage: { focus: 'keys' },
      widget: { name: 'sequencer', props: { mode: 'live' } }
    },
    {
      title: 'Ajustes',
      body: `<ul>
  <li><b>Step</b>: quantos passos o loop tem (até 64);</li>
  <li><b>Gate</b>: quanto tempo cada nota dura;</li>
  <li><b>Swing</b>: deixa o ritmo mais gingado;</li>
  <li><b>Tempo</b>: a velocidade, em BPM;</li>
  <li><b>Rate</b>: o tamanho de um passo (de 1/4 a 1/32, e tercinas).</li>
</ul>
<p class="muted">Limpar um padrão no teclado: segure SEQ, aperte Direita, vá até Clear Pattern e aperte a tecla Reset (o último Dó). SAVE guarda o padrão.</p>`,
      widget: { name: 'sequencer', props: {} }
    }
  ]
};
