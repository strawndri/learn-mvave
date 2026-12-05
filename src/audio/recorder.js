import { getRecordingStream } from './synth.js';

/**
 * Records what the app plays (the same sound that goes to the speakers) with MediaRecorder.
 * The browser picks the format it records in (WebM or Ogg with Opus in Chrome, Edge and Firefox, MP4
 * in Safari), so when a take ends `toWav` turns it into a WAV file: it plays and opens everywhere.
 */

const MIME_TYPES = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/webm', 'audio/mp4'];

/** The first format the browser can record, or '' to let it choose. */
export function pickMimeType(isSupported) {
  return MIME_TYPES.find((type) => isSupported(type)) ?? '';
}

/** File extension for a recorded format. */
export function extensionFor(mimeType) {
  if (mimeType.includes('wav')) return 'wav';
  if (mimeType.includes('ogg')) return 'ogg';
  if (mimeType.includes('mp4')) return 'm4a';
  return 'webm';
}

/**
 * Encode audio as a WAV file (PCM, 16 bits, channels interleaved) and return its bytes.
 * `audioBuffer` is anything that looks like a Web Audio AudioBuffer: numberOfChannels, sampleRate,
 * length (in frames) and getChannelData(channel) with samples from -1 to 1.
 */
export function encodeWav(audioBuffer) {
  const { numberOfChannels: channels, sampleRate, length: frames } = audioBuffer;
  const bytesPerSample = 2;
  const dataBytes = frames * channels * bytesPerSample;
  const view = new DataView(new ArrayBuffer(44 + dataBytes));
  const writeText = (offset, text) => { for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i)); };

  writeText(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true); // the size of everything after these 8 bytes
  writeText(8, 'WAVE');
  writeText(12, 'fmt ');
  view.setUint32(16, 16, true); // the size of the fmt chunk
  view.setUint16(20, 1, true); // 1 = PCM, plain integer samples
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * channels * bytesPerSample, true); // bytes per second
  view.setUint16(32, channels * bytesPerSample, true); // bytes per frame
  view.setUint16(34, 16, true); // bits per sample
  writeText(36, 'data');
  view.setUint32(40, dataBytes, true);

  const data = Array.from({ length: channels }, (_, channel) => audioBuffer.getChannelData(channel));
  let offset = 44;
  for (let frame = 0; frame < frames; frame++) {
    for (let channel = 0; channel < channels; channel++) {
      // Clamp first: a sample above 1 would wrap around to a loud click in 16 bits.
      const sample = Math.max(-1, Math.min(1, data[channel][frame]));
      view.setInt16(offset, Math.round(sample < 0 ? sample * 0x8000 : sample * 0x7fff), true);
      offset += bytesPerSample;
    }
  }
  return view.buffer;
}

/**
 * Turn a recorded take into a WAV file. Resolves with { blob, mimeType, converted }. If the browser
 * cannot decode the take, the original file comes back unchanged (`converted: false`), so the user
 * still gets the recording.
 */
export async function toWav({ blob, mimeType }) {
  try {
    const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    // An offline context decodes without a user gesture and without opening the sound card.
    const decoder = new Offline(1, 1, 44100);
    const decoded = await decoder.decodeAudioData(await blob.arrayBuffer());
    return { blob: new Blob([encodeWav(decoded)], { type: 'audio/wav' }), mimeType: 'audio/wav', converted: true };
  } catch {
    return { blob, mimeType, converted: false };
  }
}

/** 65000 ms -> '1:05'. */
export function formatDuration(ms) {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export const canRecord = () => typeof window !== 'undefined' && typeof window.MediaRecorder !== 'undefined';

/**
 * Start recording. Returns null when the browser cannot record, or
 * { startedAt, stop(): Promise<{ blob, mimeType, ms }> }.
 */
export function startRecording() {
  if (!canRecord()) return null;
  const stream = getRecordingStream();
  if (!stream) return null;
  const mimeType = pickMimeType((type) => MediaRecorder.isTypeSupported(type));
  const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
  const chunks = [];
  recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
  const startedAt = performance.now();
  recorder.start(250);

  return {
    startedAt,
    stop() {
      return new Promise((resolve) => {
        recorder.onstop = () => {
          const type = recorder.mimeType || mimeType || 'audio/webm';
          resolve({ blob: new Blob(chunks, { type }), mimeType: type, ms: performance.now() - startedAt });
        };
        if (recorder.state !== 'inactive') recorder.stop();
      });
    },
  };
}
