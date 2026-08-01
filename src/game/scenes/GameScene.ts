import Phaser from 'phaser';
import { COLORS, CREDITS, GAME } from '../constants';
import { calculateLayout, type GameLayout } from '../core/ResponsiveLayout';
import { alignmentError, isPerfectAlignment } from '../core/Precision';
import { Random } from '../core/Random';
import { RunState, type PrecisionRating } from '../core/RunState';
import { distanceToSegmentSquared, polar, shortestAngleDelta, type Point } from '../core/geometry';
import { isGrazeDistance } from '../core/Graze';
import { LightTarget } from '../objects/LightTarget';
import { OrbitalSeed } from '../objects/OrbitalSeed';
import { Planet } from '../objects/Planet';
import { Thorn } from '../objects/Thorn';
import { announce } from '../../platform/AccessibleAnnouncer';
import { audioService } from '../../platform/AudioService';
import { haptics } from '../../platform/Haptics';
import { ArenaGuide } from '../systems/ArenaGuide';
import { BackgroundView } from '../systems/BackgroundView';
import { difficultyFor, durationForLevel } from '../systems/DifficultyDirector';
import { recordLevelScore, unlockNext } from '../systems/LevelProgress';
import { SparkPool } from '../systems/SparkPool';
import { MomentLabelPool } from '../systems/MomentLabelPool';
import { HudView } from '../ui/HudView';
import { ResultOverlay } from '../ui/ResultOverlay';
import { TutorialCue } from '../ui/TutorialCue';
import { PauseOverlay } from '../ui/PauseOverlay';

interface DashState {
  progress: number;
  readonly start: Point;
  readonly end: Point;
  previous: Point;
  collected: boolean;
  hit: boolean;
  readonly tutorial: boolean;
  readonly precision: PrecisionRating;
  readonly grazeCandidates: boolean[];
}

const HAZARD_LAYOUT = [
  { angle: 0.2, radius: 0.49, speed: 1 },
  { angle: 2.3, radius: 0.57, speed: -0.78 },
  { angle: 4.1, radius: 0.65, speed: 1.12 },
  { angle: 1.15, radius: 0.42, speed: -1.05 },
  { angle: 3.4, radius: 0.72, speed: 0.88 },
] as const;

export class GameScene extends Phaser.Scene {
  private layoutState!: GameLayout;
  private run = new RunState();
  private random = new Random();
  private background!: BackgroundView;
  private guide!: ArenaGuide;
  private planet!: Planet;
  private player!: OrbitalSeed;
  private target!: LightTarget;
  private hazards: Thorn[] = [];
  private sparks!: SparkPool;
  private moments!: MomentLabelPool;
  private hud!: HudView;
  private tutorial?: TutorialCue;
  private result?: ResultOverlay;
  private pauseOverlay?: PauseOverlay;
  private playerAngle = -Math.PI / 2;
  private targetAngle = Math.PI / 2;
  private targetRadiusFactor = 0.38;
  private targetAvailable = true;
  private dash?: DashState;
  private invulnerableUntil = 0;
  private trailAccumulator = 0;
  private rushSparkAccumulator = 0;
  private targetAngularVelocity = 0;
  private reducedMotion = false;
  private lastTier = -1;
  private currentLevel = 1;

  public constructor() {
    super('Game');
  }

  public create(): void {
    this.currentLevel = Math.max(1, Math.min(GAME.totalLevels, Number(this.registry.get('currentLevel')) || 1));
    this.registry.set('currentLevel', this.currentLevel);
    this.run = new RunState({
      level: this.currentLevel,
      durationMs: durationForLevel(this.currentLevel),
      lightsToWin: GAME.lightsToWin,
    });
    this.random = new Random(Date.now() ^ (this.currentLevel * 9973));
    this.playerAngle = -Math.PI / 2;
    this.targetAngle = Math.PI / 2;
    this.targetRadiusFactor = 0.38;
    this.targetAvailable = true;
    this.dash = undefined;
    this.result = undefined;
    this.pauseOverlay = undefined;
    this.invulnerableUntil = 0;
    this.lastTier = -1;
    this.targetAngularVelocity = 0;
    this.rushSparkAccumulator = 0;
    this.reducedMotion = Boolean(this.registry.get('reducedMotion'));

    this.background = new BackgroundView(this);
    this.guide = new ArenaGuide(this);
    this.planet = new Planet(this, GAME.lightsToWin);
    this.target = new LightTarget(this);
    this.player = new OrbitalSeed(this);
    this.sparks = new SparkPool(this);
    this.moments = new MomentLabelPool(this);
    this.hud = new HudView(
      this,
      this.currentLevel,
      () => audioService.toggleMuted(),
      () => this.togglePause(),
      () => {
        this.goToMenu();
      },
    );
    this.tutorial = new TutorialCue(this);
    this.hazards = HAZARD_LAYOUT.map((layout) => {
      const thorn = new Thorn(this);
      thorn.configure(layout.angle, layout.radius, layout.speed);
      return thorn;
    });

    this.handleResize(this.scale.gameSize);
    this.input.on(Phaser.Input.Events.POINTER_DOWN, this.handleAction, this);
    this.input.keyboard?.on('keydown-SPACE', this.handleAction, this);
    this.input.keyboard?.on('keydown-ENTER', this.handleAction, this);
    this.input.keyboard?.on('keydown-P', this.togglePause, this);
    this.input.keyboard?.on('keydown-ESC', this.togglePause, this);
    this.scale.on(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    document.addEventListener('visibilitychange', this.handleVisibility);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);

    const stage = difficultyFor(this.currentLevel).stageName;
    this.moments.show(this.layoutState.centerX, this.layoutState.centerY - this.layoutState.arenaRadius * 0.72, `LEVEL ${this.currentLevel}`, '#ffd56a', 1.2);
    this.time.delayedCall(500, () => {
      this.moments.show(this.layoutState.centerX, this.layoutState.centerY - this.layoutState.arenaRadius * 0.58, stage, '#c4b5fd', 1.05);
    });
    announce(`Bloomshift level ${this.currentLevel}. ${CREDITS.createdBy}. Tap to dash through the glowing light.`);
  }

  public override update(time: number, rawDelta: number): void {
    const delta = Math.min(rawDelta, GAME.maxDeltaMs);
    const snapshotBefore = this.run.snapshot();
    if (snapshotBefore.phase === 'playing') this.run.tick(delta);
    const snapshot = this.run.snapshot();
    if (snapshotBefore.phase === 'playing' && snapshot.phase === 'lost') this.finishRun();

    const difficulty = difficultyFor(snapshot.level, snapshot.lights);
    const center = this.center();
    const deltaSeconds = delta / 1_000;
    for (let index = 0; index < this.hazards.length; index += 1) {
      const thorn = this.hazards[index];
      if (!thorn) continue;
      const enabled = index < difficulty.hazardCount;
      thorn.setActive(enabled).setVisible(enabled);
      thorn.setRushActive(snapshot.rushRemainingMs > 0);
      if (enabled && (snapshot.phase === 'ready' || snapshot.phase === 'playing')) {
        const rushScale = snapshot.rushRemainingMs > 0 ? 0.52 : 1;
        thorn.step(center, this.layoutState.arenaRadius, difficulty.hazardAngularSpeed * rushScale, deltaSeconds);
      }
    }

    if (snapshot.phase === 'ready' || snapshot.phase === 'playing') {
      if (snapshot.phase === 'playing' && this.targetAvailable && this.targetAngularVelocity !== 0) {
        this.targetAngle += this.targetAngularVelocity * deltaSeconds;
        this.positionTarget();
      }
      if (this.dash) this.updateDash(time, delta);
      else {
        if (snapshot.phase === 'playing') this.playerAngle += difficulty.playerAngularSpeed * deltaSeconds;
        const position = polar(center, this.playerAngle, this.layoutState.arenaRadius * 0.78);
        this.player.setPosition(position.x, position.y).setRotation(this.playerAngle + Math.PI / 2);
      }
      this.checkInvulnerability(time);
    }

    this.target.update(time);
    this.player.update(time);
    this.planet.update(time);
    this.sparks.update(delta);
    this.hud.update(snapshot);
    const rushActive = snapshot.rushRemainingMs > 0;
    if (rushActive && !this.reducedMotion) {
      this.rushSparkAccumulator += delta;
      if (this.rushSparkAccumulator >= 120) {
        this.rushSparkAccumulator = 0;
        const angle = this.random.between(-Math.PI, Math.PI);
        const point = polar(center, angle, this.layoutState.arenaRadius * this.random.between(0.2, 0.35));
        this.sparks.trail(point.x, point.y, COLORS.gold);
      }
    } else {
      this.rushSparkAccumulator = 0;
    }
    this.background.setEnergy(snapshot.lights / snapshot.lightsToWin, rushActive);
    this.planet.setRushActive(rushActive);
    this.target.setFocus(isPerfectAlignment(this.playerAngle, this.targetAngle), rushActive);
    audioService.setMusicIntensity(rushActive ? 3 : Math.min(3, Math.floor(difficulty.tier / 3)));
    this.drawGuide();
  }

  private handleAction(input?: Phaser.Input.Pointer | KeyboardEvent): void {
    const phase = this.run.snapshot().phase;
    if ((phase === 'won' || phase === 'lost') && this.result) {
      if (input instanceof KeyboardEvent) this.replayLevel();
      return;
    }
    if (phase === 'paused') {
      this.togglePause();
      return;
    }
    if ((phase !== 'ready' && phase !== 'playing') || this.dash) return;
    audioService.unlock();
    const isTutorialDash = phase === 'ready';
    if (isTutorialDash) {
      this.run.start();
      this.tutorial?.dismiss(this.reducedMotion);
      this.tutorial = undefined;
      announce(`Timer started. Collect ${GAME.lightsToWin} lights to clear level ${this.currentLevel}.`);
    }
    this.startDash(isTutorialDash);
  }

  private startDash(tutorial: boolean): void {
    const center = this.center();
    const start = polar(center, this.playerAngle, this.layoutState.arenaRadius * 0.78);
    const end = polar(center, this.playerAngle + Math.PI, this.layoutState.arenaRadius * 0.78);
    const precision: PrecisionRating = isPerfectAlignment(this.playerAngle, this.targetAngle) ? 'perfect' : 'good';
    this.dash = {
      progress: 0, start, end, previous: start, collected: false, hit: false, tutorial, precision,
      grazeCandidates: Array.from({ length: GAME.maxHazards }, () => false),
    };
    this.run.recordDash();
    this.trailAccumulator = 0;
    this.player.pulse(this.reducedMotion);
    audioService.play('dash');
  }

  private updateDash(time: number, delta: number): void {
    const dash = this.dash;
    if (!dash) return;
    dash.progress = Math.min(1, dash.progress + delta / GAME.dashDurationMs);
    const t = Phaser.Math.Easing.Cubic.InOut(dash.progress);
    const current = {
      x: Phaser.Math.Linear(dash.start.x, dash.end.x, t),
      y: Phaser.Math.Linear(dash.start.y, dash.end.y, t),
    };
    this.player.setPosition(current.x, current.y).setRotation(this.playerAngle + Math.PI / 2 + Math.sin(t * Math.PI) * 0.45);
    this.testDashCollisions(time, dash.previous, current, dash);
    dash.previous = current;
    this.trailAccumulator += delta;
    if (!this.reducedMotion && this.trailAccumulator >= 34) {
      this.trailAccumulator = 0;
      this.sparks.trail(current.x, current.y);
    }

    if (dash.progress >= 1) {
      this.playerAngle = Phaser.Math.Angle.Normalize(this.playerAngle + Math.PI);
      const grazes = !dash.collected && !dash.hit ? this.awardGrazes(dash) : 0;
      if (!dash.collected && grazes === 0) this.run.miss();
      this.dash = undefined;
    }
  }

  private testDashCollisions(time: number, previous: Point, current: Point, dash: DashState): void {
    if (this.targetAvailable && distanceToSegmentSquared({ x: this.target.x, y: this.target.y }, previous, current) <= 26 * 26) {
      dash.collected = true;
      this.collectTarget(dash.precision);
    }

    if (dash.tutorial) return;
    if (time < this.invulnerableUntil || dash.hit) return;
    for (let index = 0; index < this.hazards.length; index += 1) {
      const thorn = this.hazards[index];
      if (!thorn) continue;
      if (!thorn.active) continue;
      const radius = thorn.collisionRadius + 10;
      const distanceSquared = distanceToSegmentSquared({ x: thorn.x, y: thorn.y }, previous, current);
      if (distanceSquared <= radius * radius) {
        dash.hit = true;
        this.takeHit(time, thorn);
        break;
      }
      if (isGrazeDistance(distanceSquared, radius, GAME.grazeRadiusMultiplier)) dash.grazeCandidates[index] = true;
    }
  }

  private awardGrazes(dash: DashState): number {
    for (let index = 0; index < dash.grazeCandidates.length; index += 1) {
      if (!dash.grazeCandidates[index]) continue;
      const thorn = this.hazards[index];
      if (!thorn) continue;
      this.run.graze();
      this.sparks.burst(thorn.x, thorn.y, COLORS.gold, this.reducedMotion ? 3 : 7, 105);
      this.moments.show(thorn.x, thorn.y, `GRAZE  +${(GAME.grazeTimeBonusMs / 1_000).toFixed(1)}s`, '#ffd56a', 0.82);
      audioService.play('graze');
    }
    const grazes = dash.grazeCandidates.filter(Boolean).length;
    if (grazes > 0) announce(`${grazes === 1 ? 'Graze' : `${grazes} grazes`}. Bonus time awarded.`);
    return grazes;
  }

  private collectTarget(rating: PrecisionRating): void {
    this.targetAvailable = false;
    this.target.setActive(false).setVisible(false);
    const before = this.run.snapshot();
    this.run.collect(rating);
    const snapshot = this.run.snapshot();
    this.sparks.burst(this.target.x, this.target.y, COLORS.gold, this.reducedMotion ? 6 : 18, 190);
    const perfect = rating === 'perfect';
    this.cameras.main.flash(this.reducedMotion ? 0 : perfect ? 120 : 75, perfect ? 90 : 255, 255, perfect ? 224 : 108, false, undefined, this);
    audioService.play(perfect ? 'perfect' : 'collect', snapshot.combo);
    if (perfect && !audioService.isMuted()) haptics.perfect();
    this.planet.setProgress(snapshot.lights, this.reducedMotion);
    const scoreGain = snapshot.score - before.score;
    const rushPerfect = perfect && before.rushRemainingMs > 0;
    this.moments.show(this.target.x, this.target.y, perfect ? `PERFECT${rushPerfect ? '  2X' : ''}  +${(GAME.perfectTimeBonusMs / 1_000).toFixed(1)}s` : `LIGHT  +${scoreGain}`, perfect ? '#5affe0' : '#ffd56a', perfect ? 1.08 : 0.94);
    if (before.rushRemainingMs === 0 && snapshot.rushRemainingMs > 0) {
      this.moments.show(this.layoutState.centerX, this.layoutState.centerY - this.layoutState.arenaRadius * 0.56, 'BLOOM RUSH', '#ffd56a', 1.35);
      audioService.play('rush');
      announce('Bloom Rush activated. Thorns are slowed for four seconds.');
    } else if (rushPerfect) {
      announce(`Perfect light. Double points and Bloom Rush extended. Chain ${snapshot.precisionChain}.`);
    } else {
      announce(`${perfect ? 'Perfect light' : 'Light'} collected. ${snapshot.lights} of ${snapshot.lightsToWin}. Combo ${snapshot.combo}.`);
    }
    const nextTier = difficultyFor(snapshot.level, snapshot.lights).tier;
    if (nextTier > this.lastTier) {
      this.lastTier = nextTier;
      const stage = difficultyFor(snapshot.level, snapshot.lights).stageName;
      this.time.delayedCall(180, () => {
        this.moments.show(this.layoutState.centerX, this.layoutState.centerY - this.layoutState.arenaRadius * 0.7, stage, '#c4b5fd', 1.1);
      });
    }
    if (snapshot.phase === 'won') {
      this.planet.showOutcome(true, this.reducedMotion);
      this.finishRun();
    } else {
      this.planet.showOutcome(false, this.reducedMotion);
      this.time.delayedCall(220, () => {
        this.spawnTarget();
      });
    }
  }

  private takeHit(time: number, thorn: Thorn): void {
    this.invulnerableUntil = time + GAME.hitInvulnerabilityMs;
    this.player.setInvulnerable(true);
    this.run.hit();
    this.sparks.burst(this.player.x, this.player.y, COLORS.coral, this.reducedMotion ? 5 : 14, 160);
    this.cameras.main.shake(this.reducedMotion ? 0 : 150, 0.006);
    audioService.play('hit');
    if (!audioService.isMuted()) haptics.hit();
    const snapshot = this.run.snapshot();
    announce(snapshot.lives > 0 ? `Thorn hit. ${snapshot.lives} lives remain.` : 'No lives remain.');
    thorn.orbitAngle += 0.65;
    if (snapshot.phase === 'lost') this.finishRun();
  }

  private checkInvulnerability(time: number): void {
    if (this.invulnerableUntil > 0 && time >= this.invulnerableUntil) {
      this.invulnerableUntil = 0;
      this.player.setInvulnerable(false);
    }
  }

  private spawnTarget(): void {
    if (this.run.snapshot().phase !== 'playing') return;
    let candidate = this.random.between(-Math.PI, Math.PI);
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const tooClose = this.hazards.some((thorn) => thorn.active && Math.abs(shortestAngleDelta(thorn.orbitAngle, candidate)) < 0.34);
      if (!tooClose) break;
      candidate = this.random.between(-Math.PI, Math.PI);
    }
    this.targetAngle = candidate;
    this.targetRadiusFactor = this.random.between(0.3, 0.43);
    const lights = this.run.snapshot().lights;
    const moving = lights >= GAME.movingTargetsFromLights && this.random.next() < GAME.movingTargetChance + Math.min(0.2, this.currentLevel / 500);
    this.targetAngularVelocity = moving ? difficultyFor(this.currentLevel, lights).playerAngularSpeed * GAME.movingTargetSpeedFactor * this.random.sign() : 0;
    this.target.setMoving(moving);
    this.targetAvailable = true;
    this.positionTarget();
    this.target.setScale(0.2);
    this.tweens.add({ targets: this.target, scale: Math.max(0.8, this.layoutState.arenaRadius / 260), duration: this.reducedMotion ? 0 : 250, ease: 'Back.Out' });
  }

  private finishRun(): void {
    if (this.result) return;
    const snapshot = this.run.snapshot();
    this.targetAvailable = false;
    this.target.setVisible(false);
    if (snapshot.phase === 'won') {
      unlockNext(snapshot.level);
      audioService.play('win');
      this.sparks.burst(this.layoutState.centerX, this.layoutState.centerY, COLORS.mint, this.reducedMotion ? 12 : 48, 260);
      this.cameras.main.flash(this.reducedMotion ? 0 : 260, 90, 255, 224, false, undefined, this);
      announce(`Level ${snapshot.level} cleared with ${snapshot.score} points. ${CREDITS.createdBy}.`);
    } else {
      audioService.play('lose');
      announce(`Game over on level ${snapshot.level}. Score ${snapshot.score}.`);
    }
    this.time.delayedCall(this.reducedMotion ? 0 : 380, () => {
      const { progress, newBest } = recordLevelScore(snapshot.level, snapshot.score);
      const levelBest = progress.bestScores[String(snapshot.level)] ?? snapshot.score;
      this.result = new ResultOverlay(this, snapshot, levelBest, newBest, {
        onReplay: () => {
          this.replayLevel();
        },
        onNext: snapshot.phase === 'won' && snapshot.level < GAME.totalLevels
          ? () => {
              this.goToLevel(snapshot.level + 1);
            }
          : undefined,
        onMenu: () => {
          this.goToMenu();
        },
      });
      this.result.layout(this.layoutState);
    });
  }

  private replayLevel(): void {
    this.registry.set('currentLevel', this.currentLevel);
    this.scene.restart();
  }

  private goToLevel(level: number): void {
    this.registry.set('currentLevel', level);
    this.scene.restart();
  }

  private goToMenu(): void {
    this.registry.set('currentLevel', this.currentLevel);
    this.scene.start('Title');
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layoutState = calculateLayout(gameSize.width, gameSize.height);
    this.cameras.main.setViewport(0, 0, gameSize.width, gameSize.height);
    this.background.layout(this.layoutState);
    this.planet.layout(this.layoutState.centerX, this.layoutState.centerY, this.layoutState.arenaRadius);
    this.player.setRadiusScale(this.layoutState.arenaRadius);
    if (!this.dash) {
      const playerPosition = polar(this.center(), this.playerAngle, this.layoutState.arenaRadius * 0.78);
      this.player.setPosition(playerPosition.x, playerPosition.y);
    }
    this.positionTarget();
    this.hud.layout(this.layoutState);
    this.tutorial?.layout(this.layoutState);
    this.result?.layout(this.layoutState);
    this.pauseOverlay?.layout(this.layoutState);
    this.drawGuide();
  }

  private positionTarget(): void {
    if (!this.targetAvailable) return;
    this.target.placeAt(polar(this.center(), this.targetAngle, this.layoutState.arenaRadius * this.targetRadiusFactor), this.layoutState.arenaRadius);
  }

  private drawGuide(): void {
    const error = alignmentError(this.playerAngle, this.targetAngle);
    const aligned = error <= GAME.alignmentToleranceRadians;
    const perfect = error <= GAME.perfectToleranceRadians;
    const rushActive = this.run.snapshot().rushRemainingMs > 0;
    this.guide.draw(this.layoutState, this.targetAngle, aligned && this.targetAvailable, perfect && this.targetAvailable, Boolean(this.tutorial), rushActive);
  }

  private center(): Point {
    return { x: this.layoutState.centerX, y: this.layoutState.centerY };
  }

  private readonly handleVisibility = (): void => {
    if (document.hidden && this.run.snapshot().phase === 'playing') this.pauseRun();
  };

  private togglePause(): boolean {
    const phase = this.run.snapshot().phase;
    if (phase === 'playing') {
      this.pauseRun();
      return true;
    }
    if (phase === 'paused') {
      this.run.resume();
      this.pauseOverlay?.destroy();
      this.pauseOverlay = undefined;
      this.hud.setPaused(false);
      audioService.unlock();
      announce('Game resumed.');
      return false;
    }
    return false;
  }

  private pauseRun(): void {
    this.run.pause();
    audioService.suspend();
    if (!this.pauseOverlay) {
      this.pauseOverlay = new PauseOverlay(this);
      this.pauseOverlay.layout(this.layoutState);
    }
    this.hud.setPaused(true);
    announce('Game paused. Tap or press P to continue.');
  }

  private shutdown(): void {
    this.input.off(Phaser.Input.Events.POINTER_DOWN, this.handleAction, this);
    this.input.keyboard?.off('keydown-SPACE', this.handleAction, this);
    this.input.keyboard?.off('keydown-ENTER', this.handleAction, this);
    this.input.keyboard?.off('keydown-P', this.togglePause, this);
    this.input.keyboard?.off('keydown-ESC', this.togglePause, this);
    this.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    document.removeEventListener('visibilitychange', this.handleVisibility);
    this.background.destroy();
    this.guide.destroy();
    this.sparks.destroy();
    this.moments.destroy();
    this.hud.destroy();
  }
}
