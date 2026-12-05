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
      body: `<p>Com o <b>NOTE REPEAT</b> ligado, um pad que você segura toca de novo e de novo, no andamento. É ótimo para hi-hats rápidos e rufos de bateria.</p>
<p>Clique em <b>REPEAT</b> no desenho (ele acende) e segure um pad com o mouse.</p>`,
      stage: { focus: 'pads' },
      task: { type: 'pad', index: 2 },
      widget: { name: 'repeatPanel', props: {} }
    },
    {
      title: 'Ajustes',
      body: `<ul>
  <li><b>Tempo</b> e <b>Rate</b>: a velocidade das batidas;</li>
  <li><b>Gate</b>: quanto tempo cada batida dura;</li>
  <li><b>Swing</b>: dá balanço às batidas;</li>
  <li><b>Latch</b>: o pad continua repetindo depois que você solta. Aperte de novo para parar.</li>
</ul>
<p class="muted">Com o Latch ligado, o botão NOTE REPEAT não desliga a repetição. Desligue o Latch primeiro.</p>`,
      stage: { focus: 'pads' },
      widget: { name: 'repeatPanel', props: {} }
    }
  ]
};
