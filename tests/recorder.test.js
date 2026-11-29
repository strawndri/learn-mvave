import assert from 'node:assert/strict';
import { test } from 'node:test';
import { extensionFor, formatDuration, pickMimeType } from '../src/audio/recorder.js';

test('the recorder picks the first format the browser supports', () => {
  assert.equal(pickMimeType((type) => type.startsWith('audio/ogg')), 'audio/ogg;codecs=opus');
  assert.equal(pickMimeType(() => false), '');
});

test('file extension and length label', () => {
  assert.equal(extensionFor('audio/webm;codecs=opus'), 'webm');
  assert.equal(extensionFor('audio/ogg;codecs=opus'), 'ogg');
  assert.equal(extensionFor('audio/mp4'), 'm4a');
  assert.equal(formatDuration(65000), '1:05');
  assert.equal(formatDuration(0), '0:00');
});
