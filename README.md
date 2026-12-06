# Angry Naija 🇳🇬

An original offline-first 3D physics puzzle game for Android, built with Expo, React Native, Three.js and cannon-es.

## Game concept

Pull back the wooden catapult (with your character) and send a ball along a visible trajectory into colourful 3D structures representing everyday challenges. Each level has a different theme, a limited number of balls, and destructible 3D blocks that fall under real physics force. Clear the structure to unlock the next challenge.

## Controls

- **Swipe anywhere** on the screen to freely orbit the camera in 360° around the scene.
- **Drag on the catapult area** (bottom-left) to pull back, aim, and see the trajectory line. Release to launch.
- The character animates pulling the band. Boxes respond to impact force with realistic physics.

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
