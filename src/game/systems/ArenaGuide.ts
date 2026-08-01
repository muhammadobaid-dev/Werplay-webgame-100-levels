import Phaser from 'phaser';
import { COLORS, DEPTH } from '../constants';
import type { GameLayout } from '../core/ResponsiveLayout';
import { polar } from '../core/geometry';

export class ArenaGuide {
  private readonly graphics: Phaser.GameObjects.Graphics;

  public constructor(scene: Phaser.Scene) {
    this.graphics = scene.add.graphics().setDepth(DEPTH.orbit);
  }

  public draw(layout: GameLayout, targetAngle: number, aligned: boolean, perfect: boolean, tutorial: boolean, rushActive: boolean): void {
    const g = this.graphics.clear();
    g.lineStyle(2, COLORS.white, 0.12);
    g.strokeCircle(layout.centerX, layout.centerY, layout.arenaRadius * 0.78);
    g.lineStyle(1.5, COLORS.cyan, 0.1);
    g.strokeCircle(layout.centerX, layout.centerY, layout.arenaRadius * 0.54);
    g.lineStyle(1, COLORS.mint, 0.06);
    g.strokeCircle(layout.centerX, layout.centerY, layout.arenaRadius * 0.36);
    if (rushActive) {
      g.lineStyle(3, COLORS.gold, 0.16);
      g.strokeCircle(layout.centerX, layout.centerY, layout.arenaRadius * 0.92);
    }
    if (aligned || tutorial) {
      const center = { x: layout.centerX, y: layout.centerY };
      const start = polar(center, targetAngle, layout.arenaRadius * 0.88);
      const end = polar(center, targetAngle + Math.PI, layout.arenaRadius * 0.88);
      const lineColor = perfect ? COLORS.mint : aligned ? COLORS.gold : COLORS.cyan;
      g.lineStyle(perfect ? 4 : tutorial ? 3 : 2, lineColor, perfect ? 0.78 : aligned ? 0.38 : 0.22);
      g.lineBetween(start.x, start.y, end.x, end.y);
    }
  }

  public destroy(): void { this.graphics.destroy(); }
}
