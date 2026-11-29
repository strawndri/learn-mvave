import { getRecordingStream } from './synth.js';

/**
 * Records what the app plays (the same sound that goes to the speakers) with MediaRecorder.
 * The browser picks the file format: WebM or Ogg (Opus) in Chrome, Edge and Firefox, MP4 in Safari.
 */

const MIME_TYPES = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/webm', 'audio/mp4'];

/** The first format the browser can record, or '' to let it choose. */
export function pickMimeType(isSupported) {
  return MIME_TYPES.find((type) => isSupported(type)) ?? '';
}

/** File extension for a recorded format. */
export function extensionFor(mimeType) {
  if (mimeType.includes('ogg')) return 'ogg';
  if (mimeType.includes('mp4')) return 'm4a';
  return 'webm';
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
