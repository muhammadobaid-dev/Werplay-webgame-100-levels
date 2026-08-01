import Phaser from 'phaser';
import { COLORS, DEPTH, GAME } from '../constants';

export class Planet extends Phaser.GameObjects.Container {
  private readonly outerGlow: Phaser.GameObjects.Arc;
  private readonly aura: Phaser.GameObjects.Arc;
  private readonly ground: Phaser.GameObjects.Arc;
  private readonly ring: Phaser.GameObjects.Arc;
  private readonly petals: Phaser.GameObjects.Ellipse[] = [];
  private readonly core: Phaser.GameObjects.Arc;
  private readonly coreHighlight: Phaser.GameObjects.Arc;
  private radius = 100;
  private readonly petalCount: number;

  public constructor(scene: Phaser.Scene, petalCount = GAME.lightsToWin) {
    super(scene, 0, 0);
    this.petalCount = petalCount;
    this.outerGlow = scene.add.circle(0, 0, 140, COLORS.blue, 0.04);
    this.aura = scene.add.circle(0, 0, 116, COLORS.blue, 0.07).setStrokeStyle(2, COLORS.cyan, 0.22);
    this.ground = scene.add.circle(0, 0, 88, COLORS.deep, 1).setStrokeStyle(3, COLORS.mint, 0.35);
    this.ring = scene.add.circle(0, 0, 72, COLORS.white, 0).setStrokeStyle(1, COLORS.white, 0.12);
    this.core = scene.add.circle(0, 0, 18, COLORS.gold, 0.55).setStrokeStyle(2, COLORS.white, 0.7);
    this.coreHighlight = scene.add.circle(-4, -5, 5, COLORS.white, 0.35);
    this.add([this.outerGlow, this.aura, this.ground, this.ring]);

    for (let index = 0; index < this.petalCount; index += 1) {
      const angle = -Math.PI / 2 + (index / this.petalCount) * Math.PI * 2;
      const petal = scene.add
        .ellipse(Math.cos(angle) * 46, Math.sin(angle) * 46, 26, 56, index % 2 === 0 ? COLORS.mint : COLORS.blue, 0.95)
        .setRotation(angle + Math.PI / 2)
        .setScale(0.05)
        .setAlpha(0.14);
      this.petals.push(petal);
      this.add(petal);
    }

    this.add([this.core, this.coreHighlight]);
    this.setDepth(DEPTH.planet);
    scene.add.existing(this);
  }

  public layout(x: number, y: number, arenaRadius: number): void {
    this.setPosition(x, y);
    this.radius = arenaRadius * 0.29;
    const scale = this.radius / 88;
    this.outerGlow.setRadius(this.radius * 1.55);
    this.aura.setRadius(this.radius * 1.28);
    this.ground.setRadius(this.radius);
    this.ring.setRadius(this.radius * 0.82);
    this.core.setRadius(this.radius * 0.2);
    this.coreHighlight.setRadius(this.radius * 0.055).setPosition(-this.radius * 0.05, -this.radius * 0.06);
    for (let index = 0; index < this.petals.length; index += 1) {
      const petal = this.petals[index];
      if (!petal) continue;
      const angle = -Math.PI / 2 + (index / this.petals.length) * Math.PI * 2;
      petal.setPosition(Math.cos(angle) * this.radius * 0.52, Math.sin(angle) * this.radius * 0.52);
      petal.setSize(26 * scale, 56 * scale);
    }
  }

  public setProgress(lights: number, reducedMotion: boolean): void {
    for (let index = 0; index < this.petals.length; index += 1) {
      const petal = this.petals[index];
      if (!petal) continue;
      const active = index < lights;
      this.scene.tweens.killTweensOf(petal);
      if (active) {
        this.scene.tweens.add({
          targets: petal,
          scale: 1,
          alpha: 0.95,
          duration: reducedMotion ? 0 : 340,
          ease: 'Back.Out',
        });
      } else {
        petal.setScale(0.05).setAlpha(0.14);
      }
    }
    this.scene.tweens.add({
      targets: this.core,
      scale: { from: 1.35, to: 1 },
      duration: reducedMotion ? 0 : 220,
      ease: 'Quad.Out',
    });
  }

  public setRushActive(active: boolean): void {
    this.outerGlow.setFillStyle(active ? COLORS.gold : COLORS.blue, active ? 0.1 : 0.04);
    this.aura.setFillStyle(active ? COLORS.gold : COLORS.blue, active ? 0.14 : 0.07);
    this.aura.setStrokeStyle(active ? 3 : 2, active ? COLORS.gold : COLORS.cyan, active ? 0.5 : 0.22);
    this.core.setFillStyle(active ? COLORS.mint : COLORS.gold, active ? 0.85 : 0.55);
  }

  public showOutcome(won: boolean, reducedMotion: boolean): void {
    this.scene.tweens.killTweensOf(this.petals);
    if (won) {
      this.scene.tweens.add({
        targets: this.petals,
        scale: 1.14,
        alpha: 1,
        duration: reducedMotion ? 0 : 360,
        yoyo: !reducedMotion,
        ease: 'Back.Out',
        stagger: reducedMotion ? 0 : 35,
      });
      this.aura.setFillStyle(COLORS.gold, 0.24).setStrokeStyle(4, COLORS.gold, 0.75);
      this.outerGlow.setFillStyle(COLORS.gold, 0.14);
      return;
    }
    this.scene.tweens.add({
      targets: this.petals,
      scaleX: 0.62,
      scaleY: 0.82,
      alpha: 0.38,
      angle: '+=12',
      duration: reducedMotion ? 0 : 420,
      ease: 'Sine.In',
      stagger: reducedMotion ? 0 : 25,
    });
    this.ground.setStrokeStyle(3, COLORS.coral, 0.5);
    this.core.setFillStyle(COLORS.coral, 0.45);
  }

  public override update(time: number): void {
    this.aura.setScale(1 + Math.sin(time * 0.0018) * 0.035);
    this.outerGlow.setScale(1 + Math.sin(time * 0.0012) * 0.05);
    this.core.setAlpha(0.7 + Math.sin(time * 0.004) * 0.16);
    this.ring.setRotation(time * 0.00035);
  }
}
