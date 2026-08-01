import Phaser from 'phaser';
import { DEPTH } from '../constants';

interface MomentLabel {
  readonly text: Phaser.GameObjects.Text;
}

export class MomentLabelPool {
  private readonly labels: MomentLabel[];
  private cursor = 0;

  public constructor(private readonly scene: Phaser.Scene, size = 8) {
    this.labels = Array.from({ length: size }, () => ({
      text: scene.add.text(-100, -100, '', {
        fontFamily: 'Trebuchet MS, Arial, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#f4fbff',
        stroke: '#071225',
        strokeThickness: 5,
        align: 'center',
      }).setOrigin(0.5).setDepth(DEPTH.particles + 1).setVisible(false),
    }));
  }

  public show(x: number, y: number, message: string, color: string, scale = 1): void {
    const label = this.labels[this.cursor];
    this.cursor = (this.cursor + 1) % this.labels.length;
    if (!label) return;
    this.scene.tweens.killTweensOf(label.text);
    label.text
      .setPosition(x, y)
      .setText(message)
      .setColor(color)
      .setScale(scale * 0.72)
      .setAlpha(0)
      .setVisible(true);
    this.scene.tweens.add({
      targets: label.text,
      y: y - 34,
      alpha: { from: 1, to: 0 },
      scale: { from: scale * 0.72, to: scale },
      duration: 780,
      ease: 'Cubic.Out',
      onComplete: () => {
        label.text.setVisible(false);
      },
    });
  }

  public destroy(): void {
    for (const label of this.labels) label.text.destroy();
  }
}
