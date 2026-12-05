// Lesson: Ear training
export default {
  id: 'ear',
  module: 'practice',
  title: 'Ear training',
  minutes: 10,
  steps: [
    {
      title: 'Notes',
      body: '<p>Start from <b>C</b>. Five minutes a day already helps.</p>',
      stage: { focus: 'keys' },
      widget: { name: 'noteEarQuiz', props: {} }
    },
    {
      title: 'Intervals',
      body: '<p class="do">Listen to two notes, one after the other. How <b>far apart</b> are they?</p>',
      stage: { focus: 'keys' },
      widget: { name: 'intervalEarQuiz', props: {} }
    },
    {
      title: 'Chords',
      body: '<p>A <b>major</b> chord sounds <i>happy</i>. A <b>minor</b> chord sounds <i>sad</i>.</p>',
      stage: { focus: 'keys' },
      widget: { name: 'chordEarQuiz', props: {} }
    }
  ]
};
