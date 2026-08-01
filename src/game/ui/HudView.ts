import Phaser from 'phaser';
import { COLORS, CREDITS, DEPTH, FONTS, GAME } from '../constants';
import type { GameLayout } from '../core/ResponsiveLayout';
import type { RunSnapshot } from '../core/RunState';
import { difficultyFor } from '../systems/DifficultyDirector';

export class HudView {
  private readonly title: Phaser.GameObjects.Text;
  private readonly objective: Phaser.GameObjects.Text;
  private readonly levelBadge: Phaser.GameObjects.Text;
  private readonly score: Phaser.GameObjects.Text;
  private readonly timer: Phaser.GameObjects.Text;
  private readonly lives: Phaser.GameObjects.Text;
  private readonly combo: Phaser.GameObjects.Text;
  private readonly credit: Phaser.GameObjects.Text;
  private readonly track: Phaser.GameObjects.Rectangle;
  private readonly fill: Phaser.GameObjects.Rectangle;
  private readonly trackGlow: Phaser.GameObjects.Rectangle;
  private readonly soundButton: Phaser.GameObjects.Container;
  private readonly soundIcon: Phaser.GameObjects.Text;
  private readonly pauseButton: Phaser.GameObjects.Container;
  private readonly pauseIcon: Phaser.GameObjects.Text;
  private readonly menuButton: Phaser.GameObjects.Container;
  private previousScore = 0;
  private previousLights = 0;
  private progressTrackWidth = 200;
  private progressTrackHeight = 8;

  public constructor(
    scene: Phaser.Scene,
    level: number,
    onSoundToggle: () => boolean,
    onPauseToggle: () => boolean,
    onMenu: () => void,
  ) {
    const textStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: FONTS.body,
      color: '#f5fbff',
    };
    this.title = scene.add.text(0, 0, 'BLOOMSHIFT', {
      ...textStyle, fontFamily: FONTS.display, fontSize: '22px', fontStyle: 'bold', letterSpacing: 3,
    });
    this.levelBadge = scene.add.text(0, 0, `LV ${level}`, {
      ...textStyle, fontSize: '12px', fontStyle: 'bold', color: '#ffd56a', letterSpacing: 1.5,
    });
    this.objective = scene.add.text(0, 0, 'GROW THE GARDEN', {
      ...textStyle, fontSize: '12px', color: '#5affe0', fontStyle: 'bold', letterSpacing: 1.2,
    });
    this.score = scene.add.text(0, 0, '0000', { ...textStyle, fontFamily: FONTS.mono, fontSize: '17px', fontStyle: 'bold' }).setOrigin(1, 0);
    this.timer = scene.add.text(0, 0, '0:40', { ...textStyle, fontFamily: FONTS.mono, fontSize: '17px', fontStyle: 'bold' }).setOrigin(1, 0);
    this.lives = scene.add.text(0, 0, '◆ ◆ ◆', { ...textStyle, fontSize: '16px', color: '#ff6b8a' });
    this.combo = scene.add.text(0, 0, '', { ...textStyle, fontSize: '14px', color: '#ffd56a', fontStyle: 'bold' }).setOrigin(0.5, 0);
    this.credit = scene.add.text(0, 0, CREDITS.footer, {
      ...textStyle, fontSize: '11px', color: '#7a97a8', letterSpacing: 0.8,
    }).setOrigin(0.5, 1);
    this.trackGlow = scene.add.rectangle(0, 0, 200, 12, COLORS.mint, 0.08).setOrigin(0, 0.5);
    this.track = scene.add.rectangle(0, 0, 200, 8, COLORS.white, 0.1).setOrigin(0, 0.5);
    this.fill = scene.add.rectangle(0, 0, 0, 8, COLORS.mint, 1).setOrigin(0, 0.5);

    const soundCircle = scene.add.circle(0, 0, 20, COLORS.white, 0.07).setStrokeStyle(1, COLORS.cyan, 0.35);
    this.soundIcon = scene.add.text(0, -1, '♪', { ...textStyle, fontSize: '18px', fontStyle: 'bold' }).setOrigin(0.5);
    this.soundButton = scene.add.container(0, 0, [soundCircle, this.soundIcon]).setSize(46, 46).setInteractive({ useHandCursor: true });
    this.wireButton(scene, this.soundButton, () => {
      const muted = onSoundToggle();
      this.soundIcon.setText(muted ? 'X' : '♪').setColor(muted ? '#ff6b8a' : '#f5fbff');
    });

    const pauseCircle = scene.add.circle(0, 0, 20, COLORS.white, 0.07).setStrokeStyle(1, COLORS.cyan, 0.35);
    this.pauseIcon = scene.add.text(0, -1, 'II', { ...textStyle, fontSize: '12px', fontStyle: 'bold' }).setOrigin(0.5);
    this.pauseButton = scene.add.container(0, 0, [pauseCircle, this.pauseIcon]).setSize(46, 46).setInteractive({ useHandCursor: true });
    this.wireButton(scene, this.pauseButton, () => {
      this.setPaused(onPauseToggle());
    });

    const menuCircle = scene.add.circle(0, 0, 20, COLORS.white, 0.07).setStrokeStyle(1, COLORS.gold, 0.35);
    const menuIcon = scene.add.text(0, -1, '☰', { ...textStyle, fontSize: '16px', fontStyle: 'bold', color: '#ffd56a' }).setOrigin(0.5);
    this.menuButton = scene.add.container(0, 0, [menuCircle, menuIcon]).setSize(46, 46).setInteractive({ useHandCursor: true });
    this.wireButton(scene, this.menuButton, onMenu);

    for (const object of [
      this.title, this.levelBadge, this.objective, this.score, this.timer, this.lives, this.combo, this.credit,
      this.trackGlow, this.track, this.fill, this.soundButton, this.pauseButton, this.menuButton,
    ]) {
      object.setDepth(DEPTH.hud).setScrollFactor(0);
    }
  }

  public layout(layout: GameLayout): void {
    const scale = layout.uiScale;
    const left = layout.safeMargin;
    const right = layout.width - layout.safeMargin;
    this.title.setPosition(left, layout.hudY).setScale(scale);
    this.levelBadge.setPosition(left, layout.hudY + 26 * scale).setScale(scale);
    this.objective.setPosition(left, layout.hudY + 44 * scale).setScale(scale);
    this.score.setPosition(right - 148 * scale, layout.hudY + 1).setScale(scale);
    this.timer.setPosition(right - 148 * scale, layout.hudY + 26 * scale).setScale(scale);
    this.menuButton.setPosition(right - 112 * scale, layout.hudY + 22 * scale).setScale(scale).setData('baseScale', scale);
    this.pauseButton.setPosition(right - 64 * scale, layout.hudY + 22 * scale).setScale(scale).setData('baseScale', scale);
    this.soundButton.setPosition(right - 16 * scale, layout.hudY + 22 * scale).setScale(scale).setData('baseScale', scale);
    this.lives.setPosition(left, layout.hudY + 68 * scale).setScale(scale);
    this.combo.setPosition(layout.width * 0.5, layout.hudY + 68 * scale).setScale(scale);
    this.progressTrackWidth = Math.max(120, Math.min(280, layout.width - layout.safeMargin * 2));
    this.progressTrackHeight = 8 * scale;
    const progress = Number(this.fill.getData('progress')) || 0;
    const progressX = layout.width * 0.5 - this.progressTrackWidth / 2;
    const progressY = layout.hudY + 100 * scale;
    this.trackGlow.setPosition(progressX - 2, progressY).setSize(this.progressTrackWidth + 4, this.progressTrackHeight + 4);
    this.track.setPosition(progressX, progressY).setSize(this.progressTrackWidth, this.progressTrackHeight);
    this.fill.setPosition(progressX, progressY).setSize(this.progressTrackWidth * progress, this.progressTrackHeight);
    this.credit.setPosition(layout.width * 0.5, layout.height - layout.safeMargin * 0.55).setScale(scale);
  }

  public update(snapshot: RunSnapshot): void {
    const seconds = Math.ceil(snapshot.remainingMs / 1_000);
    const minutes = Math.floor(seconds / 60);
    const rem = seconds % 60;
    this.timer.setText(`${minutes}:${rem.toString().padStart(2, '0')}`).setColor(seconds <= 8 ? '#ff9bb0' : '#f5fbff');
    this.score.setText(snapshot.score.toString().padStart(4, '0'));
    this.lives.setText(Array.from({ length: GAME.startingLives }, (_, index) => (index < snapshot.lives ? '◆' : '◇')).join(' '));
    const difficulty = difficultyFor(snapshot.level, snapshot.lights);
    this.levelBadge.setText(`LV ${snapshot.level}`);
    this.objective.setText(`${snapshot.lights}/${snapshot.lightsToWin} LIGHTS  ·  ${difficulty.stageName}`);
    if (snapshot.rushRemainingMs > 0) {
      this.combo.setText(`BLOOM RUSH  ${Math.ceil(snapshot.rushRemainingMs / 1_000)}s`).setColor('#5affe0');
    } else if (snapshot.precisionChain > 0) {
      this.combo.setText(`PERFECT CHAIN  x${snapshot.precisionChain}`).setColor('#ffd56a');
    } else {
      this.combo.setText(snapshot.combo >= 2 ? `COMBO  x${snapshot.combo}` : '').setColor('#ffd56a');
    }
    const progress = snapshot.lights / snapshot.lightsToWin;
    this.fill.setData('progress', progress);
    this.fill.setSize(this.progressTrackWidth * progress, this.progressTrackHeight);
    this.fill.setFillStyle(snapshot.rushRemainingMs > 0 ? COLORS.gold : COLORS.mint);
    this.trackGlow.setFillStyle(snapshot.rushRemainingMs > 0 ? COLORS.gold : COLORS.mint, 0.1);
    if (snapshot.score > this.previousScore) this.pulse(this.score);
    if (snapshot.lights > this.previousLights) this.pulseProgress();
    this.previousScore = snapshot.score;
    this.previousLights = snapshot.lights;
  }

  public setPaused(paused: boolean): void {
    this.pauseIcon.setText(paused ? '>' : 'II').setColor(paused ? '#5affe0' : '#f5fbff');
  }

  public destroy(): void {
    for (const object of [
      this.title, this.levelBadge, this.objective, this.score, this.timer, this.lives, this.combo, this.credit,
      this.trackGlow, this.track, this.fill, this.soundButton, this.pauseButton, this.menuButton,
    ]) object.destroy();
  }

  private wireButton(scene: Phaser.Scene, button: Phaser.GameObjects.Container, onActivate: () => void): void {
    const baseScale = (): number => Number(button.getData('baseScale')) || 1;
    button.on(Phaser.Input.Events.POINTER_OVER, () => button.setScale(baseScale() * 1.06));
    button.on(Phaser.Input.Events.POINTER_OUT, () => button.setScale(baseScale()));
    button.on(Phaser.Input.Events.POINTER_DOWN, (_pointer: Phaser.Input.Pointer, _x: number, _y: number, event: Phaser.Types.Input.EventData) => {
      event.stopPropagation();
      button.setScale(baseScale() * 0.88);
    });
    button.on(Phaser.Input.Events.POINTER_UP, (_pointer: Phaser.Input.Pointer, _x: number, _y: number, event: Phaser.Types.Input.EventData) => {
      event.stopPropagation();
      onActivate();
      scene.tweens.add({ targets: button, scale: baseScale(), duration: 150, ease: 'Back.Out' });
    });
  }

  private pulse(target: Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Transform): void {
    this.score.scene.tweens.killTweensOf(target);
    this.score.scene.tweens.add({ targets: target, scaleX: 1.12, scaleY: 1.12, yoyo: true, duration: 90, ease: 'Quad.Out' });
  }

  private pulseProgress(): void {
    this.score.scene.tweens.killTweensOf(this.fill);
    this.fill.setAlpha(1);
    this.score.scene.tweens.add({ targets: this.fill, alpha: 0.55, yoyo: true, duration: 90, ease: 'Quad.Out' });
  }
}
