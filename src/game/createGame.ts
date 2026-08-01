import Phaser from 'phaser';
import { COLORS } from './constants';
import { BootScene } from './scenes/BootScene';
import { GameScene } from './scenes/GameScene';
import { TitleScene } from './scenes/TitleScene';

export function createGame(): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.CANVAS,
    parent: 'game',
    backgroundColor: COLORS.ink,
    width: Math.max(320, window.innerWidth),
    height: Math.max(320, window.innerHeight),
    banner: false,
    transparent: false,
    antialias: true,
    render: {
      antialias: true,
      roundPixels: false,
      powerPreference: 'low-power',
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: '100%',
      height: '100%',
    },
    input: {
      activePointers: 1,
      smoothFactor: 0,
      touch: { capture: true },
    },
    fps: {
      target: 60,
      min: 30,
      smoothStep: true,
    },
    scene: [BootScene, TitleScene, GameScene],
  });
}
