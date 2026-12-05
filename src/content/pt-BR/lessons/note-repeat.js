// Lesson: Note repeat (SMK-37 Pro only)
export default {
  id: 'note-repeat',
  module: 'features',
  devices: ['smk37'],
  title: 'Note repeat',
  minutes: 5,
  steps: [
    {
      title: 'Segure um pad e ele repete',
      body: `<p>Com o <b>NOTE REPEAT</b> ligado, o pad que você segura toca de novo e de novo, no andamento.</p>
<p class="do">Clique em <b>REPEAT</b> no desenho e segure um pad com o mouse.</p>`,
      stage: { focus: 'pads' },
      task: { type: 'pad', index: 2 },
      widget: { name: 'repeatPanel', props: { only: ['on'] } }
    },
    {
      title: 'Ajustes',
      body: `<ul>
  <li><b>Tempo</b> e <b>Rate</b>: a <i>velocidade</i> das batidas;</li>
  <li><b>Gate</b>: quanto cada batida <i>dura</i>;</li>
  <li><b>Swing</b>: batidas mais gingadas;</li>
  <li><b>Latch</b>: o pad segue <i>repetindo</i> depois que você solta.</li>
</ul>
<p class="do">Ligue o Latch e solte o pad. Para parar, aperte o pad de novo.</p>
<p class="muted">Com o Latch ligado, o NOTE REPEAT não para a repetição. Desligue o Latch antes.</p>`,
      stage: { focus: 'pads' },
      widget: { name: 'repeatPanel', props: { only: ['on', 'speed', 'latch'] } }
    }
  ]
};
