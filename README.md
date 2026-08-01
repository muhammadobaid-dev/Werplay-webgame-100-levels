# BloomShift

I built BloomShift as a polished one-touch arcade game with Phaser 3. I guide a small seed around a fading planet and tap at the right moment to dash through light. Across **100 levels**, I need to collect eight lights before time runs out while avoiding moving thorns.

The game is designed for short browser and playable-ad sessions, with a campaign that unlocks level by level. The first tap is safe and rewarding, but later stages ask for better timing.

## Gameplay

- I clear each level by collecting eight lights to restore the garden.
- There are 100 levels from Seedling through Eternal, with rising speed and more thorns.
- I lose when the timer reaches zero or all three lives are gone.
- A normal hit through a light keeps the run moving.
- A precise hit on the mint guide line earns a Perfect, extra score, and 1.2 seconds.
- Three Perfect hits in a row start Bloom Rush. Bloom Rush slows the thorns for a short time.
- Perfect hits during Bloom Rush earn double points and extend Rush by one second, up to a safe cap.
- A close pass outside a thorn earns a Graze, five points, and 0.5 seconds. A light collection or thorn hit cancels the Graze for that dash.
- Some lights begin drifting mid-level. Their cyan motion ring makes them easy to identify.
- The result screen shows my score, accuracy, Perfect hits, best chain, level best, and rank.
- Progress and best scores save locally so I can continue the campaign.

## Controls

| Action | Touch and mouse | Keyboard |
| --- | --- | --- |
| Dash | Tap or click the game | `Space` or `Enter` |
| Pause or resume | Select the pause button or tap the pause screen | `P` or `Escape` |
| Mute or unmute | Select the music button | Use the on-screen button |
| Play again / next level | Select the result buttons | `Space` or `Enter` replays |
| Main menu | Select the menu button or Main Menu | — |

Audio starts only after the first player action because browsers block sound before user input.

## Install and run locally

1. Install [Git](https://git-scm.com/downloads).
2. Install [Node.js](https://nodejs.org/) version 20.19 or newer.
3. Open PowerShell on Windows, or a terminal on macOS or Linux.
4. Clone the repository:

   ```bash
   git clone https://github.com/emdanish/werplay-technical-assessment.git
   ```

5. Move into the project folder:

   ```bash
   cd werplay-technical-assessment
   ```

6. Install the packages:

   ```bash
   npm install
   ```

7. Start the development server:

   ```bash
   npm run dev
   ```

8. Open the local address shown in the terminal. It is normally `http://localhost:5173/`.

## Build and validate

I use these commands during development:

```bash
npm run typecheck
npm run lint
npm test
npm run validate
npm run build
```

`npm run build` runs every quality check, creates one offline HTML file, checks the 5 MB limit, checks for outside resources, checks for MRAID support, and copies the final file to:

```text
submission/Bloomshift-AppLovin.html
```

## Test in AppLovin Playable Preview

1. Run `npm run build`.
2. Open [AppLovin Playable Preview](https://p.applov.in/playablePreview?create=1).
3. Select **Click here to upload**.
4. Choose `submission/Bloomshift-AppLovin.html`.
5. Tap the game and check the first collection and audio.
6. Use **Rotate** to check portrait and landscape layouts.
7. Check pause, game over, victory, and Play Again.

## Architecture

I keep rules separate from Phaser so important behavior is fast and easy to test.

```text
src/
  game/
    core/       Run rules, precision, rank, geometry, random values, layout
    objects/    Planet, seed, light, and thorn game objects
    scenes/     Boot and gameplay coordination
    systems/    Difficulty, background, guides, and pooled feedback
    ui/         HUD, tutorial, pause, and result screens
  platform/     Audio, accessibility, and MRAID support
tests/          Unit tests for rules, layout, geometry, difficulty, rank, and audio
scripts/        AppLovin build checks
```

`GameScene` coordinates the round. `RunState` owns the run rules. Small game objects own their visuals. Focused systems handle difficulty and reusable feedback. The scene removes outside listeners and pooled resources during shutdown, so replay does not leave old state behind.

## Technologies

- Phaser 3.90.0
- TypeScript with strict checks
- Vite and `vite-plugin-singlefile`
- Vitest
- ESLint
- Web Audio API
- MRAID 2.0
- GitHub Actions

## Optimization

- I use Canvas rendering because the game uses simple vector shapes.
- I generate every visual in code, so the game has no image downloads.
- I synthesize music and sound effects with Web Audio.
- I reuse 64 spark objects and eight feedback labels, including Rush and Graze effects.
- I use swept collision checks so fast dashes cannot pass through small targets.
- I cap large frame deltas so a hidden tab cannot skip the full run.
- I redraw the background only after resize or a meaningful energy change.
- I minify the build, remove comments and console calls, and inline all code.
- The build script fails if the final HTML reaches 5 MB or loads an outside resource.

## Accessibility

- Touch, mouse, and keyboard controls are supported.
- Supported mobile devices provide short vibration feedback for Perfect hits and thorn impacts while sound is enabled.
- Important game events are sent to an ARIA live region.
- The color palette uses clear reward, danger, and neutral colors.
- Reduced-motion settings remove camera flashes, shake, and large celebration motion.
- The game pauses when the browser hides it and waits for the player to resume.
- Music can be muted at any time.

## Assumptions and trade-offs

- I designed the run for a short assessment and playable-ad session, not endless progression.
- Bloom Rush is automatic because another button would make the mobile controls harder to learn.
- I chose custom Canvas shapes instead of imported art. This keeps the style consistent and the file small, but detailed hand-painted art could add more visual variety.
- I limited moving lights to a clear 25 percent chance after Awakening so they add mastery without changing the one-touch controls.
- I use one combined audio toggle to keep the HUD clear on small screens.
- I keep session best scores in memory instead of browser storage because playable containers may limit storage.

## Future improvements

With more time, I would add automated tests on older iOS and Android WebViews, optional vibration behind a setting, more hand-tuned thorn patterns, and playtest telemetry in a normal web build. I would keep the one-touch core unchanged.

## Credits and asset licenses

BloomShift was created by **Muhammad Obaid**, building on skills from the **CEGA Game Development Course**.

- Creator: Muhammad Obaid
- Course credit: CEGA (https://www.linkedin.com/company/cegaofficialpk/)
- Game visuals: Original procedural Phaser shapes. No outside art assets are included.
- Music and sound effects: Original procedural Web Audio synthesis. No outside audio files are included.
- Fonts: Browser system fonts only. No font files are included.
- Phaser: MIT License. See the [Phaser repository](https://github.com/phaserjs/phaser).
- Project source: MIT License. See [LICENSE](LICENSE).

I reviewed CC0 packs from Kenney, OpenGameArt, and itch.io during research, but I did not import them. This avoided a mixed art style and kept the final playable small.
