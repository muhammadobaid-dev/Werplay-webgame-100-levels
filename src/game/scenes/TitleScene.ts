import Phaser from 'phaser';
import { COLORS, CREDITS, DEPTH, FONTS, GAME } from '../constants';
import { calculateLayout, type GameLayout } from '../core/ResponsiveLayout';
import { BackgroundView } from '../systems/BackgroundView';
import { chapterLabel } from '../systems/DifficultyDirector';
import { bestForLevel, loadProgress } from '../systems/LevelProgress';
import { audioService } from '../../platform/AudioService';
import { announce } from '../../platform/AccessibleAnnouncer';

export class TitleScene extends Phaser.Scene {
  private background!: BackgroundView;
  private layoutState!: GameLayout;
  private selectedLevel = 1;
  private highestUnlocked = 1;
  private brand!: Phaser.GameObjects.Text;
  private title!: Phaser.GameObjects.Text;
  private tagline!: Phaser.GameObjects.Text;
  private levelLabel!: Phaser.GameObjects.Text;
  private chapterText!: Phaser.GameObjects.Text;
  private bestText!: Phaser.GameObjects.Text;
  private credit!: Phaser.GameObjects.Text;
  private course!: Phaser.GameObjects.Text;
  private playButton!: Phaser.GameObjects.Container;
  private prevButton!: Phaser.GameObjects.Container;
  private nextButton!: Phaser.GameObjects.Container;
  private orb!: Phaser.GameObjects.Arc;
  private ring!: Phaser.GameObjects.Arc;
  private pulse!: Phaser.GameObjects.Arc;
  private reducedMotion = false;

  public constructor() {
    super('Title');
  }

  public create(): void {
    this.reducedMotion = Boolean(this.registry.get('reducedMotion'));
    const progress = loadProgress();
    this.highestUnlocked = progress.highestUnlocked;
    const resume = Number(this.registry.get('currentLevel')) || this.highestUnlocked;
    this.selectedLevel = Math.max(1, Math.min(this.highestUnlocked, resume));

    this.background = new BackgroundView(this);
    this.orb = this.add.circle(0, 0, 72, COLORS.deep, 1).setStrokeStyle(3, COLORS.mint, 0.55).setDepth(DEPTH.planet);
    this.ring = this.add.circle(0, 0, 108, COLORS.blue, 0).setStrokeStyle(2, COLORS.blue, 0.28).setDepth(DEPTH.orbit);
    this.pulse = this.add.circle(0, 0, 48, COLORS.mint, 0.08).setDepth(DEPTH.planet);

    this.brand = this.add.text(0, 0, 'BLOOMSHIFT', {
      fontFamily: FONTS.display, fontSize: '42px', fontStyle: 'bold', color: '#f5fbff', letterSpacing: 6,
    }).setOrigin(0.5).setDepth(DEPTH.hud);
    this.title = this.add.text(0, 0, '100 LEVELS OF TIMING', {
      fontFamily: FONTS.body, fontSize: '14px', fontStyle: 'bold', color: '#5affe0', letterSpacing: 3,
    }).setOrigin(0.5).setDepth(DEPTH.hud);
    this.tagline = this.add.text(0, 0, 'Dash through light. Dodge the thorns. Bloom the garden.', {
      fontFamily: FONTS.body, fontSize: '14px', color: '#a8c8d8', align: 'center',
    }).setOrigin(0.5).setDepth(DEPTH.hud);

    this.levelLabel = this.add.text(0, 0, '', {
      fontFamily: FONTS.display, fontSize: '28px', fontStyle: 'bold', color: '#ffd56a',
    }).setOrigin(0.5).setDepth(DEPTH.hud);
    this.chapterText = this.add.text(0, 0, '', {
      fontFamily: FONTS.body, fontSize: '13px', fontStyle: 'bold', color: '#c4b5fd', letterSpacing: 2,
    }).setOrigin(0.5).setDepth(DEPTH.hud);
    this.bestText = this.add.text(0, 0, '', {
      fontFamily: FONTS.mono, fontSize: '13px', color: '#a8c8d8',
    }).setOrigin(0.5).setDepth(DEPTH.hud);

    this.credit = this.add.text(0, 0, CREDITS.createdBy, {
      fontFamily: FONTS.body, fontSize: '15px', fontStyle: 'bold', color: '#f5fbff',
    }).setOrigin(0.5).setDepth(DEPTH.hud);
    this.course = this.add.text(0, 0, CREDITS.tagline, {
      fontFamily: FONTS.body, fontSize: '12px', color: '#5affe0', letterSpacing: 1,
    }).setOrigin(0.5).setDepth(DEPTH.hud);

    this.prevButton = this.makeChip('‹', () => {
      this.shiftLevel(-1);
    });
    this.nextButton = this.makeChip('›', () => {
      this.shiftLevel(1);
    });
    this.playButton = this.makePlayButton();

    this.refreshLevelCopy();
    this.handleResize(this.scale.gameSize);
    this.scale.on(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    this.input.keyboard?.on('keydown-SPACE', this.startSelected, this);
    this.input.keyboard?.on('keydown-ENTER', this.startSelected, this);
    this.input.keyboard?.on('keydown-LEFT', this.prevLevel, this);
    this.input.keyboard?.on('keydown-RIGHT', this.nextLevel, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);

    if (!this.reducedMotion) {
      this.tweens.add({ targets: this.ring, scale: { from: 0.92, to: 1.08 }, alpha: { from: 0.9, to: 0.35 }, duration: 2_200, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      this.tweens.add({ targets: this.pulse, scale: { from: 0.85, to: 1.25 }, alpha: { from: 0.2, to: 0.02 }, duration: 1_600, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      this.tweens.add({ targets: this.brand, y: '-=4', duration: 2_400, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }

    this.background.setEnergy(0.35, false);
    announce(`Bloomshift. ${CREDITS.createdBy}. Select a level and press Play.`);
  }

  public override update(time: number): void {
    this.orb.setScale(1 + Math.sin(time * 0.0016) * 0.03);
    this.background.setEnergy(0.28 + Math.sin(time * 0.001) * 0.08, false);
  }

  private readonly prevLevel = (): void => {
    this.shiftLevel(-1);
  };

  private readonly nextLevel = (): void => {
    this.shiftLevel(1);
  };

  private shiftLevel(delta: number): void {
    const next = Phaser.Math.Clamp(this.selectedLevel + delta, 1, this.highestUnlocked);
    if (next === this.selectedLevel) return;
    this.selectedLevel = next;
    this.refreshLevelCopy();
    audioService.unlock();
    audioService.play('dash');
  }

  private refreshLevelCopy(): void {
    this.levelLabel.setText(`LEVEL  ${this.selectedLevel}`);
    this.chapterText.setText(chapterLabel(this.selectedLevel));
    const best = bestForLevel(this.selectedLevel);
    this.bestText.setText(best > 0 ? `BEST  ${best.toString().padStart(4, '0')}` : `UNLOCKED  ${this.highestUnlocked} / ${GAME.totalLevels}`);
    this.prevButton.setAlpha(this.selectedLevel > 1 ? 1 : 0.35);
    this.nextButton.setAlpha(this.selectedLevel < this.highestUnlocked ? 1 : 0.35);
  }

  private startSelected(): void {
    audioService.unlock();
    this.registry.set('currentLevel', this.selectedLevel);
    this.scene.start('Game');
  }

  private makePlayButton(): Phaser.GameObjects.Container {
    const bg = this.add.rectangle(0, 0, 220, 58, COLORS.mint, 1).setRounded(18);
    const label = this.add.text(0, 0, 'PLAY', {
      fontFamily: FONTS.display, fontSize: '20px', fontStyle: 'bold', color: '#050e1c', letterSpacing: 3,
    }).setOrigin(0.5);
    const button = this.add.container(0, 0, [bg, label]).setSize(220, 58).setDepth(DEPTH.hud).setInteractive({ useHandCursor: true });
    this.wire(button, () => {
      this.startSelected();
    });
    return button;
  }

  private makeChip(label: string, onClick: () => void): Phaser.GameObjects.Container {
    const bg = this.add.circle(0, 0, 24, COLORS.white, 0.08).setStrokeStyle(1, COLORS.white, 0.28);
    const text = this.add.text(0, -1, label, {
      fontFamily: FONTS.display, fontSize: '28px', fontStyle: 'bold', color: '#f5fbff',
    }).setOrigin(0.5);
    const button = this.add.container(0, 0, [bg, text]).setSize(52, 52).setDepth(DEPTH.hud).setInteractive({ useHandCursor: true });
    this.wire(button, onClick);
    return button;
  }

  private wire(button: Phaser.GameObjects.Container, onActivate: () => void): void {
    button.on(Phaser.Input.Events.POINTER_OVER, () => button.setScale(1.06));
    button.on(Phaser.Input.Events.POINTER_OUT, () => button.setScale(1));
    button.on(Phaser.Input.Events.POINTER_DOWN, (_p: Phaser.Input.Pointer, _x: number, _y: number, event: Phaser.Types.Input.EventData) => {
      event.stopPropagation();
      button.setScale(0.92);
    });
    button.on(Phaser.Input.Events.POINTER_UP, (_p: Phaser.Input.Pointer, _x: number, _y: number, event: Phaser.Types.Input.EventData) => {
      event.stopPropagation();
      onActivate();
      this.tweens.add({ targets: button, scale: 1, duration: 140, ease: 'Back.Out' });
    });
  }

  private handleResize = (gameSize: Phaser.Structs.Size): void => {
    this.layoutState = calculateLayout(gameSize.width, gameSize.height);
    this.background.layout(this.layoutState);
    const { width, height, uiScale, safeMargin } = this.layoutState;
    const cx = width * 0.5;
    const cy = height * 0.42;
    this.orb.setPosition(cx, cy - 18 * uiScale).setRadius(58 * uiScale).setScale(1);
    this.ring.setPosition(cx, cy - 18 * uiScale).setRadius(96 * uiScale);
    this.pulse.setPosition(cx, cy - 18 * uiScale).setRadius(40 * uiScale);
    this.brand.setPosition(cx, height * 0.12).setScale(uiScale);
    this.title.setPosition(cx, height * 0.12 + 38 * uiScale).setScale(uiScale);
    this.tagline.setPosition(cx, height * 0.12 + 62 * uiScale).setScale(uiScale).setWordWrapWidth(width - safeMargin * 2);
    this.levelLabel.setPosition(cx, height * 0.62).setScale(uiScale);
    this.chapterText.setPosition(cx, height * 0.62 + 32 * uiScale).setScale(uiScale);
    this.bestText.setPosition(cx, height * 0.62 + 54 * uiScale).setScale(uiScale);
    this.prevButton.setPosition(cx - 118 * uiScale, height * 0.62 + 12 * uiScale).setScale(uiScale);
    this.nextButton.setPosition(cx + 118 * uiScale, height * 0.62 + 12 * uiScale).setScale(uiScale);
    this.playButton.setPosition(cx, height * 0.78).setScale(uiScale);
    this.credit.setPosition(cx, height - safeMargin - 36 * uiScale).setScale(uiScale);
    this.course.setPosition(cx, height - safeMargin - 16 * uiScale).setScale(uiScale);
  };

  private shutdown(): void {
    this.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    this.input.keyboard?.off('keydown-SPACE', this.startSelected, this);
    this.input.keyboard?.off('keydown-ENTER', this.startSelected, this);
    this.input.keyboard?.off('keydown-LEFT', this.prevLevel, this);
    this.input.keyboard?.off('keydown-RIGHT', this.nextLevel, this);
    this.background.destroy();
  }
}
