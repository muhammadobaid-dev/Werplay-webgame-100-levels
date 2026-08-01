export const CREDITS = {
  creator: 'Muhammad Obaid',
  createdBy: 'Created by Muhammad Obaid',
  course: 'CEGA Game Development Course',
  tagline: 'Made with skills from CEGA',
  footer: 'Muhammad Obaid  ·  CEGA',
} as const;

export const GAME = {
  totalLevels: 100,
  lightsToWin: 8,
  maxHazards: 5,
  startingLives: 3,
  durationSeconds: 40,
  dashDurationMs: 310,
  hitInvulnerabilityMs: 1_050,
  alignmentToleranceRadians: 0.22,
  perfectToleranceRadians: 0.065,
  perfectTimeBonusMs: 1_200,
  maxRemainingMs: 48_000,
  perfectsForRush: 3,
  rushDurationMs: 4_200,
  rushExtensionMs: 1_000,
  maxRushRemainingMs: 7_200,
  grazeScore: 5,
  grazeTimeBonusMs: 500,
  grazeRadiusMultiplier: 1.1,
  movingTargetChance: 0.28,
  movingTargetSpeedFactor: 0.5,
  movingTargetsFromLights: 4,
  maxDeltaMs: 34,
} as const;

/** Cosmic aurora garden — mint, gold, coral on deep night sky */
export const COLORS = {
  ink: 0x050e1c,
  deep: 0x0a1a30,
  abyss: 0x02060f,
  blue: 0x3ad4ff,
  cyan: 0x7ef0ff,
  mint: 0x5affe0,
  gold: 0xffd56a,
  amber: 0xffb347,
  coral: 0xff6b8a,
  rose: 0xff9bb0,
  lilac: 0xc4b5fd,
  white: 0xf5fbff,
  mist: 0xa8c8d8,
  shadow: 0x01050c,
} as const;

export const FONTS = {
  display: 'Bahnschrift, Candara, "Segoe UI", Trebuchet MS, sans-serif',
  body: 'Candara, "Segoe UI", Trebuchet MS, sans-serif',
  mono: 'Consolas, "Cascadia Mono", "Segoe UI Mono", monospace',
} as const;

export const DEPTH = {
  background: 0,
  orbit: 10,
  planet: 20,
  pickups: 30,
  hazards: 35,
  player: 40,
  particles: 50,
  hud: 100,
  overlay: 200,
} as const;
