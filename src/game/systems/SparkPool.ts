import Phaser from 'phaser';
import { COLORS, DEPTH } from '../constants';

interface Spark {
  readonly sprite: Phaser.GameObjects.Arc;
  velocityX: number;
  velocityY: number;
  remainingMs: number;
  totalMs: number;
}

export class SparkPool {
  private readonly sparks: Spark[];
  private cursor = 0;

  public constructor(scene: Phaser.Scene, size = 64) {
    this.sparks = Array.from({ length: size }, () => ({
      sprite: scene.add.circle(-100, -100, 3, COLORS.white, 1).setDepth(DEPTH.particles).setVisible(false).setActive(false),
      velocityX: 0,
      velocityY: 0,
      remainingMs: 0,
      totalMs: 1,
    }));
  }

  public burst(x: number, y: number, color: number, count: number, force = 150): void {
    for (let index = 0; index < count; index += 1) {
      const spark = this.sparks[this.cursor];
      this.cursor = (this.cursor + 1) % this.sparks.length;
      if (!spark) continue;
      const angle = (index / count) * Math.PI * 2 + Math.random() * 0.42;
      const speed = force * (0.55 + Math.random() * 0.55);
      spark.velocityX = Math.cos(angle) * speed;
      spark.velocityY = Math.sin(angle) * speed;
      spark.totalMs = 340 + Math.random() * 240;
      spark.remainingMs = spark.totalMs;
      spark.sprite
        .setPosition(x, y)
        .setRadius(2 + Math.random() * 3.5)
        .setFillStyle(color, 1)
        .setAlpha(1)
        .setScale(1)
        .setVisible(true)
        .setActive(true);
    }
  }

  public trail(x: number, y: number, color: number = COLORS.blue): void {
    this.burst(x, y, color, 1, 38);
  }

  public update(deltaMs: number): void {
    const delta = deltaMs / 1_000;
    for (const spark of this.sparks) {
      if (!spark.sprite.active) continue;
      spark.remainingMs -= deltaMs;
      if (spark.remainingMs <= 0) {
        spark.sprite.setActive(false).setVisible(false);
        continue;
      }
      spark.velocityY += 42 * delta;
      spark.sprite.x += spark.velocityX * delta;
      spark.sprite.y += spark.velocityY * delta;
      const life = spark.remainingMs / spark.totalMs;
      spark.sprite.setAlpha(life).setScale(0.45 + life * 0.7);
    }
  }

  public destroy(): void {
    for (const spark of this.sparks) spark.sprite.destroy();
  }
}
