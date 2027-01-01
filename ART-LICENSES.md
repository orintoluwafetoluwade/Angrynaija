# Our Streets art credits

## New third-party artwork

All five items are sourced from [Poly Haven](https://polyhaven.com/license) under [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/). The game bundles resized and colour-adjusted derivatives for offline use.

| Source | Use | Licence |
| --- | --- | --- |
| [Asphalt 02](https://polyhaven.com/a/asphalt_02) | Road and playing surface | CC0 1.0 |
| [Rough Plaster 03](https://polyhaven.com/a/rough_plaster_03) | Weathered shopfronts and sandy verge | CC0 1.0 |
| [Wood Planks Dirt](https://polyhaven.com/a/wood_planks_dirt) | Crates, framing and splinters | CC0 1.0 |
| [Rusty Metal 02](https://polyhaven.com/a/rusty_metal_02) | Gate panels and reinforced frames | CC0 1.0 |
| [Kloofendal 48d Partly Cloudy Pure Sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) | Sky and diffuse irradiance from the HDR panorama | CC0 1.0 |

The geometry in anatomy.ts, hardSurface.ts, people.ts and neighbourhood.ts, the UI marks, and the procedural contact and dust textures are original project work. The danfo uses the project's existing mesh. No external character meshes or motion capture clips were added.

## Material packing

Use the Poly Haven 1K JPG Diffuse, nor_gl and Rough maps named by asset ID followed by an underscore and the map name, plus the 1K HDR file named kloofendal_48d_partly_cloudy_puresky_hdri.hdr. Run `node tools/materials.mjs <directory>` with ImageMagick convert available. The packer quantizes colour, stores roughness in the normal map alpha channel, projects the sky to spherical harmonics and compresses the result to src/game/materials.json.

## Direct dependencies added for the visual passes

- [fflate](https://github.com/101arrowz/fflate) 0.8.3, MIT
- [base64-js](https://github.com/beatgammit/base64-js) 1.5.1, MIT
- [react-native-safe-area-context](https://github.com/AppAndFlow/react-native-safe-area-context) 5.6.2, MIT

### fflate

MIT License

Copyright (c) 2026 Arjun Barrett

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
### base64-js

The MIT License (MIT)

Copyright (c) 2014 Jameson Little

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

### react-native-safe-area-context

MIT License

Copyright (c) 2019 Th3rd Wave

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Arcade interface

- [Bungee Regular](https://github.com/google/fonts/tree/main/ofl/bungee) — SIL Open Font License 1.1, bundled in assets/fonts/Bungee-OFL.txt.
- [Russo One Regular](https://github.com/google/fonts/tree/main/ofl/russoone) — SIL Open Font License 1.1, bundled in assets/fonts/RussoOne-OFL.txt.
- assets/ui/express.png and assets/ui/lagoon.png — original danfo and Lagos sunset illustrations created for Happy Naija. No third-party artwork.

## Lime interface

- [Lexend](https://github.com/google/fonts/tree/main/ofl/lexend) — weight 650 static instance, SIL Open Font License 1.1, included in assets/fonts/Lexend-OFL.txt.
- [Fredoka](https://github.com/google/fonts/tree/main/ofl/fredoka) — weight 700, normal width static instance, SIL Open Font License 1.1, included in assets/fonts/Fredoka-OFL.txt.
- assets/ui/stickers.png and assets/ui/ball.png — original vector illustrations drawn for Happy Naija. The Ajuju website was used for visual direction only.
- assets/ui/pad.png, coin.png, bolt.png, levels.png and cup.png — original gamepad, star coin, lightning, steps and trophy artwork drawn for Happy Naija. No external asset packs.
- assets/ui/green-rush.png — original green sunburst and arcade confetti illustration created for Happy Naija.
- assets/ui/brush-top.png and assets/ui/brush-bottom.png — original painted strokes and arcade confetti made for the gameplay bars.

## Festival update

- assets/ui/sling.png, dust.png, icon.png and foreground.png are original vector illustrations made for Happy Naija, rendered to PNG. The DUST lettering uses the bundled Fredoka font under SIL OFL 1.1.
- assets/audio/market.mp3 (Market Highlife), race.mp3 (Fast Lane), pixel.mp3 (Pixel Parade) and lagoon.mp3 (Lagoon Sunset) are original instrumentals generated for this project using OpenAI Sound, subject to the applicable OpenAI terms. The fifth playlist entry is the existing Danfo Dash recording.
- The trophy is built procedurally using the project's Three.js geometry and materials. The Android recording module uses Android MediaProjection and MediaStore. Neither adds a third-party asset pack.

## Political Race and Campaign

The Lagos roads, city, people, campaign stops, vehicles, aircraft and cinematic shots in src/election/scene.ts, projects.ts and materials.ts are original procedural work for Happy Naija. They reuse the project's existing mesh profiles, lettering, fonts, audio and the five CC0 surface and sky assets credited above. No additional stock artwork, external photographs, character scans, branded vehicle models, runner-game assets or third-party packages are included.

### Developer intro and mode covers

- `assets/ui/thresherdevs-logo.png` from https://thresherdevs.com.ng/thresherdevs-logo.png is the developer’s brand mark, included at the developer’s request. No general redistribution licence is asserted for the mark.
- Bricolage Grotesque from https://github.com/google/fonts/tree/main/ofl/bricolagegrotesque is bundled as a static 800 weight instance. SIL Open Font License 1.1 is included in assets/fonts/Bricolage-OFL.txt.
- Mode covers 0 through 4 are captures of the game's own 3D scenes.

### Happy Naija driving and wallet update

- The original HN coin at `assets/ui/hn-coin.png` uses custom vector lettering. The vehicle meshes, trim and wheel designs in `src/game/coachwork.ts` and `src/election/motors.ts` were authored for this game. These use no external models, logos or fonts and carry no separate third-party asset licence.
- Palm Breeze (`palm.mp3`), Marina Nights (`marina.mp3`), Turbo Rush (`turbo.mp3`), Island Sunrise (`sunrise.mp3`) and Junction Jam (`junction.mp3`) in `assets/audio/` are original instrumentals generated for this project with OpenAI Sound, then trimmed and levelled. Use is governed by the applicable [OpenAI terms](https://openai.com/policies/terms-of-use/). No third-party recording was imported.
