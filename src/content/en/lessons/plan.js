// Lesson: 8-week plan
export default {
  id: 'plan',
  module: 'practice',
  title: '8-week plan',
  minutes: 5,
  steps: [
    {
      title: '20-minute routine',
      body: `<table class="table">
  <tr><th>Time</th><th>What to do</th></tr>
  <tr><td>3 min</td><td>Warm up: five fingers, slowly</td></tr>
  <tr><td>5 min</td><td>Scales and chords of the week</td></tr>
  <tr><td>3 min</td><td>One quiz</td></tr>
  <tr><td>7 min</td><td>New song, in small pieces</td></tr>
  <tr><td>2 min</td><td>A song you already know</td></tr>
</table>`
    },
    {
      title: '8 weeks',
      body: '<p class="do">Check what you have done.</p><p class="muted">It is saved in this browser.</p>',
      widget: { name: 'studyPlan', props: {} }
    }
  ]
};
