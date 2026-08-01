import Phaser from 'phaser';
import { COLORS, DEPTH, FONTS } from '../constants';
import type { GameLayout } from '../core/ResponsiveLayout';

export class TutorialCue extends Phaser.GameObjects.Container {
  private readonly tap: Phaser.GameObjects.Arc;
  private readonly finger: Phaser.GameObjects.Arc;

  public constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    const label = scene.add.text(0, 0, 'TAP TO DASH', {
      fontFamily: FONTS.display,
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#f5fbff',
      letterSpacing: 2.5,
      align: 'center',
    }).setOrigin(0.5);
    const sublabel = scene.add.text(0, 28, 'Cross the light  ·  Avoid the thorns', {
      fontFamily: FONTS.body,
      fontSize: '13px',
      color: '#a8c8d8',
      align: 'center',
    }).setOrigin(0.5);
    this.tap = scene.add.circle(0, -48, 26, COLORS.white, 0.05).setStrokeStyle(2, COLORS.cyan, 0.7);
    this.finger = scene.add.circle(0, -48, 9, COLORS.white, 0.95);
    this.add([this.tap, this.finger, label, sublabel]);
    this.setDepth(DEPTH.hud);
    scene.add.existing(this);
    scene.tweens.add({ targets: this.tap, scale: { from: 0.65, to: 1.4 }, alpha: { from: 0.85, to: 0 }, duration: 900, repeat: -1, ease: 'Quad.Out' });
    scene.tweens.add({ targets: this.finger, y: '-=8', duration: 640, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

  public layout(layout: GameLayout): void {
    this.setPosition(layout.width * 0.5, layout.instructionY).setScale(layout.uiScale);
  }

  public dismiss(reducedMotion: boolean): void {
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      y: this.y + 12,
      duration: reducedMotion ? 0 : 230,
      onComplete: () => {
        this.destroy();
      },
    });
  }
}
