/**
 * Shows every text of the page in lowercase (the look the site wants in Portuguese), except
 * acronyms (SMK-37, M-VAVE, MIDI, USB) and note or chord names (C, E, G, Am, F#, Cmaj7).
 *
 * It changes only what is on screen, never the content files: the content holds ids and names
 * the code looks up, so lowercasing the data itself would break things.
 */

const NOTE = /^[A-G](?:[#♯b♭]|m|maj|min|dim|aug|sus|add)?\d*$/;
const WORD = /<[^>]*>|\{\w+\}|[\p{L}\p{N}#♯♭'’-]+/gu;

/** A token that must keep its capitals: an acronym, or an all-caps name with a digit like SMK-37 or C4. */
const isAcronym = (word) => {
  const letters = word.replace(/[^\p{L}]/gu, '');
  if (/\p{N}/u.test(word)) return letters !== '' && letters === letters.toUpperCase(); // C4, SMK-37 (but not Do3)
  return (word.match(/\p{Lu}/gu) ?? []).length > 1;
};

export function lowerText(text) {
  const words = [...text.matchAll(WORD)].filter((m) => m[0][0] !== '<' && m[0][0] !== '{');
  const noteIndexes = new Set(words.map((m, i) => (NOTE.test(m[0]) ? i : -1)).filter((i) => i >= 0));
  const only = words.length === noteIndexes.size; // a lone note label, like a key name
  let i = -1;
  return text.replace(WORD, (token, offset) => {
    if (token[0] === '<' || token[0] === '{') return token;
    i += 1;
    if (isAcronym(token)) return token;
    if (noteIndexes.has(i)) {
      // At the start of a sentence "Em" or "A" is a word ("A roda..."); elsewhere (or next to other notes) it is a note.
      const sentenceStart = /(^|[.!?:]\s+)$/.test(text.slice(0, offset));
      const neighbour = noteIndexes.has(i - 1) || noteIndexes.has(i + 1);
      if (only || !sentenceStart || neighbour || /[#♯b♭]|\d|maj|dim|aug|sus/.test(token.slice(1))) return token;
    }
    return token.toLowerCase();
  });
}

// `.keep-case` marks ids shown as text, like the bank letters A to H.
const SKIP = 'script, style, textarea, input, [contenteditable], .keep-case, .smk37__screen, .edit-bar, .edit-pop, .edit-toast'; // the drawn screen copies the real one

function lowerNode(node) {
  const parent = node.parentElement;
  if (!parent || parent.closest(SKIP)) return;
  const text = lowerText(node.nodeValue);
  if (text !== node.nodeValue) node.nodeValue = text;
}

function lowerTree(root) {
  if (root.nodeType === Node.TEXT_NODE) return lowerNode(root);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) lowerNode(node);
}

export function lowercasePage() {
  lowerTree(document.body);
  new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'characterData') lowerNode(record.target);
      else record.addedNodes.forEach(lowerTree);
    }
  }).observe(document.body, { childList: true, characterData: true, subtree: true });
}
