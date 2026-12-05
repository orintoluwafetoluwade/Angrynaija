# Angry Naija 🇳🇬

An original offline-first 3D physics puzzle game for Android, built with Expo, React Native, Three.js and cannon-es.

## Game concept

Pull back the wooden launcher and send a ball into colourful, labelled structures representing everyday challenges. Each level has a different theme, a limited number of balls, and destructible 3D blocks. Clear the structure to unlock the next challenge.

## Ten levels

1. Poverty — No Food, No Clean Water, No Home, No Jobs, High Prices, Low Wages
2. Power Crisis — Blackouts, Dark Homes, Failed Grid, Lost Work
3. Education — Broken Classrooms, No Books, No Desks, Few Teachers
4. Healthcare — No Medicine, Long Queues, Few Doctors, Broken Clinics
5. Unemployment — No Jobs, Low Wages, No Training, Rising Rent
6. Corruption — Bribery, Wasted Funds, No Oversight, Secret Deals
7. Infrastructure — Bad Roads, Flooding, No Water, Broken Bridges
8. Community Safety — Unsafe Streets, Poor Lighting, Slow Response, Weak Support
9. Good Governance — No Transparency, Weak Systems, Poor Services, No Accountability
10. The Big Challenge — a combined final structure

## Stack

- Expo SDK 54 / React Native 0.81
- Three.js + Expo GL for real-time 3D rendering
- cannon-es for rigid-body physics
- AsyncStorage for local progress and stars
- Expo Haptics for tactile feedback

No account, network service, database, or backend is required for gameplay.

## Run locally

```bash
npm install
npx expo start
```

## Android build

The project includes EAS profiles for internal APK testing and production Android App Bundle builds. Link a dedicated Expo project with `eas init` before running an EAS build. Do not reuse another app's project ID.

## Notes

The game uses original level names, procedural 3D scenery, and its own visual identity. It is not affiliated with or a copy of any existing game franchise.
