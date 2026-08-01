import Phaser from 'phaser';
import { COLORS, DEPTH } from '../constants';
import type { GameLayout } from '../core/ResponsiveLayout';
import { Random } from '../core/Random';

interface StarSeed {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  readonly alpha: number;
  readonly twinkle: number;
}

interface NebulaBlob {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  readonly color: number;
  readonly alpha: number;
}

export class BackgroundView {
  private readonly graphics: Phaser.GameObjects.Graphics;
  private readonly stars: readonly StarSeed[];
  private readonly nebulas: readonly NebulaBlob[];
  private layoutState?: GameLayout;
  private energy = 0;
  private rushActive = false;

  public constructor(scene: Phaser.Scene) {
    this.graphics = scene.add.graphics().setDepth(DEPTH.background);
    const random = new Random(0xb1005);
    this.stars = Array.from({ length: 110 }, () => ({
      x: random.next(),
      y: random.next(),
      radius: random.between(0.5, 2.4),
      alpha: random.between(0.1, 0.62),
      twinkle: random.between(0.4, 1.6),
    }));
    this.nebulas = [
      { x: 0.18, y: 0.22, radius: 0.48, color: COLORS.blue, alpha: 0.05 },
      { x: 0.82, y: 0.7, radius: 0.55, color: COLORS.lilac, alpha: 0.04 },
      { x: 0.55, y: 0.18, radius: 0.32, color: COLORS.mint, alpha: 0.035 },
      { x: 0.3, y: 0.78, radius: 0.38, color: COLORS.coral, alpha: 0.025 },
    ];
  }

  public layout(layout: GameLayout): void {
    this.layoutState = layout;
    const g = this.graphics.clear();
    const minSide = Math.min(layout.width, layout.height);

    g.fillGradientStyle(COLORS.deep, COLORS.deep, COLORS.ink, COLORS.abyss, 1);
    g.fillRect(0, 0, layout.width, layout.height);

    for (const blob of this.nebulas) {
      const boost = this.rushActive ? 1.6 : 1 + this.energy * 0.9;
      g.fillStyle(this.rushActive && blob.color === COLORS.lilac ? COLORS.gold : blob.color, blob.alpha * boost);
      g.fillCircle(blob.x * layout.width, blob.y * layout.height, blob.radius * minSide);
    }

    // Soft vignette rings for arena depth
    g.lineStyle(2, COLORS.cyan, 0.04 + this.energy * 0.04);
    g.strokeCircle(layout.centerX, layout.centerY, layout.arenaRadius * 1.18);
    g.lineStyle(1, COLORS.white, 0.03);
    g.strokeCircle(layout.centerX, layout.centerY, layout.arenaRadius * 1.42);

    for (const star of this.stars) {
      const sparkle = this.rushActive ? star.alpha * 1.35 : star.alpha;
      g.fillStyle(star.radius > 1.7 ? (this.rushActive ? COLORS.gold : COLORS.mint) : COLORS.white, sparkle);
      g.fillCircle(star.x * layout.width, star.y * layout.height, star.radius * layout.uiScale * star.twinkle * 0.75);
    }

    // Horizon glow under the garden
    g.fillStyle(this.rushActive ? COLORS.gold : COLORS.blue, 0.045 + this.energy * 0.05);
    g.fillEllipse(layout.centerX, layout.height * 0.92, layout.width * 0.9, layout.height * 0.22);
  }

  public setEnergy(progress: number, rushActive: boolean): void {
    const nextEnergy = Math.max(0, Math.min(1, progress));
    if (Math.abs(nextEnergy - this.energy) < 0.02 && rushActive === this.rushActive) return;
    this.energy = nextEnergy;
    this.rushActive = rushActive;
    if (this.layoutState) this.layout(this.layoutState);
  }

  public destroy(): void {
    this.graphics.destroy();
  }
}
