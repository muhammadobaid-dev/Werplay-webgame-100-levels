# Research and enhancement choices

I audited the working game before changing it. I reviewed its one-touch loop, state rules, collision math, responsive layout, object ownership, pooling, audio, MRAID support, tests, and build checks.

## Playable design

I used the [AppLovin creative rules](https://support.applovin.com/en/growth/promoting-your-apps/welcome-to-applovin/creative-specs-and-guidelines) as the hard delivery boundary. The final game remains one HTML file, under 5 MB, offline, responsive in both directions, MRAID-aware, silent before input, and free from first-tap redirects.

I reviewed the [Playables42 portfolio](https://playables42.com/creative-closet), [Google playable guidance](https://blog.google/products-and-platforms/products/ads/win-over-more-users-with-new-playable/), and [TikTok playable guidance](https://ads.tiktok.com/help/article/playable-ads?lang=en). These sources support a short session, an obvious first action, immediate feedback, large touch areas, and a clear result.

## Phaser and browser games

I reviewed the official Phaser guides for [scenes](https://docs.phaser.io/phaser/concepts/scenes), [scale](https://docs.phaser.io/phaser/concepts/scale-manager), [tweens](https://docs.phaser.io/phaser/concepts/tweens), [cameras](https://docs.phaser.io/phaser/concepts/cameras), and [particles](https://docs.phaser.io/phaser/concepts/gameobjects/particles). I also studied the official [Vite TypeScript template](https://github.com/phaserjs/template-vite-ts), Phaser forum discussions about responsive layouts and safe scene restarts, and popular Phaser browser games on [itch.io](https://itch.io/games/top-rated/html5/made-with-phaser).

I kept the existing scene ownership, strict TypeScript, `RESIZE` layout, pooled effects, and controlled camera feedback because they already matched professional Phaser patterns.

## Game feel and replay value

The paper [Designing Game Feel: A Survey](https://arxiv.org/abs/2011.09201) describes tuning, amplification, and support as separate polish goals. I applied all three:

- Tuning: I added a narrow and predictable Perfect timing window.
- Amplification: I added time rewards, pooled labels, stage feedback, color changes, richer audio, and Bloom Rush.
- Support: I made the timing guide change color and added clear run statistics.

Developer discussions about game juice repeatedly warn against heavy screen shake. I kept shake short, used it only for damage, and disabled it when reduced motion is preferred. Most positive events use several small signals instead of one large effect.

## Asset research

I reviewed CC0 space packs from [Kenney](https://kenney.nl/assets/space-kit), [OpenGameArt](https://opengameart.org/content/space-backgrounds-planets), and [itch.io](https://itch.io/game-assets/assets-cc0/tag-space).

I chose not to import an outside asset. The existing procedural garden already had a clear visual identity, and the available packs would mix pixel, painted, or 3D styles with the clean vector shapes. Keeping the visuals and audio procedural also avoids license uncertainty and protects the small bundle size.

## Final enhancement scope

I kept one input and one objective. I added precision mastery, automatic Bloom Rush, named progression stages, more readable feedback, dynamic music, pause support, session records, ranks, and a richer replay screen. I did not add currencies, menus, multiple control modes, or unrelated collectibles because they would slow down the first ten seconds.
