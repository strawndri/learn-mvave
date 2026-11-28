/** Tap tempo (SMK-25): the tempo follows how fast you tap a button. */

export const TAP_RESET_MS = 2000; // a pause this long starts a new count
export const TAP_KEEP = 6; // only the last taps count
export const TAP_MIN_BPM = 30;
export const TAP_MAX_BPM = 300;

/**
 * Add a tap at time `now` (ms) to the earlier taps.
 * Returns `{ taps, bpm }`: the taps to keep, and the tempo (or null until there are two taps).
 * Pure: the `taps` argument is never changed.
 */
export function addTap(taps, now) {
  const last = taps[taps.length - 1];
  const fresh = last === undefined || now - last > TAP_RESET_MS || now < last ? [now] : [...taps, now];
  const kept = fresh.slice(-TAP_KEEP);
  if (kept.length < 2) return { taps: kept, bpm: null };
  const gap = (kept[kept.length - 1] - kept[0]) / (kept.length - 1);
  if (gap <= 0) return { taps: kept, bpm: null };
  const bpm = Math.round(60000 / gap);
  return { taps: kept, bpm: Math.min(TAP_MAX_BPM, Math.max(TAP_MIN_BPM, bpm)) };
}
