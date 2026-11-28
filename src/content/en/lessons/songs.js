// Lesson: First songs
export default {
  id: 'songs',
  module: 'practice',
  title: 'First songs',
  minutes: 15,
  steps: [
    {
      title: 'How to practice',
      body: `<ol>
  <li>Listen to the song first;</li>
  <li>Practice one small piece at a time;</li>
  <li>Play slowly, without mistakes;</li>
  <li>Then put the pieces together.</li>
</ol>`
    },
    {
      title: 'Practice',
      body: '<p>Play the green key. The song waits for you.</p>',
      stage: { focus: 'keys' },
      widget: { name: 'songTrainer', props: {} }
    },
    {
      title: 'Next',
      body: `<ul>
  <li>Look for "easy piano" sheet music;</li>
  <li>Synthesia and Flowkey work with the {device};</li>
  <li>MuseScore has free sheet music.</li>
</ul>`
    }
  ]
};
