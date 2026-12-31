# Two swords, hand after hand: where it stands (31 Dec 2026)

**Do not merge yet**: nobody has looked at it in a picture, and it changes what both buttons do in the dagger chain the owner is trying.

Done, and proven without a browser (`WEAPON=longsword node flow-check.mjs`: all 1476 cases and the rules of `end` clean, no foot slides)
- Clips `hew_fall`, `hew_rise`, `hew_wide`, `hew_cleave` (4th), `hew_fell` (8th and every 4th after) in `combo-keys.mjs`, baked into `combo.json`. No other clip changed.
- `js/hero-flow.js`: `FLOWS.sword` beside `FLOWS.dagger`; `row` says which clip comes when, `own` overrides numbers of `FLOW` for that type.
- Harm a second, plain blows of one hand / chain 2.2 s / chain 8 s: 70 / 105 / 115 on one who stands still. A proposal, the owner decides.

Written, only the rule itself checked (`flow-check.mjs end`)
- Both buttons within .05 s in a running chain, daggers too: the flourish comes at once, x1.3 (`FLOW.together`, `FLOW.call`), and the chain is spent; the next click is a plain blow. `calls` in `js/hero-combo.js`.

Not done, in this order
1. LOOK: `flow-film.mjs <folder> dead --weapon longsword`, then `serpent`, then `--join` (its sheet still has the daggers' names and title). Judge the poses, trails, the snow of the cleave and the fell, the hot edge on a long blade.
2. `flow-check.mjs` whole for `WEAPON=dagger` again (the both-buttons rule is new), and its `end`.
3. `flow-real.mjs`: give it the weapon; its case "both together in a chain" still expects two links. `flow-boss.mjs`: give it the weapon.
4. `combo-order.mjs`, `combo-set.mjs`, `combo-boss.mjs` still list `sword_wheel` / "two swords", which two swords no longer reach.
5. The gaps of the dagger job: `combo-real.mjs --left longsword`, `torch`, `pistol`, and `combo-boss.mjs` for the mixed specials.
6. `off.mjs` against an untouched copy, `tools/check/check.mjs`, README rows, film and sheet for the owner.
