# Happy Naija • Political Race and Campaign

Press **Play Now** and scroll to either mode. Both start with a choice of President or Governor. Choose any of the 36 states for Governor. The presidential race has six contenders. Each state has four. The characters and contests are original arcade fiction. The state changes the roster and race layout. All play takes place in a stylised Lagos.

The three slingshot shooters are now called Peter, Bola and Abubakar. You can still build a fourth shooter. To bring a custom shooter into an election, save them from the slingshot character selector, then choose **Use my shooter** on the election roster. They replace the last candidate until you restore the roster.

## Political Race

Run 1,200 metres from Yaba to Independence Square. The six sections run continuously in one direction. A full race ends at the chequered line. Your final position depends on who crossed before you. Contenders still running are ranked by distance, ahead of anyone who crashed.

- Slide your finger left or right to steer by the amount you moved. Diagonal swipes combine a turn with a jump or slide. You can also drag with a mouse.
- Swipe up over litter and flooding. Clear corruption and roadworks near the peak of a jump. Swipe down under bad roads and low wires. Steer around refuse carts.
- Avoid cars and closed buses. Line up with the green **OPEN** sign to catch a danfo door. Swipe to steer while hanging on for a short speed boost. Watch for approaching traffic as well as vehicles travelling in your direction. You never need to run on the roof.
- Tap **Shove** near a rival to knock them down. Rivals can also bump you. A short immunity period prevents repeated knockdowns.
- Blue Street Guard absorbs one hit. Red Zobo Rush boosts speed for five seconds. Purple Sky Lift clears obstacles for eight seconds. Pink Magnet collects across the road for ten seconds.
- Collect all four coins in the same trail for two extra coins. Every 200 clean metres earns five coins. Even a crash absorbed by a guard resets the distance. A key costs 20 coins and revives you after a crash. Without a guard or a key, a crash ends the run.
- In the web preview you can also use the arrow keys to steer, jump or slide, and Space to shove.

## Driving

Choose **Training** on the campaign briefing to practise without a countdown. Music follows your sound settings. You begin beside a blue sedan. Approach any parked vehicle and tap **Drive**. Boats are moored along the south quay.

- **Gas** accelerates. Hold **Brake** to slow down, stop and reverse. The browser also accepts the arrow keys.
- Tap **Steering** to switch between buttons and a wheel. Build 7 adds **Gyro** on compatible Android devices. Hold your device in a comfortable landscape position when switching to Gyro to set the centre.
- Stop before getting out. Boats must be near the quay. To take part in a service, leave your vehicle first. A passenger danfo uses the same controls and ends its trip at the designated stop.

## Campaign

Run for President in 145 seconds or Governor in 100 seconds. Three state rivals or five presidential rivals are working across the city at the same time. Each stop scores once per contender. Both free activities and funded projects earn points. The candidate with the highest score wins after a five-second vote.

- Drag the joystick at lower left. Drag the scene to orbit. Tap the view name for Follow, Top or POV. In a browser the arrow keys move, Space accepts a nearby service, and Escape skips.
- Tap the city map to select a stop. White marks your position. Blue marks your destination. Gold stops cost game cash and green stops are free. Follow the streets around buildings. There are 49 intersections within a 262 m by 262 m playable area, with no wrapping.
- There are 24 service types. Tap **Accept** to start a job, **Skip** to dismiss it or keep walking. The clock continues while you decide. No payment or commitment happens until you accept. You can come back after leaving the area or select the stop on the map to show the offer again. For a free danfo ride, pick up passengers, drive to the blue stop and press **Drop off riders**. Complete the whole trip to score.
- Start with ₦500,000 of fictional funds. In Wallet, 30 coins buy another ₦500,000. These balances belong to the game and have no cash value. Keys, funds and coins share the existing local save. Restarting clears round scores and keeps purchases and spending.
- Every three distinct services earn six coins. Join two related projects anywhere on the map in either order to receive an extra ₦50,000 in game funds once per pair per campaign. Look for the pairing hint in the city map. You can win without completing any particular pair.
- At the polls, a single queue advances after a voter inks their thumb, marks the ballot and puts the paper in the slot. This five-second cinematic illustrates voting. Campaign points determine the outcome.
- Win a campaign to open the motorcade, with a helicopter, street view, aerial shot and passenger close-up. You can skip directly to the swearing-in ceremony.

## Optional projects

| Bonus | First service | Second service |
| --- | --- | --- |
| Market day | Roast corn and boli | Sell for Mama Remi |
| Food relief | Give people money | Run a food bank |
| Better buses | Drive a free danfo route | Repair a bus shelter |
| Clean water | Drill a borehole | Set up a water stand |
| Back to school | Renovate a school | Deliver school packs |
| Clean streets | Clear drains | Sort recyclables |
| Health drive | Stock a clinic | Give first aid |
| Solar streets | Repair street lights | Install solar panels |
| Green Lagos | Plant trees | Distribute seedlings |
| Safer roads | Fix potholes | Repaint a crossing |
| Study hub | Restock the library | Open a charging point |
| Market sports | Repair stalls | Build a football goal |

## Graphics and device checks

The election scenes use the same Three.js renderer, anatomical profiles, character heads, sky and CC0 materials as the slingshot scenes. Low uses contact shadows. Medium and High add a moving directional shadow map at 512 and 1024 pixels respectively. The drill, scaffolding, vehicles and voting scene are original procedural models.

On an Android device enable the FPS display in settings and compare Low, Medium and High. Drive between stops, revisit a completed project, play through polling and restart both modes. Watch for frame drops around close-ups and repeated transitions. Browser performance and an Android JavaScript export cannot establish phone FPS.

## Running the project

Use Node 22 or newer and npm ci. Run npm run typecheck, npm test, npm run test:election and npm run test:visuals. To generate an Android JavaScript bundle, run npx expo export --platform android. A native Android build with the local recording module is needed to test phone recording. See FESTIVAL.md for the recorder and platform notes.

The gameplay rules are in src/election/model.ts, 3D drawing in scene.ts, projects.ts and materials.ts and controls and navigation in Election.tsx. No extra packages or downloaded character models are required.
