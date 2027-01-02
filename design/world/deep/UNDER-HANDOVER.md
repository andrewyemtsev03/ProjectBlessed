# The second ground under world.html: handover (Agent 154, 2 Jan 2027)

**State: nothing is built.** Only reading was done before the stop; no code file is changed. Everything below is a design out of reading the code, none of it tried in the game.

## To settle first: which dungeon begins at the Last Step

The job says the Carvers' Deep begins at the Last Step of the Drowned Steps. In BUILD.md and stretches.json that mouth is the **Black Breath** (stretch `swallow`, from [-1632,1330] at .5 m down to [-1575,1366] at -19 m, view 225). The Carvers' Deep begins with `dry_stair` on the east shore, [-488,1668] at 18 m. The grey trial's geometry (`game/vista/js/deep/`, BREATH) is the Black Breath's too. Planned choice: build `swallow` at the Last Step, and keep the mechanism general, so that `dry_stair` is a second entry in the same list.

## The mechanism chosen

One level, `up` or `down`, in a new `js/wild/under.js` (rules, doors, stretches as data) and a new `gpu/wild/under.js` (what is drawn and what lights). It changes in one picture, while the rock over the door hides him; no cut, no fade.

- **Height and walking.** `js/steps-patch.js` shows the way: it wraps `land.ground, water, barred, under, hue` from outside. Under does the same, outermost, so after the Steps' patch has wrapped them. Below, `way`, `up`, `deep`, `shore` must not answer for the country either, and the page's `closed` in `main.js` must ask the stretch instead of dress and sets.
- **What is remembered.** At the change empty `Footing.net` and `todo` (`js/wild/footing.js`) and `land.rims`, `land.wets`.
- **What is drawn.** Below, hide the children of `world.solid` that belong to the country (ground, dressing, town, isle, hearth, falls) and skip `own.grow`'s plants and lawn, `own.water` (the Steps' sea hangs in it) and the sky. `grow` also wipes the G-buffer, so the wipe has to stay.
- **Light.** Below, the sun's colour and the sky's share go to nothing, and the stretch has its own lamps and ambient. `own.sun.list` and `probes.copy` must be given the stretch's ground instead of the squares and sets; `probes.jump()` at the change may show as a flicker: look at it.
- **Camera.** The Steps already turn the eye to 225, the same as `swallow`, so it need not turn at the door. `Eye.over` lifts the eye over whatever `land.ground` says is high; below it then asks the stretch by itself.
- **Packs.** `packs.step` must rest below, or creatures of the country stand on the stretch's ground.

## Next steps

1. Look at what stands over the Last Step (`laststep`, `hollow` in `assets/steps/things.json`) and whether it really hides him for three steps in the 225 view. **Not checked.** If it does not, a grey overhang is needed there, and that is Marlow's place: agree it.
2. Write the two files and hook them into `gpu/wild/main.js` with a few marked lines (agree them with Agent 186).
3. Grey `swallow` out of `js/deep/shapes.js`, along its points in stretches.json.
4. Its own heading in `js/wild/README.md`; look once, down and up; `node tools/check/check.mjs`; two stills.
