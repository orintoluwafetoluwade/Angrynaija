# Angry Naija 🇳🇬

An original offline-first 2D physics-style puzzle game for Android, built with Expo and React Native.

## Game concept

Explore colourful 2D scenes inspired by everyday Nigerian challenges. Switch between a straight-on Front View and a layered Side View at any time to inspect the structure from another angle. Use the original touch controls to clear the labelled blocks, with animated falls and chain reactions. Each level has a different theme and a limited number of moves.

## Controls

- **Front / Side switch:** change between the original front-facing layout and a layered 2D side profile.
- **Drag the launcher control:** use the original touch interaction to play.
- Blocks animate as they fall and clear; the side profile adds visual depth without changing level progress.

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
- AsyncStorage for local progress and stars
- Expo Haptics for tactile feedback

No account, network service, database, or backend is required for gameplay.

## Run locally

```bash
npm install
npx expo start
```

## Android build & OTA

The project includes EAS profiles and a GitHub Action (`.github/workflows/ota-update.yml`) that publishes OTA updates to the preview channel on every push to `main`. This 2D scene update is JavaScript-only and is intended for OTA delivery.

## Notes

The game uses original level names, procedural 3D scenery, and its own visual identity. It is not affiliated with or a copy of any existing game franchise.
