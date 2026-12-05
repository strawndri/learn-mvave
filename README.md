# learn-mvave

an interactive guide for learning the M-VAVE SMK-37 Pro or SMK-25 MIDI keyboard from zero. pick your keyboard on the home page and the lessons, the texts and the drawing follow it. each lesson is a short sequence of steps: read a line, try it on the keyboard, move on. a drawing of your keyboard lights up the keys, pads, knobs and faders you need.

every feature in the two manuals can be tried in the browser, even without the keyboard: the arpeggiator, scale and chord modes, note repeat, octave and banks, the SMK-37 Pro's built-in sounds (patch banks, PARA and FX) and its sequencer. the function buttons on the drawing can be clicked.

use it online: https://strawndri.github.io/learn-mvave/

the site is in English and Brazilian Portuguese. it follows the browser language, and the language button in the header switches it (the page reloads). texts live in `src/content/en` and `src/content/pt-BR` with the same files and keys; `npm test` fails if a translation is missing. to add a language, copy a folder, translate it and add the code to `LANGUAGES` in `src/i18n/language.js`.

run it locally with `npm start` (a small server that turns off browser caching) and open http://localhost:8000. run the tests with `npm test`.
