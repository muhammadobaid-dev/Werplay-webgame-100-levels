import type { RunSnapshot } from './RunState';

export type RunRank = 'S' | 'A' | 'B' | 'C' | 'D';

export function rankFor(snapshot: RunSnapshot): RunRank {
  const target = Math.max(1, snapshot.lightsToWin);
  if (snapshot.phase === 'won' && snapshot.perfects >= Math.ceil(target * 0.75) && snapshot.lives === 3) return 'S';
  if (snapshot.phase === 'won' && snapshot.perfects >= Math.ceil(target * 0.45)) return 'A';
  if (snapshot.phase === 'won' || snapshot.lights >= Math.ceil(target * 0.75)) return 'B';
  if (snapshot.lights >= Math.ceil(target * 0.4)) return 'C';
  return 'D';
}
