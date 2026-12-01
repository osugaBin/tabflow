// Practice metronome patterns — pure logic (testable).
//
// Every pattern is rendered with ONE electronic beep; steps differ
// only in velocity (loudness) or silence — no other timbres, no
// instrument simulation. Patterns live on an eighth-note grid:
//   4/4, Reggae, Rock: 8 steps  (1 & 2 & 3 & 4 &)
//   3/4:               6 steps  (1 & 2 & 3 &)
//
// Reggae is the One Drop pattern:
//   step 0  '1'  silent          (the "drop": beat 1 is left empty)
//   step 2  '2'  light  0.45
//   step 4  '3'  STRONG 1.00     (the one-drop accent)
//   step 6  '4'  light  0.45
//   odd steps '&' skank cues 0.30 when enabled, silent when disabled

export type RhythmPattern = '4/4' | '3/4' | 'Reggae' | 'Rock';

export const RHYTHM_PATTERNS: RhythmPattern[] = ['4/4', '3/4', 'Reggae', 'Rock'];

export const STRONG_VELOCITY = 1.0;
export const LIGHT_VELOCITY = 0.45;
export const SKANK_VELOCITY = 0.3;

export function patternStepCount(pattern: RhythmPattern): number {
  return pattern === '3/4' ? 6 : 8;
}

export function patternLabels(pattern: RhythmPattern): string[] {
  const beats = patternStepCount(pattern) / 2;
  const labels: string[] = [];
  for (let b = 1; b <= beats; b++) {
    labels.push(String(b), '&');
  }
  return labels;
}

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

const TABLES: Record<Exclude<RhythmPattern, 'Reggae'>, number[]> = {
  // Accent on beat 1, light ticks on the other quarter beats.
  '4/4': [1, 0, 0.45, 0, 0.45, 0, 0.45, 0],
  // Waltz: accent on beat 1, light on 2 and 3.
  '3/4': [1, 0, 0.45, 0, 0.45, 0],
  // Backbeat: strong on 1 and 3, medium on 2 and 4.
  'Rock': [0.85, 0, 0.5, 0, 0.85, 0, 0.5, 0],
};

export function patternVelocity(pattern: RhythmPattern, step: number, skankOn: boolean): number {
  if (pattern === 'Reggae') {
    return stepVelocity(step, skankOn);
  }
  const table = TABLES[pattern];
  return table[((step % table.length) + table.length) % table.length];
}
