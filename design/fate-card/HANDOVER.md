# Fate card: handover (Agent 161)

**Done and proven.** Three looks for the card of a Fate Mythic in `game/vista/js/card-element.js`, behind `?fatecard=fire|thread|embers` (while running: `CARDFX.fate='fire'`). Without the flag the old look stays; Chaos, Bless and the old Fate were compared with the version before and are pixel-identical. Passed on the final code: card-element (marks, quiet, fates), item-rarity, gun-cards, inventory rules, inventory-ui (serpent, sizes, narrow, bag), loot-reveal (runs, sizes), check.mjs. For the owner: `fate-card-sheet.jpg`, `fire.mp4`, `thread.mp4`, `embers.mp4`, `*-full.jpg` in this folder.

**Half done.** Nothing in the code. Not measured: speed (the graphics card was busy). Waiting for the owner's pick.

**Exact next step.** Show the owner the sheet and films. Then in `card-element.js` make the pick the default for Fate and delete the other two, the old `fate()` with its threads, the `?fatecard` flag, `tools/vista/fight/fate-card.mjs`, and the comparison in the `fates` part of `card-element.mjs`. Then run `node tools/vista/fight/card-element.mjs speed` on a quiet card, and compare the colours (CREAM, MILK, ROSE, MOSS) with the gun's rebuilt pale fire.
