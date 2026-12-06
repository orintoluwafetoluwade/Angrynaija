# Angry Naija 🇳🇬

An original offline-first 3D physics puzzle game for Android, built with Expo, React Native, Three.js and cannon-es.

## Game concept

Explore a cinematic side-view 3D scene with a Nigerian character and colourful physics-based structures representing everyday challenges. Tap a block to trigger a chain reaction: nearby blocks tip, collide, tumble and fall from the platform under real rigid-body physics. Each level has a different theme and a limited number of taps. Clear the structure to unlock the next challenge.

## Controls

- **Tap any visible block** to activate it and set off a nearby chain reaction.
- The camera smoothly zooms toward the selected area, then pulls back to the full side view.
- Blocks rotate, collide, topple and fall from a finite platform with gravity, friction and angular momentum.
- The character remains in the scene with a subtle idle animation; lighting, shadows, layered scenery and material depth keep the presentation dimensional.

## Ten levels

1. Our Streets — waste, damaged roads, flooding
2. Clean Communities — water, sanitation, transport
3. Education for All
4. Healthcare
5. Jobs & Opportunity
6. Power for Everyone
7. Cost of Living
8. Community Safety
9. Good Governance
10. The Big Challenge

## Stack

- Expo SDK 54 / React Native 0.81
- Three.js + expo-gl / expo-three for real-time 3D rendering
- cannon-es for rigid-body physics
- AsyncStorage for local progress and stars
- Expo Haptics for tactile feedback

No account, network service, database, or backend is required for gameplay.

## Run locally

```bash
npm install
npx expo start
```

**Note:** Because this uses native OpenGL modules (expo-gl), a development build or EAS build is required. Pure Expo Go may not support the full 3D stack after the native dependency was added. Run `eas build --profile preview --platform android` to produce a new APK, then subsequent JS changes can be delivered via the OTA workflow.

## Android build & OTA

The project includes EAS profiles and a GitHub Action (`.github/workflows/ota-update.yml`) that publishes OTA updates to the preview channel on every push to `main`.

## Notes

The game uses original level names, procedural 3D scenery, and its own visual identity. It is not affiliated with or a copy of any existing game franchise.
