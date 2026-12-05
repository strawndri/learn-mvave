// Lesson: Treino de ouvido
export default {
  id: 'ear',
  module: 'practice',
  title: 'Treino de ouvido',
  minutes: 10,
  steps: [
    {
      title: 'Notas',
      body: '<p>Use o <b>Dó</b> como ponto de partida. Cinco minutos por dia já ajudam.</p>',
      stage: { focus: 'keys' },
      widget: { name: 'noteEarQuiz', props: {} }
    },
    {
      title: 'Intervalos',
      body: '<p class="do">Ouça duas notas, uma depois da outra. Qual é a <b>distância</b> entre elas?</p>',
      stage: { focus: 'keys' },
      widget: { name: 'intervalEarQuiz', props: {} }
    },
    {
      title: 'Acordes',
      body: '<p>Acorde <b>maior</b> soa <i>alegre</i>. Acorde <b>menor</b> soa <i>triste</i>.</p>',
      stage: { focus: 'keys' },
      widget: { name: 'chordEarQuiz', props: {} }
    }
  ]
};
