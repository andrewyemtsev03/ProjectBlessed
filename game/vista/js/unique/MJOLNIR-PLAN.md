# Mjolnir (id `mjolnir`)
`gpu-fight.html?enemy=dead&arsenal=1&hold=mjolnir`. The numbers are in `mjolnir.js` (HOLD, CHARGE, ARCS, THROW, BACK, SLAM, ENTRY), not here. Pictures: design/approved/weapon-mjolnir-{moves,look}.png.

Owner: the Norse hammer in one hand. Right click throws it, right click again calls it back to his open hand. A quick left click swings, with no lightning at all. Left held gathers lightning in three steps, and the blows after it carry it.

## Decided here
- A Unique, so it fills both slots, and is held in the right hand. The left one is empty: it calls.
- A button is a click until it has been down for HOLD seconds. Until then he only draws the swing back, so a click is never late.
- The left button while the hammer is away does nothing.
- Each step is worth CHARGE.blows blows. The strongest are spent first. A blow that meets nobody spends nothing, a throw and a return are one blow each, and a slam's ring belongs to its blow. It does not run out by itself; death and putting it away empty it.
- A roll or a wound while he fills it: the steps he had reached stay in it.
- Called while it still flies: it turns round as soon as it has arrived.
- Over a drop it stays in the air at the end of its way; against stone it stops there.
- It flies 7.6 m, so that it comes to rest inside the picture. With no lightning in it a cold light wanders over the iron itself out there, so that he finds it; a thin thread of static only while he calls it.
- As it leaves his hand it is 1.7 m before him already, and he has lunged. So the first test of the flight goes from where he stood as he clicked to where the hammer is (`throws`): nobody close to him is passed by. One body with several places to strike (`one`) is one enemy: one blow a flight.
- One pass of the throw kills an ordinary skeleton (THROW.damage). The stop per enemy stays under .06 s: bone-hits.js lifts anything longer to .15.
- A charged throw leaps from the flying hammer to those beside its way, not from body to body.
- A slam over a ledge lands on the last floor before it.
- It is drawn bigger than life and stouter than the file (`fit` in mjolnir.js, through grow.fit in js/held.js): the head 1.42 all ways, the neck drawn together (NECK), the haft thicker, least in his fist (GRIP). On top of that 1.5 flying (FLY), 1.4 lying (BIG).
- The forks: black, dull blue, blue-white, white with arcs off the striking faces (GLOW and ARC in mjolnir-fx.js). With nothing in it they answer faintly only from the call to the catch.
- The painting of the iron is neutral grey; lanterns made bronze of it. `cools` turns its tint by how much lantern light there is (IRON, LANTERN).
- It comes back in at most BACK.most seconds from any distance, and strikes whoever stands in between.

## Files
- `mjolnir.js` rules, flight, filling. `mjolnir-fx.js` lightning, spinning steel, wake, glow. `gpu/wgsl/mjolnir-bolt.wgsl`, `mjolnir-steel.wgsl` (the hammer drawn once per place it was at while the shutter stood open, and the light on the resting iron).
- How a bolt is made: a white core, a tight blue-white sheath, and wide soft lit air round it (kinds 0, 3 and 4 in the shader; 2 is the light round the head). It strikes 2-3 times within its 0.1-0.2 s, each time torn anew, never sliding; the flash lamp flickers with it. Width, forks and number grow with the stage: 1 is one clean bolt, 3 is violent. The beads left in the air are gone after a few pictures.
- `assets/weapons/mjolnir/moves.json` his clips, from `tools/vista/weapons/mjolnir/clips.mjs`. `mjolnir.glb`: the model maker's (`tools/vista/weapons/mjolnir/model/`). Do not run `standin.mjs`, it writes the old stand-in over it.
- `snd/mjolnir/` from `sounds.py`: recordings of the project and noise.
- Icon: design/mjolnir/item.png, through tools/vista/ui/items.mjs.
- Shared, a line each: js/unique/arsenal.js, js/inventory-fight.js, js/item-rarity.js, js/item-cards.js, js/ui-inventory.js, assets/ui/items/index.js, tools/vista/ui/items.mjs, snd/CREDITS.md.

## What the model has to be
Origin in the fist, handle along +Y, the two striking faces to -X and +X, the middle of the head .335 m up (.35 after `fit` in mjolnir.js, COM and HEAD count on it). The forked channels: either a material whose name has channel, glow, fork, rune or emis in it, or an emissive map on the one material. Black by themselves: `burns` in mjolnir-fx.js fills them.

## Tools (tools/vista/weapons/mjolnir/)
`test.mjs` every move with real mouse buttons (`without`: nothing of it without the flag); `boss.mjs scorpion|door`; `near.mjs [dead|runner|flyer|stalker]` whoever stands close before him is met by the throw; `cost.mjs --tier Medium|High` frame time, refuses while the card is busy; `look.mjs`, `film.mjs` pictures from the game's camera; `bolts.mjs <folder> --stage 1..3 --enemy dead|pack|scorpion|lady --tier High|Medium` the lightning of every move, picture by picture; `card.mjs` the card.
