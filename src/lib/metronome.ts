// Reggae One Drop practice metronome — pattern logic (pure, testable).
//
// One bar of 4/4 on an eighth-note grid:  1  &  2  &  3  &  4  &
// Every audible step is the SAME electronic beep; steps differ only in
// velocity (loudness) or silence — no other timbres, no instruments.
//
//   step 0  '1'  silent          (the "drop": beat 1 is left empty)
//   step 2  '2'  light  0.45
//   step 4  '3'  STRONG 1.00     (the one-drop accent)
//   step 6  '4'  light  0.45
//   odd steps '&' skank cues 0.30 when enabled, silent when disabled
//   (softer than the beat-3 accent, on the same beep)

export const STEP_LABELS = ['1', '&', '2', '&', '3', '&', '4', '&'] as const;

export const STRONG_VELOCITY = 1.0;
export const LIGHT_VELOCITY = 0.45;
export const SKANK_VELOCITY = 0.3;

export function stepVelocity(step: number, skankOn: boolean): number {
  const s = ((step % 8) + 8) % 8;
  switch (s) {
    case 0:
      return 0; // beat 1: silent
    case 4:
      return STRONG_VELOCITY; // beat 3: one-drop accent
    case 2:
    case 6:
      return LIGHT_VELOCITY; // beats 2 and 4
    default:
      return skankOn ? SKANK_VELOCITY : 0; // '&' offbeats
  }
}
