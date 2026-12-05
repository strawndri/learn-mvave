import assert from 'node:assert/strict';
import { test } from 'node:test';
import { encodeWav, extensionFor, formatDuration, pickMimeType } from '../src/audio/recorder.js';

test('the recorder picks the first format the browser supports', () => {
  assert.equal(pickMimeType((type) => type.startsWith('audio/ogg')), 'audio/ogg;codecs=opus');
  assert.equal(pickMimeType(() => false), '');
});

test('file extension and length label', () => {
  assert.equal(extensionFor('audio/webm;codecs=opus'), 'webm');
  assert.equal(extensionFor('audio/ogg;codecs=opus'), 'ogg');
  assert.equal(extensionFor('audio/mp4'), 'm4a');
  assert.equal(extensionFor('audio/wav'), 'wav');
  assert.equal(formatDuration(65000), '1:05');
  assert.equal(formatDuration(0), '0:00');
});

/** A fake AudioBuffer: the same four members the encoder reads. */
const fakeBuffer = (channels, sampleRate = 44100) => ({
  numberOfChannels: channels.length,
  sampleRate,
  length: channels[0].length,
  getChannelData: (i) => channels[i],
});
const text = (view, offset, length) => String.fromCharCode(...Array.from({ length }, (_, i) => view.getUint8(offset + i)));

test('the WAV header says RIFF, WAVE, 16-bit PCM, with the rate, channels and sizes of the audio', () => {
  const frames = 100;
  const bytes = encodeWav(fakeBuffer([new Float32Array(frames), new Float32Array(frames)], 48000));
  const view = new DataView(bytes);
  assert.equal(text(view, 0, 4), 'RIFF');
  assert.equal(text(view, 8, 4), 'WAVE');
  assert.equal(text(view, 12, 4), 'fmt ');
  assert.equal(view.getUint16(20, true), 1, 'PCM');
  assert.equal(view.getUint16(22, true), 2, 'channels');
  assert.equal(view.getUint32(24, true), 48000, 'sample rate');
  assert.equal(view.getUint32(28, true), 48000 * 4, 'bytes per second');
  assert.equal(view.getUint16(32, true), 4, 'bytes per frame');
  assert.equal(view.getUint16(34, true), 16, 'bits per sample');
  assert.equal(text(view, 36, 4), 'data');
  assert.equal(view.getUint32(40, true), frames * 4, 'data size');
  assert.equal(view.getUint32(4, true), bytes.byteLength - 8, 'RIFF size');
  assert.equal(bytes.byteLength, 44 + frames * 4);
});

test('WAV samples are interleaved, scaled to 16 bits and clamped', () => {
  const left = Float32Array.from([0, 1, -1, 0.5, 2, -3]);
  const right = Float32Array.from([0, -1, 1, -0.5, 0, 0]);
  const view = new DataView(encodeWav(fakeBuffer([left, right])));
  const sample = (frame, channel) => view.getInt16(44 + (frame * 2 + channel) * 2, true);
  assert.deepEqual([sample(0, 0), sample(0, 1)], [0, 0]);
  assert.deepEqual([sample(1, 0), sample(1, 1)], [32767, -32768]);
  assert.deepEqual([sample(2, 0), sample(2, 1)], [-32768, 32767]);
  assert.equal(sample(3, 0), 16384);
  assert.equal(sample(3, 1), -16384);
  assert.equal(sample(4, 0), 32767, 'above 1 is clamped, not wrapped');
  assert.equal(sample(5, 0), -32768, 'below -1 is clamped, not wrapped');
});

test('an empty recording is a valid WAV with no samples', () => {
  const view = new DataView(encodeWav(fakeBuffer([new Float32Array(0)])));
  assert.equal(view.byteLength, 44);
  assert.equal(view.getUint32(40, true), 0);
});
