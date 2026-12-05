import { MAX_BPM, MIN_BPM, createMetronomeClock } from '../audio/metronome-clock.js';
import { UI } from '../content/index.js';
import { button, optionSelect } from '../ui/components.js';
import { h } from '../utils/dom.js';

/** A metronome with a bar counter, a tap-tempo button and optional eighth-note subdivision. */
export function mountMetronome(container, { scope }) {
  const bpmDisplay = h('div', { class: 'metronome__bpm' });
  const dots = h('div', { class: 'metronome__dots' });
  const slider = h('input', {
    type: 'range', min: MIN_BPM, max: MAX_BPM, 'aria-label': UI.widgets.metronome.tempo,
    oninput: (event) => clock.setBpm(Number(event.target.value)),
  });
  const startButton = button(UI.widgets.metronome.start, { primary: true, onClick: () => clock.toggle() });

  function drawDots() {
    dots.replaceChildren(...Array.from({ length: clock.beatsPerBar }, (_, i) => h('span', { class: `metronome__dot${i === 0 ? ' is-first' : ''}` })));
  }

  function highlightDot(index) {
    [...dots.children].forEach((dot, i) => dot.classList.toggle('is-on', i === index));
  }

  function show() {
    slider.value = clock.bpm;
    bpmDisplay.innerHTML = `<b>${clock.bpm}</b> bpm`;
    startButton.textContent = clock.running ? UI.widgets.metronome.stop : UI.widgets.metronome.start;
    startButton.classList.toggle('is-active', clock.running);
    if (dots.children.length !== clock.beatsPerBar) drawDots();
  }

  const clock = createMetronomeClock(scope, { onBeat: highlightDot, onChange: show });

  const subdivideBox = h('input', { type: 'checkbox', onchange: (event) => clock.setSubdivide(event.target.checked) });
  container.append(h('div', { class: 'widget metronome' },
    bpmDisplay, dots, slider,
    h('div', { class: 'widget__row' },
      button('−', { 'aria-label': UI.widgets.metronome.slower, onClick: () => clock.setBpm(clock.bpm - 1) }),
      startButton,
      button('+', { 'aria-label': UI.widgets.metronome.faster, onClick: () => clock.setBpm(clock.bpm + 1) }),
      button(UI.widgets.metronome.tap, { title: UI.widgets.metronome.tapHint, onClick: () => clock.tap() })),
    h('div', { class: 'widget__row' },
      optionSelect({
        label: UI.widgets.metronome.beats,
        value: '4',
        options: [2, 3, 4, 6].map((count) => [String(count), UI.widgets.metronome.beatsOption(count)]),
        onChange: (value) => clock.setBeats(Number(value)),
      }),
      h('label', { class: 'field' }, subdivideBox, ` ${UI.widgets.metronome.subdivide}`))));
  drawDots();
  show();
}
