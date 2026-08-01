import Phaser from 'phaser';
import { COLORS, DEPTH } from '../constants';

export class OrbitalSeed extends Phaser.GameObjects.Container {
  private readonly glow: Phaser.GameObjects.Arc;
  private readonly outerGlow: Phaser.GameObjects.Arc;
  private readonly seedCore: Phaser.GameObjects.Arc;
  private readonly highlight: Phaser.GameObjects.Arc;
  private readonly leafA: Phaser.GameObjects.Ellipse;
  private readonly leafB: Phaser.GameObjects.Ellipse;

  public constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    this.outerGlow = scene.add.circle(0, 0, 32, COLORS.cyan, 0.08);
    this.glow = scene.add.circle(0, 0, 24, COLORS.blue, 0.16);
    this.seedCore = scene.add.circle(0, 0, 10, COLORS.white, 1).setStrokeStyle(3, COLORS.cyan, 0.95);
    this.highlight = scene.add.circle(-3, -3, 3, COLORS.white, 0.55);
    this.leafA = scene.add.ellipse(-8, 9, 11, 20, COLORS.mint, 0.96).setRotation(-0.7);
    this.leafB = scene.add.ellipse(8, 9, 11, 20, COLORS.blue, 0.96).setRotation(0.7);
    this.add([this.outerGlow, this.glow, this.leafA, this.leafB, this.seedCore, this.highlight]);
    this.setDepth(DEPTH.player);
    scene.add.existing(this);
  }

  public setRadiusScale(arenaRadius: number): void {
    this.setScale(Math.max(0.78, Math.min(1.3, arenaRadius / 245)));
  }

  public setInvulnerable(active: boolean): void {
    this.setAlpha(active ? 0.45 : 1);
  }

  public pulse(reducedMotion: boolean): void {
    this.scene.tweens.killTweensOf(this);
    this.scene.tweens.add({
      targets: this,
      scaleX: this.scaleX * 1.3,
      scaleY: this.scaleY * 0.82,
      duration: reducedMotion ? 0 : 90,
      yoyo: true,
      ease: 'Sine.Out',
    });
  }

  public override update(time: number): void {
    this.glow.setScale(0.9 + Math.sin(time * 0.007) * 0.13);
    this.outerGlow.setScale(0.95 + Math.sin(time * 0.005) * 0.1);
  }
}
