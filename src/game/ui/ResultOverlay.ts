import Phaser from 'phaser';
import { COLORS, CREDITS, DEPTH, FONTS, GAME } from '../constants';
import type { GameLayout } from '../core/ResponsiveLayout';
import { rankFor } from '../core/RunRank';
import type { RunSnapshot } from '../core/RunState';

export interface ResultActions {
  readonly onReplay: () => void;
  readonly onNext?: () => void;
  readonly onMenu: () => void;
}

export class ResultOverlay extends Phaser.GameObjects.Container {
  private readonly shade: Phaser.GameObjects.Rectangle;
  private readonly panel: Phaser.GameObjects.Rectangle;
  private readonly eyebrow: Phaser.GameObjects.Text;
  private readonly heading: Phaser.GameObjects.Text;
  private readonly rank: Phaser.GameObjects.Text;
  private readonly summary: Phaser.GameObjects.Text;
  private readonly best: Phaser.GameObjects.Text;
  private readonly credit: Phaser.GameObjects.Text;
  private readonly primaryBg: Phaser.GameObjects.Rectangle;
  private readonly primaryText: Phaser.GameObjects.Text;
  private readonly secondaryBg: Phaser.GameObjects.Rectangle;
  private readonly secondaryText: Phaser.GameObjects.Text;
  private readonly menuBg: Phaser.GameObjects.Rectangle;
  private readonly menuText: Phaser.GameObjects.Text;
  private actionTaken = false;
  private readonly hasNext: boolean;

  public constructor(
    scene: Phaser.Scene,
    snapshot: RunSnapshot,
    sessionBest: number,
    newBest: boolean,
    actions: ResultActions,
  ) {
    super(scene, 0, 0);
    const won = snapshot.phase === 'won';
    const rank = rankFor(snapshot);
    const accuracy = snapshot.dashes === 0 ? 0 : Math.round((snapshot.lights / snapshot.dashes) * 100);
    this.hasNext = Boolean(won && actions.onNext && snapshot.level < GAME.totalLevels);

    this.shade = scene.add.rectangle(0, 0, 10, 10, COLORS.shadow, 0.8).setOrigin(0);
    this.panel = scene.add.rectangle(0, 0, 420, 430, COLORS.deep, 0.98).setRounded(30).setStrokeStyle(2, won ? COLORS.mint : COLORS.coral, 0.7);
    this.eyebrow = scene.add.text(0, -168, won ? `LEVEL ${snapshot.level} CLEARED` : 'THE LIGHT FADED', {
      fontFamily: FONTS.body, fontSize: '13px', fontStyle: 'bold', color: won ? '#5affe0' : '#ff9bb0', letterSpacing: 2,
    }).setOrigin(0.5);
    this.heading = scene.add.text(0, -128, won ? (snapshot.level >= GAME.totalLevels ? 'ETERNAL BLOOM!' : 'FULL BLOOM!') : `${snapshot.lights}/${snapshot.lightsToWin} LIGHTS`, {
      fontFamily: FONTS.display, fontSize: '28px', fontStyle: 'bold', color: '#f5fbff', align: 'center',
    }).setOrigin(0.5);
    this.rank = scene.add.text(0, -68, rank, {
      fontFamily: FONTS.display, fontSize: '52px', fontStyle: 'bold', color: rank === 'S' ? '#ffd56a' : '#5affe0',
      stroke: '#050e1c', strokeThickness: 6,
    }).setOrigin(0.5);
    this.summary = scene.add.text(0, 12, `SCORE  ${snapshot.score.toString().padStart(4, '0')}   ·   ACC  ${accuracy}%\nPERFECT  ${snapshot.perfects}   ·   GRAZE  ${snapshot.grazes}   ·   CHAIN  x${snapshot.bestPrecisionChain}`, {
      fontFamily: FONTS.body, fontSize: '14px', color: '#a8c8d8', align: 'center', lineSpacing: 10,
    }).setOrigin(0.5);
    this.best = scene.add.text(0, 68, newBest ? `NEW BEST  ${sessionBest}` : `LEVEL BEST  ${sessionBest}`, {
      fontFamily: FONTS.body, fontSize: '13px', fontStyle: 'bold', color: newBest ? '#ffd56a' : '#5affe0', letterSpacing: 1,
    }).setOrigin(0.5);
    this.credit = scene.add.text(0, 96, CREDITS.footer, {
      fontFamily: FONTS.body, fontSize: '11px', color: '#7a97a8',
    }).setOrigin(0.5);

    const primaryLabel = this.hasNext ? 'NEXT LEVEL' : won ? 'PLAY AGAIN' : 'TRY AGAIN';
    this.primaryBg = scene.add.rectangle(0, 148, 240, 54, won ? COLORS.mint : COLORS.blue, 1).setRounded(16);
    this.primaryText = scene.add.text(0, 148, primaryLabel, {
      fontFamily: FONTS.display, fontSize: '17px', fontStyle: 'bold', color: '#050e1c', letterSpacing: 1.5,
    }).setOrigin(0.5);
    this.wireButton(this.primaryBg, () => {
      if (this.hasNext && actions.onNext) actions.onNext();
      else actions.onReplay();
    });

    this.secondaryBg = scene.add.rectangle(0, 210, 240, 44, COLORS.white, 0.08).setRounded(14).setStrokeStyle(1, COLORS.cyan, 0.35);
    this.secondaryText = scene.add.text(0, 210, this.hasNext ? 'REPLAY LEVEL' : ' ', {
      fontFamily: FONTS.body, fontSize: '14px', fontStyle: 'bold', color: '#f5fbff', letterSpacing: 1,
    }).setOrigin(0.5);
    if (this.hasNext) this.wireButton(this.secondaryBg, actions.onReplay);
    else {
      this.secondaryBg.setVisible(false);
      this.secondaryText.setVisible(false);
    }

    this.menuBg = scene.add.rectangle(0, this.hasNext ? 262 : 210, 240, 40, COLORS.white, 0.04).setRounded(12);
    this.menuText = scene.add.text(0, this.hasNext ? 262 : 210, 'MAIN MENU', {
      fontFamily: FONTS.body, fontSize: '13px', fontStyle: 'bold', color: '#a8c8d8', letterSpacing: 1,
    }).setOrigin(0.5);
    this.wireButton(this.menuBg, actions.onMenu);

    this.add([
      this.shade, this.panel, this.eyebrow, this.heading, this.rank, this.summary, this.best, this.credit,
      this.primaryBg, this.primaryText, this.secondaryBg, this.secondaryText, this.menuBg, this.menuText,
    ]);
    this.setDepth(DEPTH.overlay).setAlpha(0);
    scene.add.existing(this);
    scene.tweens.add({ targets: this, alpha: 1, duration: 280, ease: 'Quad.Out' });
    scene.tweens.add({ targets: this.panel, scale: { from: 0.84, to: 1 }, duration: 440, ease: 'Back.Out' });
  }

  public layout(layout: GameLayout): void {
    this.setPosition(layout.width * 0.5, layout.height * 0.5);
    this.shade.setPosition(-layout.width * 0.5, -layout.height * 0.5).setSize(layout.width, layout.height);
    const widthScale = (layout.width - layout.safeMargin * 2) / 440;
    const heightScale = (layout.height - layout.safeMargin * 2) / 460;
    const scale = Math.min(1.05, Math.max(0.68, widthScale), Math.max(0.68, heightScale));
    this.panel.setSize(Math.min(420, (layout.width - layout.safeMargin * 2) / scale), this.hasNext ? 450 : 400);
    for (const object of [
      this.panel, this.eyebrow, this.heading, this.rank, this.summary, this.best, this.credit,
      this.primaryBg, this.primaryText, this.secondaryBg, this.secondaryText, this.menuBg, this.menuText,
    ]) object.setScale(scale);
  }

  private wireButton(target: Phaser.GameObjects.Rectangle, onActivate: () => void): void {
    target.setInteractive({ useHandCursor: true });
    target.on(Phaser.Input.Events.POINTER_OVER, () => target.setScale(1.04));
    target.on(Phaser.Input.Events.POINTER_OUT, () => target.setScale(1));
    target.on(Phaser.Input.Events.POINTER_DOWN, (_p: Phaser.Input.Pointer, _x: number, _y: number, event: Phaser.Types.Input.EventData) => {
      event.stopPropagation();
      target.setScale(0.94);
    });
    target.on(Phaser.Input.Events.POINTER_UP, (_p: Phaser.Input.Pointer, _x: number, _y: number, event: Phaser.Types.Input.EventData) => {
      event.stopPropagation();
      if (this.actionTaken) return;
      this.actionTaken = true;
      onActivate();
    });
  }
}
