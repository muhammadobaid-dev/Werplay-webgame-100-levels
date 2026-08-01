import Phaser from 'phaser';
import { COLORS, CREDITS, DEPTH, FONTS } from '../constants';
import type { GameLayout } from '../core/ResponsiveLayout';

export class PauseOverlay extends Phaser.GameObjects.Container {
  private readonly shade: Phaser.GameObjects.Rectangle;
  private readonly panel: Phaser.GameObjects.Rectangle;
  private readonly heading: Phaser.GameObjects.Text;
  private readonly instruction: Phaser.GameObjects.Text;
  private readonly credit: Phaser.GameObjects.Text;

  public constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    this.shade = scene.add.rectangle(0, 0, 10, 10, COLORS.shadow, 0.75).setOrigin(0);
    this.panel = scene.add.rectangle(0, 0, 340, 210, COLORS.deep, 0.97).setRounded(28).setStrokeStyle(2, COLORS.cyan, 0.45);
    this.heading = scene.add.text(0, -42, 'PAUSED', {
      fontFamily: FONTS.display,
      fontSize: '34px',
      fontStyle: 'bold',
      color: '#f5fbff',
      letterSpacing: 4,
    }).setOrigin(0.5);
    this.instruction = scene.add.text(0, 18, 'Tap or press P to continue', {
      fontFamily: FONTS.body,
      fontSize: '15px',
      color: '#a8c8d8',
    }).setOrigin(0.5);
    this.credit = scene.add.text(0, 58, CREDITS.createdBy, {
      fontFamily: FONTS.body,
      fontSize: '12px',
      color: '#5affe0',
    }).setOrigin(0.5);
    this.add([this.shade, this.panel, this.heading, this.instruction, this.credit]);
    this.setDepth(DEPTH.overlay - 10).setAlpha(0);
    scene.add.existing(this);
    scene.tweens.add({ targets: this, alpha: 1, duration: 180, ease: 'Quad.Out' });
  }

  public layout(layout: GameLayout): void {
    this.setPosition(layout.width * 0.5, layout.height * 0.52);
    this.shade.setPosition(-layout.width * 0.5, -layout.height * 0.52).setSize(layout.width, layout.height);
    const scale = Math.max(0.78, Math.min(1.08, (layout.width - layout.safeMargin * 2) / 360));
    for (const object of [this.panel, this.heading, this.instruction, this.credit]) object.setScale(scale);
  }
}
