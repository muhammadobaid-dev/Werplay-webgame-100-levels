import Phaser from 'phaser';
import { COLORS, DEPTH } from '../constants';
import type { Point } from '../core/geometry';

export class LightTarget extends Phaser.GameObjects.Container {
  private readonly halo: Phaser.GameObjects.Arc;
  private readonly outerHalo: Phaser.GameObjects.Arc;
  private readonly ring: Phaser.GameObjects.Arc;
  private readonly core: Phaser.GameObjects.Star;
  private readonly motionMark: Phaser.GameObjects.Arc;
  private moving = false;

  public constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    this.outerHalo = scene.add.circle(0, 0, 42, COLORS.gold, 0.06);
    this.halo = scene.add.circle(0, 0, 32, COLORS.gold, 0.12);
    this.ring = scene.add.circle(0, 0, 20, COLORS.gold, 0.1).setStrokeStyle(3, COLORS.gold, 0.95);
    this.core = scene.add.star(0, 0, 6, 6, 13, COLORS.white, 1);
    this.motionMark = scene.add.circle(0, 0, 28, COLORS.gold, 0).setStrokeStyle(2, COLORS.cyan, 0).setScale(1, 0.58);
    this.add([this.outerHalo, this.halo, this.motionMark, this.ring, this.core]);
    this.setDepth(DEPTH.pickups);
    scene.add.existing(this);
  }

  public setMoving(moving: boolean): void {
    this.moving = moving;
    this.motionMark.setStrokeStyle(2, COLORS.cyan, moving ? 0.9 : 0);
  }

  public placeAt(point: Point, arenaRadius: number): void {
    this.setPosition(point.x, point.y).setVisible(true).setActive(true).setScale(Math.max(0.8, arenaRadius / 260));
  }

  public setFocus(perfect: boolean, rushActive: boolean): void {
    const color = perfect ? COLORS.mint : COLORS.gold;
    this.ring.setStrokeStyle(perfect ? 4 : 3, color, perfect ? 1 : 0.92);
    this.halo.setFillStyle(rushActive ? COLORS.mint : color, rushActive ? 0.22 : 0.12);
    this.outerHalo.setFillStyle(rushActive ? COLORS.mint : color, rushActive ? 0.12 : 0.06);
    this.core.setFillStyle(perfect ? COLORS.mint : COLORS.white, 1);
  }

  public override update(time: number): void {
    this.setRotation(time * (this.moving ? 0.0024 : 0.0014));
    this.halo.setScale(0.88 + Math.sin(time * 0.006) * 0.15);
    this.outerHalo.setScale(0.92 + Math.sin(time * 0.004) * 0.12);
    this.ring.setAlpha(0.65 + Math.sin(time * 0.005) * 0.25);
  }
}
