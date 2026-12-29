# The Stomp on the weighted serpent

## Revision after the lethal-wave and rear pursuit reports

Run `node tools/vista/fight/stomp-reach.mjs --access` for the five additional checks. The bot starts 9 m away, uses F and attacks only the specified jaw with the sword. The lethal trials set the nearer head to 1 HP before F. The rear trials allow pursuit and start from the bearing of the earlier high landing. The exact pose varies as she moves. Times are game seconds for the opening and fixed-step seconds from landing to the first damaging cut. Hits count only the selected living jaw.

| Trial | Target | Target before, m | Target after, m | Jaw height after, m | Opening, s | First cut, s | Hits |
|---|---|---:|---:|---:|---:|---:|---:|
| Wave kills ice | Fire | 7.39 | 3.44 | 0.16 | 6.003 | 0.57 | 12 |
| Wave kills fire | Ice | 6.81 | 3.15 | 0.14 | 6.003 | 0.57 | 12 |
| Rear pursuit | Ice | 3.26 | 3.26 | 0.15 | 6.006 | 0.37 | 13 |
| Rear pursuit | Fire | 6.78 | 6.77 | 0.13 | 6.033 | 1.17 | 11 |

The fifth trial gives both heads 1 HP. A single wave produced one kill event, zero remaining HP, no active stun and the final dead state. The earlier rear fire jaw rested 2.44 m up. The revised six-case pursuit rerun put it 0.15 m up. All 24 baseline casts also passed again, with a living jaw at 3.09–3.50 m and the other living jaw within 7.40 m. Maximum drift during the opening was 0.04 m across the three runs.

A safety timer bounds the wait for a trapped end at 3.5 seconds. The solver continues steering any raised jaw after that time. None of these trials reached the timer. The tests check sampled body clearance and bend during settlement and the hold. They cannot exclude every transient contact in other poses.

## Original trial before the revision

In the 24 casts below, the nearer living skull settled **3.10–3.62 m** from the hero. The other living skull settled **5.41–7.39 m** away. Each opening lasted 6.003–6.006 game seconds before recovery began. The hero kept full health and landed 12 or 13 sword hits in each opening.

At a 9 m start the bot spent **0.20–0.30 s** running and hit **0.47–0.57 s** after landing. The [earlier baseline](stomp-baseline.md) measured 7–10 successful swings and a nearest skull 5.33–9.80 m away at the same starting distances. Both movement and Stomp have changed since that baseline.

## Reading the measurements

The start is the horizontal distance to the nearest living skull when F is pressed. Front, side and rear are relative to that skull. An angle marks the adjustment to find a free starting position. The serpent can turn during the wind-up. Landing distances are to the actual hero at rest, followed by (forward, right) relative to his facing at wave contact. The nearest living head at wave contact gets priority. The dead head is shown only for context.

Fall is game time from wave contact until the last living jaw settles. Run counts time moving freely toward the jaw after landing. Land to hit includes the swing. F to hit also includes wind-up, wave travel, falling and hit pauses. Both hit times use 30 Hz capture time. Each hit is a damaging sword contact on an open head. All contacts in this grid happened on distinct frames. The wave itself is excluded.

## Baseline positions with pursuit paused

| Living | From | At F m | Ice m | Fire m | Fall s | Run s | Land to hit s | F to hit s | Hits |
|---|---|---:|---|---|---:|---:|---:|---:|---:|
| Both | Front | 2 | 3.19 (3.19, -0.02) | 6.40 (3.23, -5.53) | 0.71 | 0.30 | 0.57 | 2.43 | 12 |
| Both | Front | 5 | 3.15 (3.04, 0.81) | 5.41 (4.68, -2.72) | 0.77 | 0.30 | 0.57 | 2.50 | 12 |
| Both | Front +18° | 9 | 3.17 (3.14, 0.46) | 6.84 (5.96, -3.36) | 0.74 | 0.20 | 0.47 | 2.43 | 13 |
| Both | Front +11° | 14 | 3.39 (3.17, 1.19) | 7.39 (6.72, -3.07) | 1.27 | 0.10 | 0.37 | 3.00 | 13 |
| Both | Side | 2 | 3.17 (3.17, -0.00) | 5.96 (2.99, -5.16) | 0.68 | 0.30 | 0.57 | 2.37 | 12 |
| Both | Side | 5 | 3.11 (3.09, 0.38) | 6.81 (4.79, -4.85) | 0.74 | 0.20 | 0.47 | 2.40 | 13 |
| Both | Side | 9 | 3.18 (3.18, 0.02) | 6.81 (4.82, -4.81) | 0.68 | 0.20 | 0.47 | 2.43 | 13 |
| Both | Side | 14 | 3.49 (3.48, 0.30) | 7.32 (6.15, -3.97) | 1.47 | 0.20 | 0.47 | 3.30 | 13 |
| Both | Rear | 2 | 3.18 (3.15, -0.43) | 6.51 (5.19, 3.93) | 0.74 | 0.30 | 0.57 | 2.40 | 12 |
| Both | Rear | 5 | 3.17 (3.06, -0.84) | 6.79 (5.87, 3.43) | 0.81 | 0.30 | 0.57 | 2.60 | 12 |
| Both | Rear | 9 | 3.10 (3.07, -0.42) | 7.25 (6.27, -3.64) | 1.41 | 0.20 | 0.47 | 3.10 | 13 |
| Both | Rear | 14 | 3.17 (3.14, -0.43) | 6.82 (5.81, 3.58) | 1.44 | 0.20 | 0.47 | 3.33 | 13 |
| Ice | Front | 2 | 3.20 (3.20, -0.03) | 6.65 (5.58, -3.62) dead | 0.64 | 0.20 | 0.47 | 2.33 | 13 |
| Ice | Front | 5 | 3.21 (3.18, -0.45) | 8.53 (7.72, -3.64) dead | 0.51 | 0.20 | 0.47 | 2.13 | 13 |
| Ice | Front | 9 | 3.29 (3.25, -0.47) | 12.43 (11.92, -3.52) dead | 0.84 | 0.20 | 0.47 | 2.63 | 13 |
| Ice | Front | 14 | 3.50 (3.48, -0.32) | 17.23 (16.83, -3.67) dead | 1.40 | 0.20 | 0.47 | 3.27 | 13 |
| Ice | Side | 2 | 3.15 (3.13, 0.37) | 6.46 (5.84, 2.76) dead | 0.57 | 0.30 | 0.57 | 2.23 | 12 |
| Ice | Side | 5 | 3.15 (3.13, 0.39) | 9.26 (8.81, 2.85) dead | 0.54 | 0.30 | 0.57 | 2.20 | 12 |
| Ice | Side | 9 | 3.17 (3.17, -0.01) | 13.09 (12.81, 2.68) dead | 0.47 | 0.30 | 0.57 | 2.27 | 12 |
| Ice | Side | 14 | 3.31 (3.30, 0.17) | 17.86 (17.64, 2.73) dead | 1.07 | 0.20 | 0.47 | 2.87 | 13 |
| Ice | Rear | 2 | 3.22 (3.19, -0.44) | 3.10 (-0.03, 3.10) dead | 0.54 | 0.30 | 0.57 | 2.10 | 12 |
| Ice | Rear | 5 | 3.34 (3.32, 0.31) | 4.09 (2.11, 3.51) dead | 1.41 | 0.30 | 0.57 | 3.00 | 12 |
| Ice | Rear -8° | 9 | 3.24 (3.21, 0.44) | 6.35 (5.63, 2.93) dead | 0.57 | 0.30 | 0.57 | 2.13 | 12 |
| Ice | Rear | 14 | 3.62 (2.38, -2.72) | 12.13 (11.57, 3.63) dead | 1.44 | 0.40 | 0.67 | 3.20 | 12 |

## Additional 9 m trials with pursuit and attack selection active

| Living | From | At F m | Ice m | Fire m | Fall s | Run s | Land to hit s | F to hit s | Hits |
|---|---|---:|---|---|---:|---:|---:|---:|---:|
| Both | Front | 9 | 3.23 (3.23, -0.03) | 6.79 (4.18, -5.36) | 1.41 | 0.10 | 0.37 | 3.13 | 13 |
| Both | Side | 9 | 3.13 (3.13, 0.02) | 7.31 (6.00, -4.18) | 1.24 | 0.10 | 0.37 | 2.80 | 13 |
| Both | Rear +2° | 9 | 3.26 (3.11, -0.97) | 6.78 (-0.60, 6.75) | 2.01 | 0.10 | 0.37 | 3.57 | 13 |
| Ice | Front | 9 | 3.34 (3.24, -0.81) | 13.17 (12.08, -5.25) dead | 0.70 | 0.20 | 0.47 | 2.30 | 13 |
| Ice | Side | 9 | 3.38 (3.35, 0.42) | 15.22 (14.91, 3.02) dead | 0.37 | 0.40 | 0.67 | 2.07 | 12 |
| Ice | Rear -7° | 9 | 3.22 (3.11, 0.85) | 6.63 (5.84, 3.15) dead | 0.74 | 0.30 | 0.57 | 2.40 | 12 |

## What the checks cover

- The 24 baseline trials showed at most 8.7 cm of horizontal drift during the opening. The hero’s ground height matched the original arena height on every sampled frame. His position could still shift during wind-up and contact, by up to 0.95 m.
- With the heads down, the tightest sampled half-metre body link reached 86% of the test's bend limit in the grid and 93% with pursuit. The checks apply 2 m at the skull end and 2.5 m farther back. They sample the hold, not every physics substep of the fall.
- At landing and over the next 0.3 s, sampled non-adjacent body spheres had at least 14 cm of clearance in the grid. During the fall the conservative spheres briefly overlapped in two ice-only rear trials by 16 and 5 cm. Repeat probes located the closest points at the nose tip, which uses a 58 cm contact radius in the solver and about 87 cm in these samples. The 9 m case already had sphere overlap at wave contact. These samples cannot rule out every skin contact.
- The 24 grid trials settled the living jaws low. In the rear pursuit trial with both heads, the second jaw rested on a coil 2.44 m high when the two-second fallback triggered. The nearer jaw was down and took 13 hits. During the ice-only side pursuit trial the largest frame movement was 2.53 m. Repeat traces showed the incoming living skull covering 2.27–2.38 m in the frame ending at wave contact, at stun time zero before the weighted aim step.
- The wave retains its existing range and tests the hide. The aim limits the initial requested displacement to 12 m. A wave that grazes a distant loop cannot guarantee that a skull will reach the hero.

## Reproduction and camera evidence

Based on `8d312b44`. Run `node tools/vista/fight/stomp-reach.mjs` and repeat with `--pursuit`. The test resets a reared pose, equips the relic, selects a clear bearing, then sends F, movement keys and right-button sword input through Node Playwright on `vista/gpu-fight.html?enemy=serpent&shake=0`. The grid uses a muted, hidden 512×288 browser with fixed steps. Pose, attack choice and the closest head can vary. Timings measure gameplay only.

A separate 1920×1080 front cast from 9 m put the jaws at 3.26 m and 6.85 m. The bot ran for 0.10 s and landed 13 hits. Director media contains the 340-frame, 30 fps silent film `stomp-weighted-dario.mp4`. Full-size frames show [wind-up](stomp-weighted-8.jpg), [wave](stomp-weighted-44.jpg), [fall](stomp-weighted-57.jpg), [swing](stomp-weighted-75.jpg), [hold](stomp-weighted-167.jpg) and [recovery](stomp-weighted-315.jpg).
