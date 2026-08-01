# Architecture

I kept BloomShift as one small Phaser application with clear boundaries. I added the enhancement systems without replacing the original structure.

## Runtime flow

1. `main.ts` waits for MRAID readiness.
2. `BootScene` reads the reduced-motion preference.
3. `GameScene` creates one round and connects input, layout, rules, objects, audio, and UI.
4. `RunState` moves through ready, playing, paused, won, and lost phases. It owns scoring, precision chains, capped Rush extensions, Graze rewards, time, and lives.
5. A scene restart creates a clean round while the Phaser registry keeps the session best score.

## Core rules

I keep `RunState`, precision and Graze math, run ranks, geometry, random values, and responsive layout free from Phaser. This lets me test the important rules without rendering a canvas.

Every dash records one attempt. A collected light can be good or perfect. Three Perfect results in a row start Bloom Rush. Pause freezes both the run timer and Bloom Rush timer.

## Phaser objects and systems

- `OrbitalSeed`, `Planet`, `LightTarget`, and `Thorn` own their shapes and local animation.
- `DifficultyDirector` returns stage names, speeds, and hazard counts.
- `ArenaGuide` draws the orbit, safe guide, Perfect guide, and Bloom Rush ring.
- `SparkPool` reuses 64 spark objects.
- `MomentLabelPool` reuses eight text objects for score and stage feedback.
- `BackgroundView` redraws only after a resize or energy-state change.
- `HudView`, `TutorialCue`, `PauseOverlay`, and `ResultOverlay` own screen-level UI.

## Collision

A dash crosses the arena in 310 milliseconds. I test the full movement segment against each circle instead of checking only the current position. This prevents tunneling when a frame takes longer than expected.

## Responsive layout

`calculateLayout()` returns all important positions and sizes from the real canvas dimensions. Portrait and landscape use different composition rules. The arena stays circular and the UI stays inside safe margins.

## Lifecycle

I register browser, scale, pointer, and keyboard listeners during scene creation. I remove them during the Phaser shutdown event. I also destroy the objects owned by wrapper systems. This keeps Play Again safe across repeated scene restarts.

When the page becomes hidden during play, I pause the run and suspend audio. The player resumes with a new input after returning.

## Build safety

The production build contains exactly one `index.html`. The verification script rejects builds at or above 5 MB, outside resources, extra output files, or missing MRAID code. It then copies the checked file to the submission folder.
