// Lesson: Intervals (reference table is built from INTERVALS)
import { INTERVALS } from '../../../theory/intervals.js';

const referenceRows = INTERVALS.filter(i => i.reference)
  .map(i => `  <tr><td>${i.name} (${i.short})</td><td>${i.reference}</td></tr>`)
  .join('\n');

export default {
  id: 'intervals',
  module: 'fundamentals',
  title: 'Intervals',
  minutes: 8,
  steps: [
    {
      title: 'What it is',
      body: '<p>An interval is the distance between two notes. Count the notes, including the first and the last: C, D, E is a <b>third</b>.</p>',
      stage: { focus: 'keys', keys: [60, 64] }
    },
    {
      title: 'Explore',
      body: '<p>Pick a note and an interval, and listen.</p>',
      stage: { focus: 'keys' },
      widget: { name: 'intervalExplorer', props: {} }
    },
    {
      title: 'Songs to remember',
      body: `<table class="table">
  <tr><th>Interval</th><th>Starts like</th></tr>
${referenceRows}
</table>`
    }
  ]
};
