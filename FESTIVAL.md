# Happy Naija 1.3.0

Select Story, Time Trials or Blast Run before opening Levels. The three modes share coins, equipment and trophies. Each saves its own unlocks. Time Trials count active seconds. Blast Run gives every ball an explosive hit.

Tap the cup outside play to claim a trophy. Tap a claimed trophy to replay the presentation with the selected shooter. The shooter studio has six builds, six styles, five face options and five accessory choices. Scroll the tabs to edit skin, shirt, hair, shorts, shoes and trim. Choose a swatch, edit RGB channels or enter a six-digit hex colour. Ball lab shapes are cosmetic and use the same collision radius.

Drag in Look mode to orbit. Fit resets the view. Zoom goes down to 50%. Back cycles through four launcher positions between shots. Scroll the upper tool strip sideways on compact screens. The graphics button below the play area opens settings. Frame limits depend on display refresh, available processing time and OS power policies.

The Android 10+ recorder uses MediaProjection. REC asks for screen capture consent, which can include notifications or other content on the display. STOP finishes a silent H.264 MP4 in Movies/Happy Naija. Recording stops on leaving gameplay or backgrounding the app. The browser preview uses browser capture and downloads where supported. It cannot test the Android service. Use headphones for the soundtrack and start with a click or tap in browsers that block autoplay.

## Android development

Use Node 22, npm ci, npm run typecheck, npm test and npm run test:visuals. A native build is necessary for the app icon and Android capture service. The local Expo module lives in modules/naija-capture and uses Android platform APIs. Use the preview build profile for an internal Android APK. Runtime 1.3.0 is separate from older releases.

Before shipping, verify the MediaProjection permission and refusal, OS stop button, saved video, audio transitions and restart flow on a physical phone. Check frame pacing and memory across repeated level changes at the device's supported refresh rates.
