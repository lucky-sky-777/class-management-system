/** Shared motion language for Daylight Modern landing page */
export const BR_EASE_OUT = [0.23, 1, 0.32, 1] as const;

export const BR_SPRING_PILL = {
  type: "spring" as const,
  duration: 0.4,
  bounce: 0.12,
};

export const BR_SPRING_POP = {
  type: "spring" as const,
  duration: 0.32,
  bounce: 0.25,
};

const WAVE_DELAYS = [0, 0.055, 0.1, 0.14, 0.175, 0.205];

export function waveDelay(index: number): number {
  if (index < 0) return 0;
  if (index < WAVE_DELAYS.length) return WAVE_DELAYS[index];
  return WAVE_DELAYS[WAVE_DELAYS.length - 1] + (index - WAVE_DELAYS.length + 1) * 0.025;
}
