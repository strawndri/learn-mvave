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
  <li>Practice one <i>small</i> piece at a time;</li>
  <li>Play <i>slowly</i> and without mistakes;</li>
  <li>Then put the pieces together.</li>
</ol>`
    },
    {
      title: 'Practice',
      body: '<p class="do">Play the <b>green key</b>. The song waits for you.</p>',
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
