# Happy Naija

Landscape physics puzzle for Expo SDK 54 and React Native 0.81. The app uses Three.js on Expo GL, with Cannon-es fixed-step rigid bodies constrained to the aiming plane.

## Play

Drag left and down anywhere in the scene. Drag farther to increase power and steeper to add elevation. Release to launch. Move back to the start before releasing to cancel.
Tap AUTO to switch to HOLD for manual firing. Use the first −/+ pair for degrees and the second for power, then tap FIRE. The dots estimate free flight up to the first contact with a stationary target. Bounces and falling debris are not predicted.

Knock down the bottom supports to drop the objects above them. Steel takes a harder hit than wood. Clear all targets within the shot budget. Pinch to zoom and cycle camera views to reset zoom. LOW limits rendering to approximately 30 frames per second, MED adds detail, HIGH adds dynamic shadows and more fragments.

## Run and verify

Run npm ci, npm run typecheck and npm test. The simulation checks a miss, preview accuracy and a winning sequence for each of the ten levels. Run npx expo start with an SDK 54 compatible client, or run npx eas-cli build --profile preview --platform android for an installable internal build. Use npx expo export --platform all to check bundling.

The app version is 1.1.0. Build a matching native runtime before distributing updates. The existing main branch workflow publishes to the preview channel. Check GL support, app resume, pinch gestures, touch targets, frame times and heat on physical devices before release.

## Source

- src/game/physics.ts handles launch, collision response, damage and turn resolution.
- src/game/art.ts batches procedural street geometry, icons, targets and fragments.
- src/game/renderer.ts owns the camera, lighting, shadows and renderer lifecycle.
- src/game/GameScene.tsx connects touch, HUD, fixed-step simulation and Expo GL.
- src/data/levels.ts describes the ten challenges, with rows ordered from top to bottom.

The levels share a stylized street environment. The models are procedural. Progress, audio and rewards remain in App.tsx.
