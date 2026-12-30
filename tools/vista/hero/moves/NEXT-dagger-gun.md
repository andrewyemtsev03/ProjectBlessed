# Specials: where it stands (Sten, 31 Dec 2026)

Finished and in the game, two presses each, never a third: sword + gun, sword + sword, sword + dagger, dagger + gun. What each does: README.md here, "Specials".

- **dagger, then gun: `gun_gut`.** Poses in `combo-keys.mjs`, numbers in MOVES, `guts()` for the shot. It uses the gun's own fire, so another gun brings its own. The soot mark of this one shot is aged as it is made, so it is gone in about a second and a half; the plain shot's mark is untouched.
- **gun, then dagger: `dagger_flood`.** `passes()` remembers whom he goes by, `opens()` strikes them together, `wounds()` draws it.
- Colours: both go through `elementOf`, `burns`, `glow` and `steel`. Nothing in them names Chaos.
- Nothing is laid on the ground (no `scorch`) and there is no `thud` cloud: by day on Low that is a flat white blob.
- The two pairs are added to NEXT on a line of their own (`Object.assign`), so that two agents editing the lines beside it do not collide. Fold it in when that is over.

Not made yet: dagger + dagger, and all with the torch (they still use `_in` and `_out`); shield when it exists.
Steps for a pair: keys, `node make.mjs --combo`, MOVES, NEXT, `stirs()`, names in `combo-real.mjs`, list in `combo-boss.mjs`; then look, check, off, real, boss. Look at it on Low by day too: `combo-look.mjs <folder> dagger+pistol --hard --tier Low --query "time=16.4&rate=0"`.
Open: frame rate of the specials was never measured on a quiet card; nobody has heard the sounds.
