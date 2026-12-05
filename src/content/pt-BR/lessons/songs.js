// Lesson: Primeiras músicas
export default {
  id: 'songs',
  module: 'practice',
  title: 'Primeiras músicas',
  minutes: 15,
  steps: [
    {
      title: 'Como estudar',
      body: `<ol>
  <li>Ouça a música antes;</li>
  <li>Estude um pedaço <i>pequeno</i> de cada vez;</li>
  <li>Toque <i>devagar</i> e sem errar;</li>
  <li>Depois junte os pedaços.</li>
</ol>`
    },
    {
      title: 'Pratique',
      body: '<p class="do">Toque a <b>tecla verde</b>. A música espera você.</p>',
      stage: { focus: 'keys' },
      widget: { name: 'songTrainer', props: {} }
    },
    {
      title: 'Depois',
      body: `<ul>
  <li>Procure partituras de "piano fácil";</li>
  <li>Synthesia e Flowkey funcionam com o {device};</li>
  <li>O MuseScore tem partituras grátis.</li>
</ul>`
    }
  ]
};
