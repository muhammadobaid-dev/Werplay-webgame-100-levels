export function isGrazeDistance(distanceSquared: number, collisionRadius: number, radiusMultiplier: number): boolean {
  const hitRadiusSquared = collisionRadius * collisionRadius;
  const grazeRadius = collisionRadius * radiusMultiplier;
  return distanceSquared > hitRadiusSquared && distanceSquared <= grazeRadius * grazeRadius;
}
