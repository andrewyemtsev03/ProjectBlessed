# Archived Stomp trial on the old movement

These results and the five accompanying stills are from the earlier experimental placement. That prototype was removed ahead of the approved movement merge. See [the project baseline](stomp-baseline.md) for the original fall.

At 9 m the first sword hit came **0.37–0.67 seconds after landing**. All six casts at this distance landed 12 or 13 damaging swings in the six-second opening. In the full grid, 22 waves connected and 21 put a living skull within 4 m. Six of the 11 two-head stuns put both within 8 m.

## Game-camera trials

Each skull column gives horizontal distance in metres, then (forward, right) relative to the hero at landing using his facing when the wave hit. Negative values mean behind or left respectively. Times start at F and include wind-up, wave travel and hit pauses. Hits count damaging sword contacts with open heads, excluding Stomp damage. Swings count distinct frames with a damaging contact, so a cut across both heads counts once.

| Living | Approach | Start m | Ice m | Fire m | Land s | First hit s | Hits | Swings |
|---|---|---:|---|---|---:|---:|---:|---:|
| Both | Front | 2 | 3.12 (3.12, 0.16) | 2.31 (0.28, -2.29) | 1.97 | 2.23 | 20 | 13 |
| Both | Front | 5 | 3.12 (3.10, 0.31) | 7.10 (4.80, -5.23) | 1.97 | 2.53 | 12 | 12 |
| Both | Front | 9 | 3.12 (3.11, -0.25) | 13.08 (10.46, -7.86) | 2.13 | 2.50 | 13 | 13 |
| Both | Front | 14 | miss | miss | – | – | 0 | 0 |
| Both | Side | 2 | 3.19 (3.19, 0.20) | 6.00 (5.29, 2.82) | 1.83 | 2.40 | 12 | 12 |
| Both | Side | 5 | 3.24 (3.16, -0.71) | 7.57 (7.47, 1.22) | 1.93 | 2.50 | 12 | 12 |
| Both | Side | 9 | 3.15 (3.15, -0.02) | 12.64 (12.42, 2.38) | 1.93 | 2.30 | 13 | 13 |
| Both | Side | 14 | 3.46 (3.45, 0.20) | 20.30 (19.42, 5.90) | 2.17 | 2.63 | 13 | 13 |
| Both | Rear | 2 | 3.13 (3.12, 0.26) | 5.64 (-1.69, 5.38) | 1.77 | 2.33 | 12 | 12 |
| Both | Rear | 5 | 3.09 (2.76, -1.38) | 5.18 (4.62, 2.35) | 1.77 | 2.23 | 14 | 13 |
| Both | Rear | 9 | 8.11 (6.08, -5.37) | 3.84 (0.35, 3.82) | 1.80 | 2.47 | 12 | 12 |
| Both | Rear | 14 | 9.12 (8.37, -3.62) | 2.94 (2.48, 1.58) | 1.93 | 2.40 | 13 | 13 |
| Ice only | Front | 2 | 3.24 (3.05, -1.11) | dead | 1.80 | 2.37 | 12 | 12 |
| Ice only | Front | 5 | 3.14 (2.84, 1.36) | dead | 1.93 | 2.50 | 12 | 12 |
| Ice only | Front | 9 | 3.14 (3.13, -0.24) | dead | 2.13 | 2.50 | 13 | 13 |
| Ice only | Front | 14 | miss | dead | – | – | 0 | 0 |
| Ice only | Side | 2 | 3.18 (3.17, 0.19) | dead | 1.77 | 2.33 | 12 | 12 |
| Ice only | Side | 5 | 3.12 (2.99, -0.88) | dead | 1.83 | 2.30 | 13 | 13 |
| Ice only | Side | 9 | 3.15 (3.15, -0.01) | dead | 2.00 | 2.37 | 13 | 13 |
| Ice only | Side | 14 | 3.46 (3.45, 0.22) | dead | 2.17 | 2.63 | 13 | 13 |
| Ice only | Rear | 2 | 3.20 (3.20, -0.12) | dead | 1.70 | 2.27 | 12 | 12 |
| Ice only | Rear | 5 | 3.36 (3.35, -0.15) | dead | 1.73 | 2.40 | 12 | 12 |
| Ice only | Rear | 9 | 3.17 (2.79, 1.50) | dead | 1.80 | 2.37 | 12 | 12 |
| Ice only | Rear | 14 | 5.65 (4.67, 3.17) | dead | 2.00 | 2.73 | 12 | 12 |

## How to repeat

Run `node tools/vista/fight/stomp-reach.mjs` with the usual fight test setup. The test saves `stomp-reach.json` under `FIGHT_OUT`. The muted Edge run used the WebGPU serpent fight, fixed 1/30 s frames, shake off, torch and sword. These are gameplay times. GPU performance was not measured.

For comparability the test resets to the same reared stance, pauses pursuit and new attacks, equips The Stomp and places the hero at the chosen range facing the nearest living head. The one-head trials defeat fire first. The bearing is relative to the skull at keypress, moved up to 10° to clear the body. The fire head was nearest at the two-head rear starts of 9 and 14 m. She can turn during wind-up. After setup, Playwright presses F, waits for touchdown, approaches the nearest living head with movement keys, rolls if blocked and holds the right mouse button. No post-cast repositioning. A separate 1920 × 1080 recording of the two-head 9 m front cast landed ice at 3.13 m, with 13 hits.

## Range and limits

A separate sweep from the front with both heads alive put ice at 3.10 m from a 10 m cast, with a first hit at 2.67 s and 13 total. The 11, 12 and 13 m casts missed. The existing 14 m ring checks the closest eligible part of her hide. Head height and bearing matter. Keep the existing wave rule. A hard cutoff at 10 m from a skull would discard useful 14 m side and rear casts.

A straight 7.5 m neck plus approximately 1.3 m to the skull centre and up to 5.2 m of body travel can put a skull within 4 m from at most about 18 m to its starting neck root. Turns, obstacles and the other end reduce that distance. The planner samples candidate arcs. It cannot guarantee the closest possible position for every coil.

Across the 22 stuns the hero stayed at 100 HP. The first rising frame was 6.001–6.032 game seconds after the planned contact time. Maximum horizontal drift was 2.27 cm. The settled neck joints stayed within the bend limits, with positive sampled clearance between nonadjacent sections. Two rear approaches (both alive at 5 m, ice alone at 9 m) already had intersecting head volumes at wave contact. The fall separated them by landing. Existing over-tight joints unwind during the first half of the fall. Sampling cannot certify every point on the rendered skin.

In a paired footing run at (−7, 29) in the wheat, the hero stood still, ran 10 m to one side, crossed the centre to the opposite rim and returned. With pursuit paused, the stamped and control paths matched in all 384 samples over 12.8 s, including hero root height and the ground underfoot.
