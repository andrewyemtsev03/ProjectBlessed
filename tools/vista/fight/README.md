# The fight in the Vista

`cd game && npx --yes http-server . -p 8123 -c-1`, then http://127.0.0.1:8123/vista/fight.html
Six enemies so far: `?enemy=bellwraith` (as without it), `?enemy=wheel`, the Broken Wheel, `?enemy=crow`, the Scythecrow, `?enemy=door`, the Last Door, `?enemy=hand`, the Bottled Hand, and, only on `gpu-fight.html`, `?enemy=lady`, Our Lady of the Fallen Window; the same choice stands on the page until he wakes, and again after a victory.
WASD move, space roll. Left click strikes with what is in his left hand, right click with what is in his right (hold to go on); he begins with the torch and the longsword. Q takes up with the left hand, E with the right (a full hand changes with what lies there), held down they lay down. X is the quality (it was Q), R rise or fight again, P pause. `?speed=` how fast the hero runs in metres a second (4.6; his roll and lunge follow, their timing does not), `?foe=` how tall the Bellwraith is in metres (2.4), `?standins` plays it without hero.js and bellwraith.js, `?place=` picks the older place.
When he is dead his bell stays on the ground. Strike it: it rings, hops and rolls, for as long as you like; it cannot leave the stone. Knocked over the edge he fights for his footing, goes over backwards (Greta's `teeter` and `fall`), and his bell strikes the rock twice on the way down; that bell is gone.

| File in `game/vista/` | |
|---|---|
| `fight.html` | the page. Its import map hands main.js the fight's place and hero; no other file is changed |
| `js/fight.js` | hero, blade, ground, clock; asks the enemy only through `fight-foe.js` |
| `js/fight-arms.js` | the weapons in these fights: with what he begins, what lies where, Q and E, the two hands on the glass. The weapons themselves are Wren's `weapons.js`, `weapons-fight.js`, `weapons.json` (`tools/vista/weapons/README.md`) |
| `js/fight-foes.js`, `js/fight-foe.js` | the list of enemies; what an enemy is (the interface, written out at the top) |
| `js/fight-bellwraith.js` | everything of the Bellwraith: rules, mind, bell, ring, sounds, stand-in |
| `js/fight-wheel.js`, `snd/fight/wheel/` | everything of the Broken Wheel |
| `js/fight-crow.js`, `snd/fight/crow/` | everything of the Scythecrow |
| `js/fight-door.js`, `snd/fight/door/` | everything of the Last Door (his beam in the air is drawn by `js/lastdoor-light.js`) |
| `js/fight-hand.js`, `snd/fight/hand/` | everything of the Bottled Hand |
| `js/fight-lady.js`, `snd/fight/lady/` | everything of Our Lady: rules, mind, sounds, and the list of what she tells a renderer. `js/fight-lady-fx.js`: simple stand-ins for that on this page. `js/fight-choir.js`: the bare floor her rules are tested on without a crypt; no player is sent there |
| `js/fight-serpent.js` | everything of the Two-Headed Serpent (`gpu-fight.html?enemy=serpent` only): `RULES` and `MENU` at the top hold every number |
| `js/fight-show.js` | what the fight does to the place, as plain numbers, the same on every page: rings, warnings, snow, sparks, blade, lamps, chains, flames, camera (`Show`) |
| `js/fight-fx.js` | how the old WebGL page draws that: all GLSL of the fight, `class FX extends Show`. On the WebGPU page `gpu/fight-fx.js` stands in its place |
| `js/fight-cast.js` | place, hero, enemy and his size (`sized`: he moves in the size of his file and is drawn smaller, so iron still meets bronze and soles stone); the stand-ins; dresses the bare terrain with chains and lanterns |
| `js/fight-hud.js`, `js/fight-snd.js`, `snd/fight/`, `fonts/` | bars and words, sounds |

## One more enemy

One file `js/fight-<name>.js` and one line in `js/fight-foes.js`. The file exports `cast` (makes the body, gives back its lamps), `Mind extends Foe` (rules, and what he does to the place) and, if he has them, `enter`, `Sound`, `look`. Every hook of `Foe` can be left out. For one that seizes the hero: `F.seize(object)` hangs him at that object (`hero.carry`; the object has to be up to date before the hero is posed), then `grip(dt)` says each moment where the ground under him is, `{x,y,z,yaw}`; without an object `y` is his height; `null` lets go, `F.wound(dx,dz,{big,dmg})` throws him, over the edge too (test `held`).

## The weapons

Both pages load `fight-arms.js`, which loads `fight.js`, waits in its list `before` and calls `arm(F)` once, before `FIGHT.ready`. From then on every stroke is a weapon's; `window.ARMS` is what `arm` gave. The longsword's strokes are number for number what they were (`same.mjs check`). `strike()` and `SWING` in `fight.js` are only used by the stand-in hero (`?standins`), who can hold nothing.

**What lies where**: `LIE` in `fight-arms.js`, or the place says it itself: `place.arms={small:[[x,z,yaw],[x,z,yaw]],big:[[x,z,yaw]]}`, small for the daggers, big for what takes both hands. A place that says nothing gets them round the spot where he comes back. Every weapon of `weapons.json` with `"hands":"two"` lies at the next `big` spot by itself. What he holds and what he laid down stay as they are when he falls.

**Whom a stroke meets** is a list: `him.targets()` (`Foe`), one entry for one enemy, `{id,x,y,z,r,h,open,hp,hurt(blow),burn(dmg)}`. A stroke meets each `id` once, a wide cut meets everybody in its way, and he leans toward the best of them. A pack only has to give one entry for each of its members (test `many`).

**What an enemy is asked**: nothing new for a blow: `suffer(blow)` of `Foe` calls his `hurt` and `cut`. A stroke counts for `weight` towards a stagger instead of for one (`f.poise`). Fire goes through `afire(dmg)`: never the last point of him, never past the end of one of the Lady's phases, nothing while he sleeps or she changes; if it brings his second half, `enrage()` runs as after a blow. An enemy with a `fury` getter puts what he does in that moment into `enrage()`.

`node numbers.mjs pairs [enemies]`: how long the same careful player needs with each pair.

Both buttons at once are the move of what he holds, and the relics work (`skills()` of `weapons-skills.js`, called in `fight-arms.js`); a test gives him one with `ARMS.skills.carry(name)`. A caught blow opens the enemy it came from: `F.wound(x,z,{..,from:id})` says who that was, without it it is `enemy`, the one there is; a pack has to say it. Targets are plain objects, new ones each time. `node test.mjs <enemy>-parry`: caught, shown, answered, and both relics.

**Relics.** Every relic of `weapons.json` lies on the ground once, a good step from the weapons. G takes up the one at his feet and lays the one he had in its place, F uses it; with shift the two keys are the page's own (frames a second, what the card takes). The mark over his hands shows its name, a line that fills and the seconds. He begins with none, keeps it when he falls, and it is ready when he stands up. No relic is named in the code: name, waiting, what it does and what it looks like (`body`: a `model`, or a stand-in told in numbers, see `js/relic-bodies.js`) are its entry in `weapons.json`, and a new entry lies there without another line. Where: `place.relics`, `[[x,z,yaw],..]`, in the order of the data, beside `place.arms`; a place that says nothing (or too few) gets spots behind the one where he comes back. In code: `class Bearing` in `fight-arms.js`, `ARMS.bears`. Tests: `<enemy>-relic`, `relic-close` (a weapon and a relic on one spot, and the names), `names` (the row of enemies and the name over the bar are never there together).

**Names on the ground.** Only what Q, E or G would take up now has a name; everything else shows itself. A name stands beside its thing and covers no thing, no other name, not him and not his hands (`Wielding.stand`, `room`).

**The sound of the weapons** (`weapons-fight.js`, recordings in `snd/fight/weapon/`, list in `snd/fight/WIRING.md`). The enemy still says "struck" with his own sound; while a blow lands (`this.meets`) it turns into weapon + `bell`, `wood` or `glass` (`MET`). A new enemy of one of these materials needs nothing if he plays one of the sounds in `MET`; a mark that is made of something else than the enemy says `made`. A caught blow: `turned`. Tests: `<enemy>-blows`, `<enemy>-level`.

**Glass that breaks** (`js/fight-glass.js`, `FIGHT.glass`): only where the place counts its vessels and the renderer can smash them (`world.own.item`), today the glassworks. The Door's walk, kick, stamp, slam and fall, the hero's blades, his roll, his body when he is thrown, a relic's step and ring, the gout of fire. A struck vessel leaves its jagged foot, which still takes half its room; whoever goes right through leaves only splinters. `smash(i,by,[x,z],hard,through)` for anything new, `down` what is broken. The way and the map (`arena.sol`, `arena.g`) follow; `F.reset` puts everything back. Each is noted: `{k:'glass',i,by,kind}`. Test: `door-glass`.

**What still knows exactly one enemy** (for the pack; whom a stroke, a lean and a fire meet is a list already, and the camera asks nobody):

| Where | What |
|---|---|
| `fight.js` constructor, `reset`, `step` | one `him`, one `foe` (`stage.enemy`), one state `f`; one `him.reset()` and one `him.step()` a moment |
| `fight.js` `act`, `go`, `E` | play a clip on the one body, set the one state |
| `fight.js` `hero1`, the line with `him.shove` | he bumps into `f` alone |
| `fight.js` `step`, `rise`, `wound` | victory is one `over`, `f.dead`, one set of `words`; `wound` does not know who struck. `safe` (1.15 s after a wound) holds against everybody, `byRing` is one flag for all |
| `fight.js` `hud.step`, `covered`, `fight-hud.js` | one bar, one name, one `crown()` |
| `fight.js` `seize`, `grip`, `tow` | one who holds or drags him |
| `fight.js` `begin`, `strike` | the old sword, only for `?standins`; `him.thing()` and `him.struck()`, the one fallen bell |
| `weapons-fight.js` `begin` | leans toward `F.f` as well while `him.solid()`; a pack answers `solid()` with false and gives its list in `targets()` |
| `fight-show.js` | one lane on the ground (`mark`), one `band`, one `eye`; one `him.show()`, `him.lamps()` and `him.bulk()` (its `parts` is a list already) |
| `fight-cast.js`, `gpu/fight-fx.js` | `stage.enemy` is one body: `sized`, `w.bends(stage.enemy)`, `w.foe=stage.enemy.root` |
| `bots.js` | the players look at `F.f` |

## Heavy blows

`F.wound(dx,dz,{big,dmg,as})`: `as` says how the hero takes it, and is only the picture. `flung`: `knocked_flying` 1.8 times as fast, `land_hard` and `rise` 1.25 times (the Wheel's rush, the Last Door's leaves and stamp). `crushed`: 1.7 times. `thrown`: out of a grip, by itself. Without it: a stagger. The rules are the painted game's in every case: he slides for .3 s (12 m/s and 1.7 m after a rush), may roll after .20, strike after .30 and walk after .42 s. As long as no key is pressed the clips go on (2.6 s after a rush) and he gets up by himself; the first step, roll or blow takes him out of them.

`F.tow=[dx,dz,yaw]`, set by an enemy in each moment he drags the hero: `pulled`, facing `yaw`.

## What holds in every fight

**The rule: a fight the hero stays in never heals the enemy, one he leaves starts over.** It stands in `fight-foe.js` and follows the owner's wish for fights one can leave, as in an open world. In a place without a fence (`place.verge`, the Scythecrow's field) an enemy whom the hero has run far away from gives up, goes home and is whole again (`node test.mjs crow-leave`). Everywhere else there is no way out, and a fight that has begun goes on for as long as the hero lives: nobody sleeps, nobody heals, whatever height he goes to. The Bellwraith, the Wheel, the Scythecrow and the Hand come after him, over the bridge, down the stairs, to the end of the road. The Last Door does not follow: after 4 s without anybody before him he steps back under the arch, awake and with his wounds, and bars it. Only when the hero has fallen do they go home whole.

**The camera** (`Show.camera`, `fight-show.js`; the owner's word): the hero stands in the middle of the picture, always, in every fight, thrown, dead or victorious. It never leans to an enemy, a fallen bell or an edge, never looks ahead, never turns, opens or comes nearer by itself. A place has one angle, distance and lens of its own (`place.camera.game`: `yaw pitch dist fov lift`; `shift` and `ahead` are not listened to in a fight), the wheel is the player's. It goes with him so softly that he is never more than 5 pixels (of a picture 1080 high) off the middle: `EYE`. Into the crevasse it falls with him for six metres and then lets him go. No enemy has a say in it.

**The shaking** is laid on in the same place and nowhere else: whoever wants some calls `fx.jolt(x,z,k)` or raises `fx.cam.shake` / `fx.cam.fv`. Key B turns all of it off (`SHAKE`), the corner says so, the next visit remembers it (`vista-shake`), `?shake=0` or `1` goes before that.

**An enemy's bar gives way to his face.** Up in the picture he can stand behind his own health bar. `crown()` of `Foe` says where his face and shoulders are (`{x,z,top,low,r}`, metres); where they meet the bar (`covered()` in `fight.js`) it goes down to a shadow of itself (.16) and comes back once he is clear of it. Never moved, so it is always in its place. Tests `<name>-bar`.

**No enemy is outlined or lit by the fight**: only his own lamps, the flash of a blow and the lamps of the place fall on him.

An enemy says with `see` in `bulk()` how far he opens as soon as any part of him comes between the eye and the hero.

**Nothing solid lets him through.** `Arena.keep(p,r,was)` in `fight.js` keeps a body out of round things (`sol`) and out of walls and chests with four sides (`box`), and never lets it come further into anything than it was: a hand's breadth (`TIGHT`) between two things that stand close, no more. It holds for walking, rolls, throws and pushes alike; the relic's step asks its own `ground()`. A place only has to list its walls in `solids`. Edges are asked before it (`leaves`), so the bridge stays open. Tests `<bell|wheel|crow|door|hand|lady|pack|serpent>-walls` (some hundred spots along everything that stands there, two rolls, the ember step and a throw at each), `<door|pack|crow>-open` (every gate stays a gate).

**She opens round him.** `bulk()` of an enemy may give a part `far`: how many metres before the hero it still counts (five without it); the Lady with her head held up needs eight. Her glass is laid on after everything else, so `skirt.wgsl` clears it by the same measure as the material does (`uSee.y`), and `lady.wgsl` the glow between him and the eye. Test `lady-gaze-seen` counts him in the finished picture.

**Words.** `--ink` (a dark rim) and `--soot` (a stain without an edge) in `fight-hud.js` make every word readable on noon sand; whatever new words come take `text-shadow:var(--ink)`. Tests `pack-words`, `door-words` (4.5 to 1 at least). The row of names never breaks one: `door-row`. R pressed too early waits until it can be obeyed: `pack-again`.

Hero and enemies: `node test.mjs <bell|wheel|crow|door|hand|lady>-stay -view -seen -bar` (in `faults.mjs`). `<crow|door|hand>-room` asks in his own closed room on the WebGPU page what `-place` and `-kill` ask at the shrine on the old one. For decisions about length and danger: `node numbers.mjs <enemy>` (a careful win at 1, 1.5 and 2 times his health) and `node numbers.mjs edge` (how often each blow throws him off the bridge).

## The Broken Wheel

Rules and times are the painted game's (`WHEEL` in `brokenwheel.js`). Added for this place: a post, the brazier or the cliff stops him in the rush and he topples, as every wall does in the painted game. The edge of the stone is such a wall while he has more than half his health; below that he no longer sees it, and a rush over it is his end. Where he has no room to swing round (the bridge) he brakes and turns on the spot. He climbs ledges up to .3 m and goes round higher ones; should he hang anywhere for a second and a half he is lifted along his way (note `jams`). While he hunts his iron is cold; red studs and a lane on the ground (`fx.mark`, .68 m to each side, as wide as he strikes) mean he is about to come. The killing stroke throws him, and that may be over the edge as well. His rush knocks the hero over it just the same.

## The Scythecrow

Rules and times are the painted game's (`CROW` in `crow.js`): 820 health, drill 1 s, turn .66 s, steel between 1.42 and 2.85 m and nothing inside, stuck 1.5 s and half as much damage again; below half .9, .65 and .6 s, and every other turn is followed by a leap. The two pale lines on the stone (`fx.band`) lie at exactly 1.42 and 2.85 m. As in the painted game the hero has a girth of .3, so his middle is cut from 1.35 to 2.97 m.

Added for this place. He stands on one point, so he only ever sets it down on firm stone with half a metre around it: he never leaps or hops over the edge, and nothing can push him off while he lives. The edge is the hero's danger: the cut throws him, and that may be over it, and so may his own roll. The killing stroke throws the Scythecrow (more gently than in the painted game, 9/9 instead of 19/11, or he would always end in the crevasse); if his middle comes down with less than half a metre of stone around it he slides over the lip and burns on his way down. On the narrow bridge he looks for a landing place up to 60 times instead of 14, or he would hop on the spot every third time. The first drill of a fight is never a lie.

## The Last Door

Rules and times are the painted game's (`DOOR` in `lastdoor.js`, `door.js` on `origin/feature/enemies-polish`): 1,900 health; asleep until somebody strikes him; the pull takes whoever stands in a lane 5.2 m long and 1.36 m wide into a crush for 45; either leaf kicks its own side for 26, up to 2.35 m; the stamp hits for 24 within 3.1 m; the beam sweeps 6.65 m far for 36. Open (`open` above .4) a blow counts half as much again, and fifteen blows without a pause of 2.6 s tear him open for 3.6 s, then not again for 13 s. Below half he kicks three times instead of twice and the beam comes back the way it went, and can hit twice. A kick marks its half of the floor from its first moment and light runs up the leaf that will go out; the side of the kick after it shows while he still sets his foot down, .4 s before it begins. The clock of the rules is the clock of his clips (`ct`).

Ways out. Pull: step out of the lane while he draws breath, walk or roll sideways while it drags you, or roll as he shuts; running away from it does not help. Kick: the other side, or a roll. Stamp: out of the circle, or a roll as it lands. Beam: his flanks, his back, or a roll through it, below half his health twice.

Decided for this place. He sleeps before the shrine's arch and passes for its door. His painted leash of 7.5 m ends on the first stones of the bridge, so he holds the landing and the shrine's end of the bridge; his light reaches 6.65 m further. The beam goes through posts, as it goes through everything in the painted game: they spit sparks and are scorched, but are no shelter. The rule ends at 6.65 m; past the edge of the stone the picture of the beam goes on until it meets rock. The draught never drags the hero over the edge (his feet catch at the rim, as when he walks), but whatever throws him can. The hero does not walk through him. When the crevasse lies between them and he is too far off for his light, he walks round it. Killed, he looks for stone that holds all four metres of him: backwards if there is room (as painted), else on his face, staggering round by up to 1.2 rad; at the brink, where there is none, he goes over it. He never comes down on the hero: he falls where the hero has a way out from under him, the shorter the better, and goes over the other way if the hero walks to where there is none (on the bridge, which is hardly wider than he is). Whoever still stands there is driven out by the wind of the fall, on foot and round whatever is in the way, before he is down; until he is ash his foot is as solid as it was. While he is open his bar burns and a wide soft lamp stands for the light that comes back from snow and rock.

New for a renderer: `fx.mark(q)` (the lane or the sector of the next blow on the stone, plain numbers, written out above it; `k`: how strong, 1 if nothing is said), `lightOf('door')` in `fight-fx.js` (gives back `(world,body)=>({step(dt)})`, draws the beam, the seam and the scar from `body.beam` and `body.spill`), `hud.burn(k)`, and three lamps from `cast` (his two, and `DAY`).

## The Bottled Hand

Rules and times are the painted game's (`HAND` in `fight-hand.js`, `hand.js` on `origin/feature/enemies-polish`): 520 health; asleep until you are within 9.5 m; five taps in .9 s while the eye follows you, shut .14 s, in the air .34 s, and it comes down at the last place it saw you. Within a metre of that: 10 for the bite, held .62 s, thrown for 16. Nobody there: stuck for 1.1 s, half as much damage again. Below half its health the taps take .84 of the time, and it leaps a second time (five taps in .42 s) before it is stuck.

Way out: stand still until the eye shuts, then go. Walking (4.6 m/s here, 6.1 in the painted game) you must be off within a fifth of a second of the blink; a roll still works until about .45 s. Moving during the taps does not help, unless you are still moving when it shuts.

What tells you, none of it the hand itself: its light on the stone where it will come down, exactly as wide as its reach (`fx.eye`), one claw more with every tap; each tap a crack, a ring of light running to you and snow jumping at your feet; when the eye shuts all the green in the place goes out and the spot is burned in. The spot is where it will really land: if something stands in the way it is shown short of you.

Decided for this place. It throws you the way it leapt, never aims for the edge and never turns toward it, but does not mind it either: with your back to the drop and less than about 1.8 m of stone behind you, you go over. Itself it cannot leap off, since you stood where it lands; at the brink its nails close over the lip, and its spring backwards ends where the stone ends. Only the killing stroke can send it down, when there is no stone the way it is thrown. Posts, fire and rock hide you: it leaps at where it last saw you. Its leap goes down and up steps of less than 1.3 m, as far as it can see you at all. The killing stroke throws it a man's length, not the painted field's fifteen metres, so that bottle, puddle and eye stay in the picture.

New for a renderer (plain numbers in `SIGNS`, `fight-show.js`, all drawn in `BLAST`, `fight-fx.js`, like the other marks): `fx.eye({x,y,z,R,beats,shut,face}|null)` `uEye` `uEyeK`; `fx.pulse(x,y,z,R,k)` `uPulse[2]` `uPulseK`; `fx.split(x,y,z)` `uSplit`, cracked stone for nine seconds. The green lamp is an ordinary lamp of the world (`fight:'foe'`, with shadow); its strength is set every frame in `Mind.lamps`, and the puddle carries it after the bottle breaks. No other new call.

## Our Lady of the Fallen Window

**On the page** since her crypt stands. `gpu-fight.html` puts `js/place-choir.js`, the lit Sunken Crypt Choir, in the place of `js/fight-choir.js` (its import map). `fight.html` cannot draw it, so she is not offered there and `?enemy=lady` brings the Bellwraith; the tests still call her onto the bare floor of that page (`window.__fight='lady'`, `lib.mjs`).

Rules and times are the painted game's; the numbers live once, in `RULES` and `ARENA` of Greta's `js/lady.js`. 3,600 health in three phases, and no blow skips one. Turn 22 within 3.8 m; charge 24 at 17 m/s (1, 2, 3 in a row by phase); tears 15 and the pool 4 every .4 s; panes 12; glance 16; waltz 15 a beat; the glass of a phase's end 14 within 5 m; her look 5 every .25 s for 3.6 s (4.6 in the second phase), wherever no pillar stands between. A pillar falls after 6.2 s of her look on whoever hides behind it, never the last one. Charge or waltz into a pillar: 3.3 s, half as much harm again.

**The place is a parameter.** `measure(place.anchors, place.edge, place.spots)` in `fight-lady.js` reads everything out of `assets/choir/anchors.json` as Bram wrote it: middle, her home, the ring of slabs (a pillar only ever comes up through one, every 20 degrees), how far the water goes and so how far a shadow has to reach, the stair he comes in by and where he comes back. What a place has to give: `anchors`, `under:()=>'water'`, `hear:{place:'choir',room}`, `camera.game` as in the anchors. Then `place` in her line is the only thing to change. Before that, `FIGHT_PLACE=<file>` puts any place module under her in all the tools here; this is how she was tried in Bram's bare crypt.

Different from the painted game, for the owner's rule that no fight resets while the hero lives: walking 21 m away no longer sends her home whole, and neither does the stair (up to 3 m of height do not matter to her).

Under water: roll, fall, slide, getting up are Odile's recordings (`ear.tell('splash',..)`), steps too; `fight-snd.js` keeps its own still wherever `place.under` says `water`, and sends every sound of the fight into that place's own echo.

Her light and the shadows: the lamp in her face is let down while she looks (`lamps`, `lampY`) until each pillar's shadow reaches as far as it keeps him safe. A pillar 3.3 m high would else leave him standing in light that does not burn.

Tools here, all headless and muted, all from this folder (`npm i` in `tools/vista` once):
`node test.mjs [names]` bots play and the rules are checked. `node film.mjs [names]` films and sheets of stills. `node same.mjs save|check` plays the Bellwraith with the same dice in an older copy and in this one and compares every event and step. `node perf.mjs` cost per pass (`--q enemy=lady`: her look, then the last phase; `--q enemy=wheel` for the rush, `--q enemy=crow` for his turns, `--q enemy=door` for the beam, `--q enemy=hand` for leap and grab; it also says how busy the card was with other programs). `node look.mjs --name x --run "js"` one picture. `FIGHT_PAGE=gpu-fight.html` runs any of them on the WebGPU page. `FIGHT_OUT` is where pictures go, `FIGHT_OVER=<another copy>/game` plays this copy's fight in that copy's place, with its hero and Bellwraith (without them two stand-ins fight). Only one test browser runs at a time on the machine: a second run waits for the first (`browser.lock`). `FIGHT_GAME=<a copy>/game` plays that whole copy as it is, to compare before and after. `node sight.mjs hide|read|burn|behind` measures what the player can see: how much of the hero is left wherever he can stand, how far the Bellwraith's outline is from what lies behind it, how much of a toll is white, and the hero behind the Bellwraith. The films in `shots/` show the present state (2026-12-27; `fight-run` the hero's run, `fight-bell` the fallen bell, `fight-topple` his fall into the crevasse; `fight-wheel-*` the Broken Wheel, `fight-crow-*` the Scythecrow: inside and outside the band, feint, stuck, kill, over the edge; `fight-door-*` the Last Door: every attack, ways out, open, fury, kill, over the edge); `shots/size-*.jpg`: 2.3, 2.4, 2.5 and 2.945 m beside the hero; `shots/before-after-*.jpg`: left before, right now.

`game/vista/js/fight-look.js` holds the numbers and the arithmetic of what the player should see (ember, cut-away, toll) without any renderer in it. The WebGL half is in `fight-fx.js`: `seeThrough`, `prime`, `BLAST`, `Grains`, `Edge`.

**What a renderer brings.** The file that stands for `js/fight-fx.js` exports `FX` (extends `Show`), `heights(world)` (gives `{N,h}`: how high everything stands seen from above, N x N over `world.bounds`, first row the farthest; read once by `Arena`), `seeThrough`, `prime`, `ready` and `lightOf`. `Show` asks its FX for four things: `draws(f)` once, makes `this.g` (the grains: `puff bit clear step`) and `this.edge` (a `Blade`, or one that extends it: `P`, `A`, `on`); `sway(vx,vz)`, a push to the torch; `burn()` every frame, where `this.flames` (`lx lz low hot`, one for each of `place.fires`) and `this.brand` (`low hot seen`, the torch) go onto what is drawn. What its shaders read stands in `SIGNS`, `SEE` and `SKIN` of `fight-show.js`. Whoever wants to push a flame calls `fx.shove(flame|'torch',vx,vz,p)`; `fx.flames` and `fx.torchAt()` say where they are. No enemy file knows a renderer's cards or uniforms of fire any more.

`-seen` runs on both pages: `await LEFT()` in `bots.js` counts the hero in the picture of whichever renderer is there (`HIS`: how many pixels he has without the enemy).

## The Two-Headed Serpent

`gpu-fight.html?enemy=serpent`. She moves by `serpent.js` and `serpent-hunt.js`; `fight-serpent.js` decides what she does and what hurts. Where fog, fire and steam are it asks `serpent-air.js`, her voice is `serpent-sound.js`. A bite can be parried, and that head lies there for the longer. Cross the fire ring and she wakes; nothing hurts until the waking and a short rest are over. Strike the heads while they lie. **Each head has its own bar, and both must be emptied.** A head at nothing is dead for good: blows do nothing to it, it strikes no more, never gets up, and the other drags it along, furious (`fury`: her tempo from then on). The other at nothing as well and she dies. When either head falls below .45 of its life (`turn`) the second half begins (`second()`): both heads rear and scream, steam bursts out of her all along, for 2.3 s nothing hurts, then both breaths cross. Burning ground hurts only where flames are drawn (`flames()`): never on the bare earth of the ring, in the wheat only where the jet struck or her burning end lay (`catches()`), until the straw there is some .4 gone. Heads that wait stay low while they would hang between the eye and him, and a breath that hides him for .4 s breaks off (`view()`); the camera does nothing about it. Dead or alive, she pushes him out before she lies on him (`outside()`). Run 46 m and she lets go, goes home and is whole when she sleeps; as long as he stays she never heals. Who only runs and does not strike for six seconds wants out (`mercy`): she loses her breath, lies still for eight seconds or until he strikes, and he can roll over her back, or push against her and climb it. In the wheat the same after ten seconds.
`node serpent.mjs [wake bite slam breath steam sweep loop spent dead onehome second death flames eye lost shove flee trapped leave over away arms parry moves heard fights] [--n 12]` checks the rules with the bots of `serpent-bot.js`; `node serpent-look.mjs [names]` takes stills; `node serpent-loud.mjs [seconds]` measures how loud she, the field and the weapons are together.
