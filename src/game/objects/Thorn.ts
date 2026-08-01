import Phaser from 'phaser';
import { COLORS, DEPTH } from '../constants';
import { polar, type Point } from '../core/geometry';

export class Thorn extends Phaser.GameObjects.Container {
  public orbitAngle = 0;
  public orbitRadiusFactor = 0.54;
  public speedMultiplier = 1;
  public collisionRadius = 16;
  private radialPhase = 0;
  private readonly spike: Phaser.GameObjects.Triangle;
  private readonly tip: Phaser.GameObjects.Arc;
  private readonly eye: Phaser.GameObjects.Arc;
  private rushActive = false;

  public constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    const shadow = scene.add.triangle(2, 4, 0, 24, 18, -18, -18, -18, COLORS.shadow, 0.4);
    this.spike = scene.add.triangle(0, 0, 0, 24, 18, -18, -18, -18, COLORS.coral, 0.96).setStrokeStyle(2, COLORS.rose, 0.45);
    this.tip = scene.add.circle(0, 18, 4, COLORS.rose, 0.85);
    this.eye = scene.add.circle(0, -6, 3.2, COLORS.white, 0.8);
    this.add([shadow, this.spike, this.tip, this.eye]);
    this.setDepth(DEPTH.hazards);
    scene.add.existing(this);
  }

  public setRushActive(active: boolean): void {
    if (active === this.rushActive) return;
    this.rushActive = active;
    this.spike.setFillStyle(active ? COLORS.deep : COLORS.coral, active ? 0.85 : 0.96);
    this.spike.setStrokeStyle(active ? 3 : 2, active ? COLORS.gold : COLORS.rose, active ? 0.8 : 0.45);
    this.tip.setFillStyle(active ? COLORS.gold : COLORS.rose, active ? 1 : 0.85);
    this.eye.setFillStyle(active ? COLORS.gold : COLORS.white, active ? 1 : 0.8);
  }

  public configure(angle: number, radiusFactor: number, speedMultiplier: number): void {
    this.orbitAngle = angle;
    this.orbitRadiusFactor = radiusFactor;
    this.speedMultiplier = speedMultiplier;
    this.radialPhase = Math.abs(speedMultiplier) * 2.4;
    this.setVisible(true).setActive(true);
  }

  public step(center: Point, arenaRadius: number, angularSpeed: number, deltaSeconds: number): void {
    this.orbitAngle += angularSpeed * this.speedMultiplier * deltaSeconds;
    this.radialPhase += deltaSeconds;
    const radialPulse = Math.sin(this.radialPhase * 1.65 + this.speedMultiplier) * 0.035;
    const position = polar(center, this.orbitAngle, arenaRadius * (this.orbitRadiusFactor + radialPulse));
    this.setPosition(position.x, position.y).setRotation(this.orbitAngle + Math.PI / 2);
    const scale = Math.max(0.72, arenaRadius / 280);
    this.setScale(scale);
    this.collisionRadius = 15 * scale;
  }
}
