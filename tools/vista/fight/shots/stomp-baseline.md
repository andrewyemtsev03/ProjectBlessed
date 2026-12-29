# Stomp on the serpent before the movement merge

The game files match main at `ba26c52a`. This measures the original fall. The old experimental placement has been removed from the game path. Milo’s approved movement was absent from this copy.

## Findings

With pursuit paused, the wave hit in 22 of the 24 requested casts. Only 10 put a living skull within 4 m. At a 9 m start, the nearest living skull landed 5.33–9.80 m away. The first damaging cut took 1.77–3.20 s from the wave striking the serpent, leaving 7–10 successful swings. Her recorded stun begins on wave contact, so the fall already consumes part of the six seconds. She remained down for about 5.4–5.6 game seconds after landing.

Keep the current wave range. In the reared frontal stance, extra casts at 10, 11, 12 and 13 m connected only at 10 m. A 14 m side or rear cast still caught the body. The 14 m wave expands at 26 m/s and tests eligible hide. No single starting distance to a head predicts a hit.

## Reach at a 9 m start

The current body has a 7.5 m neck and the measured skull centre sits 1.3 m beyond it. That gives up to 8.8 m in a straight line. The old bite can feed up to 5.2 m of belly toward the leading end. With that much travel, 18 m from the starting neck root to the hero is an optimistic outer bound for getting the skull within 4 m. It assumes alignment, clear ground and no restriction at the other end.

The probe point is 3.15 m straight ahead of the hero at shock contact. The last column gives the least extra travel of the near neck root required by straight-line distance alone. Zero does not guarantee a legal bend.

| Living | Approach | Near end at F | Root to hero m | Root to probe m | Other root to hero m | Minimum extra m |
|---|---|---|---:|---:|---:|---:|
| Both | Front | Ice | 15.14 | 12.00 | 18.58 | 3.20 |
| Both | Side | Ice | 10.12 | 7.85 | 21.02 | 0.00 |
| Both | Rear | Fire | 2.77 | 0.87 | 14.53 | 0.00 |
| Ice only | Front | Ice | 15.16 | 12.01 | – | 3.21 |
| Ice only | Side | Ice | 10.13 | 7.86 | – | 0.00 |
| Ice only | Rear | Ice | 3.12 | 1.17 | – | 0.00 |

- From the front, even the 4 m edge of the target band requires about 2.34 m of body travel. The fire root is 18.58 m away and would also need at least 1.78 m toward the hero to land within 8 m. Advancing the first end along the body trail can pull the other end farther away.
- From behind, the straight-ahead point can lie less than 1 m from the neck root. A real neck cannot fold back into that tiny space. Even granting a 2 m radius along the entire neck, a flat 7.5 m arc plus 1.3 m of straight skull projects at least 3.43 m onto the midpoint tangent. Sideways landings or moving the root can be necessary.
- Recheck lengths, bend limits and root motion on the approved body after the merge. The existing stun code should give the player the full six seconds after contact with the ground.

## Pursuit paused

| Living | Approach | Start m | Ice m | Fire m | F to impact s | F to landing s | F to first hit s | Impact to hit s | Hits | Swings |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Both | Front | 2 | 2.29 | 7.58 | 1.03 | 1.83 | 2.10 | 1.07 | 12 | 12 |
| Both | Front | 5 | 5.16 | 9.37 | 1.13 | 1.93 | 2.90 | 1.77 | 10 | 10 |
| Both | Front | 9 | 9.21 | 12.29 | 1.30 | 1.97 | 3.93 | 2.63 | 8 | 8 |
| Both | Front | 14 | miss | miss | – | – | – | – | 0 | 0 |
| Both | Side | 2 | 1.51 | 8.50 | 0.97 | 1.77 | 2.03 | 1.07 | 12 | 12 |
| Both | Side | 5 | 2.39 | 11.46 | 1.03 | 1.77 | 2.13 | 1.10 | 12 | 12 |
| Both | Side | 9 | 5.33 | 15.37 | 1.13 | 1.87 | 2.93 | 1.80 | 10 | 10 |
| Both | Side | 14 | 10.04 | 20.27 | 1.33 | 2.00 | 4.07 | 2.73 | 8 | 8 |
| Both | Rear | 2 | 2.02 | 5.87 | 0.90 | 1.70 | 2.00 | 1.10 | 12 | 12 |
| Both | Rear | 5 | 3.13 | 4.92 | 0.83 | 1.63 | 2.20 | 1.37 | 22 | 11 |
| Both | Rear | 9 | 9.81 | 9.70 | 0.87 | 1.60 | 4.07 | 3.20 | 7 | 7 |
| Both | Rear | 14 | 14.15 | 11.34 | 0.97 | 1.70 | 4.17 | 3.20 | 7 | 7 |
| Ice only | Front | 2 | 2.29 | dead | 0.97 | 1.67 | 1.97 | 1.00 | 12 | 12 |
| Ice only | Front | 5 | 5.18 | dead | 1.07 | 1.77 | 2.73 | 1.67 | 11 | 11 |
| Ice only | Front | 9 | 9.24 | dead | 1.23 | 1.87 | 3.83 | 2.60 | 8 | 8 |
| Ice only | Front | 14 | miss | dead | – | – | – | – | 0 | 0 |
| Ice only | Side | 2 | 1.54 | dead | 0.97 | 1.60 | 1.90 | 0.93 | 12 | 12 |
| Ice only | Side | 5 | 2.44 | dead | 1.03 | 1.67 | 2.03 | 1.00 | 12 | 12 |
| Ice only | Side | 9 | 5.35 | dead | 1.13 | 1.83 | 2.90 | 1.77 | 10 | 10 |
| Ice only | Side | 14 | 10.03 | dead | 1.33 | 1.90 | 3.97 | 2.63 | 8 | 8 |
| Ice only | Rear | 2 | 1.62 | dead | 0.90 | 1.53 | 1.83 | 0.93 | 12 | 12 |
| Ice only | Rear | 5 | 3.53 | dead | 0.83 | 1.53 | 2.20 | 1.37 | 11 | 11 |
| Ice only | Rear | 9 | 9.80 | dead | 0.83 | 1.53 | 3.60 | 2.77 | 8 | 8 |
| Ice only | Rear | 14 | 15.38 | dead | 0.83 | 1.53 | 6.00 | 5.17 | 3 | 3 |

## Pursuit and attack selection enabled

One trial per approach, with the same starting pose. These runs illustrate the effect of her motion during the wind-up. They are not a frequency estimate.

| Living | Approach | Start m | Ice m | Fire m | F to impact s | F to landing s | F to first hit s | Impact to hit s | Hits | Swings |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Both | Front | 9 | 8.23 | 12.25 | 1.03 | 1.70 | 3.27 | 2.23 | 9 | 9 |
| Both | Side | 9 | 3.02 | 17.14 | 0.83 | 1.57 | 1.87 | 1.03 | 12 | 12 |
| Both | Rear | 9 | 17.21 | 9.70 | 0.87 | 1.53 | 4.00 | 3.13 | 7 | 7 |
| Ice only | Front | 9 | 8.91 | dead | 1.13 | 1.83 | 3.70 | 2.57 | 9 | 9 |
| Ice only | Side | 9 | 4.28 | dead | 0.93 | 1.63 | 2.40 | 1.47 | 11 | 11 |
| Ice only | Rear | 9 | 5.52 | dead | 0.83 | 1.53 | 2.70 | 1.87 | 10 | 10 |

## Method

Run `node tools/vista/fight/stomp-reach.mjs --baseline` and add `--pursuit` for the second table. The test writes JSON under `FIGHT_OUT`. Measurements used muted headless Edge, the real WebGPU serpent fight, 1/30 s fixed steps and screen shake off. No rendering performance measurements were taken.

The fixture sets the reared pose, equips the relic, defeats fire in the one-head case and places the hero at the requested horizontal distance to the nearest living skull. Approach is relative to its yaw at keypress, adjusted by up to 10° to clear the body. Playwright presses F, waits for the stun clip’s landing marker, moves toward the nearest living skull, rolls if blocked and holds the sword button. Distances are horizontal skull-centre distances to the hero at that marker. Impact means the wave first stunned the serpent. Times include hit pauses. Hits count damaging open-head contacts after landing, excluding wave damage. Swings count distinct frames with a successful sword contact. One swing can catch both heads.

Sources in this revision include `game/vista/js/serpent-spine.js` for lengths, `serpent.js` for the skull sample, bite travel and fall marker, `fight-serpent.js` for stun timing and `weapons.json` for wave timing and reach.
