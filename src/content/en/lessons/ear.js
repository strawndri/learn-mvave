// Lesson: Ear training
export default {
  id: 'ear',
  module: 'practice',
  title: 'Ear training',
  minutes: 10,
  steps: [
    {
      title: 'Notes',
      body: '<p>Use C as your reference. 5 minutes a day already helps.</p>',
      stage: { focus: 'keys' },
      widget: { name: 'noteEarQuiz', props: {} }
    },
    {
      title: 'Intervals',
      body: '<p>Two notes, one after the other. How far apart are they?</p>',
      stage: { focus: 'keys' },
      widget: { name: 'intervalEarQuiz', props: {} }
    },
    {
      title: 'Chords',
      body: '<p>Major sounds happy. Minor sounds sad.</p>',
      stage: { focus: 'keys' },
      widget: { name: 'chordEarQuiz', props: {} }
    }
  ]
};
