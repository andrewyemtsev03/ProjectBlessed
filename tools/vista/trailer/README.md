# The trailer: handover (1 January 2027, stopped early)

The trailer is NOT cut yet. The camera crew (these tools) works; most shots still have to be filmed at full quality.

## Tools
- `clock.js`: the page's clock, dice and sound step one picture at a time, so sound and picture are always in step.
- `set.js`: helpers for a take (place him, press keys, autopilot `brawl`, cameras `push` and `chase`, `great` for the Tyrant and the Club-tail).
- `takes.js`: every take. `shoot.mjs`: films one: `HERO_MODULES=A:/ProjectBlessed/tmp/vesna/nm NODE_PATH=A:/ProjectBlessed/tmp/vesna/nm/node_modules node tools/vista/trailer/shoot.mjs <take>`. Add `--look 1` for a quick 720p sheet without film.
- `A:\ProjectBlessed\tmp\trailer\go.sh <take>` does the same and first waits for the BENCH flag (up to about 4 minutes, then gives up: "FLAG HELD"). One browser at a time, foreground, never kill it. A take needs 25 to 65 s.

Everything lies in `A:\ProjectBlessed\tmp\trailer\takes`: `<take>.mp4` (1440p60), `<take>.f32` (raw stereo float, 48 kHz), `<take>.jpg` (sheet), `<take>.json` (what hit when).

## Filmed at full quality (picture and sound)
| Take | Shows | State |
|---|---|---|
| e_shrine, e_court, e_field, e_glass, e_choir, e_ossuary, e_sundial, e_ringers | slow push into each place, 4 s | beautiful, but pickups lie on the floor: film again (takes.js already has `demo=1`) |
| w_bone | Giant's Bone arm in the red court, 8 s | kill at 3.97, sweep hits at 6.62. Camera a little close, the blade leaves the picture |

## Only looked at (sheet, no film): film these next
| Take | Best seconds |
|---|---|
| s_gate | all: surf, temple gate, he walks up |
| s_packlow | 0 to 2.3 (kills .65 .80 1.50 1.97); later ribs block the view, pale discs on the sand at 7 to 8.5 |
| s_run | 1.4 to 2.6: the Tyrant charges over cracked ground, he rolls under (he is clipped at 1.95: roll earlier, at about 1.8) |
| s_rex | roar 1.0 to 2.0, bite 4.23; camera moved back since, not seen yet |
| d_sword | 0, .6, 1.4, 2.0 to 4.0: skeletons burst |
| w_storm | Mjolnir: lightning slam 1.3 to 2.6, throw 3.9 to 4.5, call back 5.4 |
| w_hook | Widow's Hook: dash .3 to 1.2, fire sweep 1.9 to 3.5 |
| w_maw | Cinder Maw: shot at .37; crowd and hands changed since, not seen yet |
| g_bell | toll 1.18, blows 2.35 2.87 3.43; camera lowered since, not seen yet |
| g_lady | blows to 3.58, skirt turn 3.85 to 4.3; a pillar stood in front, camera turned since, not seen yet |
| g_wheels | kills 3.0 3.58 6.18 |
| g_door | fire .5, leaves open 2.0, clap 2.43 |
| g_beast | sting slam .07, tail in profile 5 to 6 |
| g_serpent | head lunges 1.5 to 2.0, blows in the mouth 4.6 to 6.3 |

## Written, never run
w_freeze (one run was cut off, nothing saved), w_thorn, w_chest, s_club, s_flyers, s_stalk, s_beach, s_pack (with HUD; the HUD pictures are untested), d_open.

## Kept free for the next version
- SLOT: Chaos Harvester's shadow scythe (after Agent 154's fix).
- SLOT: Fate gun Severance (after Agent 153's fix).
- Left out on purpose: pairs of the same weapon, close-ups that lean on footsteps.

## Order of the trailer (plan, about 70 s)
1. 0 to 6 s: quiet shrine in snow, wind (e_shrine, d_open). First hard cut on a blow (d_sword).
2. 6 to 24 s: the places, 2 s each, cut on hits: e_court, e_field, e_glass, e_ossuary, e_sundial, e_choir, then out into the light: s_gate.
3. 24 to 31 s: the packs (s_packlow, s_pack with HUD, s_flyers).
4. 31 s: one bell strike (only the Bellwraith rings) turns into the great ones, to 54 s: g_bell, g_lady, g_wheels, g_beast, g_door, s_club, g_serpent, s_rex.
5. 54 to 64 s: weapons, one second each: w_storm, w_maw, w_hook, w_bone, w_freeze, w_thorn, w_chest, SLOT, SLOT. Card "BLESS. CHAOS. FATE."
6. 64 to 68 s: s_run, cut to black at the jaws. Silence. Heavy impact, **UNBLESSED**, nothing else on the card.

## Next step
Film the takes above one after the other, write `cut.mjs` (edit list, HUD over picture, sound mix without music, title, sheet), then `trailer-v1.mp4`.
`trailer-rough.mp4` in the media folder is only the nine finished films joined: no fights with the great ones, no title, sound not mixed.
