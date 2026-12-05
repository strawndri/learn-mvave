// Lesson: Start here
export default {
  id: 'start',
  module: 'start',
  title: 'Start here',
  minutes: 5,
  steps: [
    {
      title: 'What your keyboard is',
      body: `<p>The {device} is a <b>MIDI controller keyboard</b>. It sends the notes to your computer or phone. The sound comes out there.</p>
<p class="muted">The buttons are a little different between the Pro and the Elite. If you are not sure, check your manual.</p>`,
      variants: {
        smk25: {
          body: `<p>The {device} is a <b>MIDI controller keyboard</b>. It sends the notes to your computer or phone. The sound comes out there.</p>
<p class="muted">It has 25 keys, 8 pads and 8 knobs. If you are not sure, check the manual.</p>`
        }
      }
    },
    {
      title: 'Connect',
      body: `<ol>
  <li>Plug the keyboard into your computer with the {usb} cable from the box;</li>
  <li>Open this site in <b>Chrome</b> or <b>Edge</b>;</li>
  <li>At the top of the site, click <b>Connect keyboard</b> and accept;</li>
  <li>Press a key: it lights up on the screen.</li>
</ol>`,
      hint: 'If you see "permission denied", click the lock next to the address and allow MIDI.'
    },
    {
      title: 'Test the sound',
      body: '<p class="do">No keyboard? Click the keys or use <kbd>A</kbd> to <kbd>K</kbd> on your computer.</p><p><kbd>Z</kbd> and <kbd>X</kbd> change the <b>octave</b>.</p>',
      stage: { focus: 'keys' }
    },
    {
      title: 'How to study',
      body: `<ul>
  <li>Follow the lessons in order;</li>
  <li>Each lesson has short steps: read, play and move on;</li>
  <li>Practice a little every day.</li>
</ul>`
    }
  ]
};
