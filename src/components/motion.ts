// Every animation number lives here.

export const SWIPE = {
  maxRotate: 12,
  rotateAt: 300,
  nextScaleFrom: 0.96,
  nextScaleAt: 110,
  stampFrom: 30,
  distance: 110,
  velocity: 600,
  velocityMinOffset: 30,
  exitMs: 220,
  buttonMs: 260,
  exitDistance: 600,
  spring: { type: "spring", stiffness: 500, damping: 32 },
  vibrate: 15,
  tapSlop: 8,
} as const;

export const MATCH = {
  inMs: 350,
  squash: 0.94,
  squashMs: 80,
  flashMs: 120,
  vibrate: [20, 30, 40],
  tilt: 5,
  settleMs: 350,
  textDelayMs: 600,
  textMs: 300,
  textScale: 1.8,
  textTilt: -3,
  buttonsDelayMs: 900,
} as const;

export const STAMP = {
  inMs: 180,
  fromScale: 2.4,
  extraRotate: 10,
  shake: [0, -4, 4, -2, 0],
  shakeMs: 160,
  settleScale: 1.03,
  settleMs: 300,
  vibrate: 40,
  textDelayMs: 600,
} as const;

export const FADE_MS = 150;
/** The safety note waits for the "It's a plan!" stamp to land. */
export const SAFETY_DELAY_MS = 1200;
/** How long each city stays on the first page. */
export const CITY_SLIDE_MS = 3500;
export const CITY_FADE_MS = 900;
