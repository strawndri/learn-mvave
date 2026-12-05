/**
 * A minimal publish/subscribe emitter.
 *
 * Events used across the app (payload in parentheses):
 *   note:on (midi, velocity, source) the player pressed a key; source: 'screen' | 'computer' | 'midi'
 *   note:off (midi)                  the player released a key
 *   note:lit (midi, on)              a key should look pressed (also fired for played-back notes)
 *   pad:hit (index, velocity)        a pad was pressed (index includes the pad bank)
 *   pad:lit (index)                  a pad sounded (also each note repeat hit): flash it
 *   performance:change (group)       octave, scale, chord, arpeggiator, note repeat or a bank changed
 *   arp:step (notes)                 the arpeggiator played a step
 *   device:button (id)               a function button on the drawing was clicked (its printed label)
 *   control:change (group, index, value)  a knob, fader or wheel moved (value 0..1, pitch -1..1)
 *   wheel:move ({ which })            the player moved the pitch or mod wheel ('pitch' | 'mod'), on the keyboard or the drawing
 *   midi:status ()                   MIDI availability or device list changed
 *   midi:message (data, command, channel)  a raw MIDI message arrived
 *   computer-keyboard:octave ()      the computer keyboard moved one octave
 *   keyboard:octave ({ shift })      the real keyboard plays in another octave (shift in semitones, read from its notes)
 *   sustain (on), bend (semitones), modulation (amount)
 *   audio:unavailable ()             the browser has no Web Audio
 *   audio:blocked ()                 the browser holds the sound until a click or a key press
 *   audio:running ()                 the sound plays again after being blocked
 *   progress:change ()               lesson progress or energy changed
 *   settings:change ()               notation or another setting changed
 *   device:change (device)           the player switched between the SMK-37 and the SMK-25
 */
export function createEmitter() {
  const handlers = new Map();

  return {
    /** Subscribe; returns a function that unsubscribes. */
    on(event, handler) {
      if (!handlers.has(event)) handlers.set(event, new Set());
      handlers.get(event).add(handler);
      return () => handlers.get(event).delete(handler);
    },
    emit(event, payload) {
      for (const handler of [...(handlers.get(event) || [])]) {
        try {
          handler(payload);
        } catch (error) {
          console.error(`Error in "${event}" handler`, error);
        }
      }
    },
  };
}

/** The application-wide event bus. */
export const events = createEmitter();
