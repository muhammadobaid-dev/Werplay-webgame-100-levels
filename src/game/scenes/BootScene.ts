import Phaser from 'phaser';
import { COLORS } from '../constants';

export class BootScene extends Phaser.Scene {
  public constructor() {
    super('Boot');
  }

  public create(): void {
    this.cameras.main.setBackgroundColor(COLORS.ink);
    this.registry.set('reducedMotion', window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (!this.registry.has('currentLevel')) this.registry.set('currentLevel', 1);
    this.scene.start('Title');
  }
}
