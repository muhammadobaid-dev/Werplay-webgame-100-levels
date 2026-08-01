import { GAME } from '../constants';
import { shortestAngleDelta } from './geometry';

export function alignmentError(playerAngle: number, targetAngle: number): number {
  const direct = Math.abs(shortestAngleDelta(playerAngle, targetAngle));
  const opposite = Math.abs(shortestAngleDelta(playerAngle + Math.PI, targetAngle));
  return Math.min(direct, opposite);
}

export function isPerfectAlignment(playerAngle: number, targetAngle: number): boolean {
  return alignmentError(playerAngle, targetAngle) <= GAME.perfectToleranceRadians;
}
