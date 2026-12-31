# The shrine on WebGPU

This is **the** renderer of the game (decided in `design/VISION.md`). `game/vista/gpu.html` is the shrine on it, `gpu-fight.html` the fights, `gpu-view.html` the enemies one by one. The WebGL pages (`index.html`, `fight.html`) stay playable until everything runs here. Needs a browser with WebGPU (current Chrome or Edge, Safari 26), from localhost or https; anything else gets a message in plain words. Keys as in the old version. `?tier=low|medium|high`, `?view=bridge` (names in `js/place-shrine.js`), `?shot` hides the panel, `?dpr=1`, `?live` ignores the baked file. G shows what each pass costs.

## The clock

How dark it is follows a clock in the game, `world.clock` (`clock.js`; also `VISTA.clock`). It is plain data, nothing of the renderer is in it, and rules may read and set it at any time:

| | |
|---|---|
| `hours` | 0 to 24, 22.5 is half past ten at night. This is the approved picture (`design/approved/vista-lighting-storm-night.png`) and where a first visit starts |
| `rate` | minutes of the game for one real second. .7: from dusk at 17:00 to first light at 7:36 in 21 real minutes |
| `paused`, `pause(yes)` | time stands still; `pause()` changes over |
| `set(h)`, `step(n)` | at once; or n hours on or back, gliding there within about a second |
| `on(h, fn)` | calls `fn(clock)` whenever the running clock passes that hour; gives back a function that takes the call away |
| `dark`, `name`, `text` | 0 to 1 (1 at three at night), "the deepest hour", "03:00" |
| `day`, `haste` | between 8:30 and 16:15 time runs six times as fast, so nobody waits for the night. `haste=1` makes it even |

Keys on all three pages: **N** an hour on, **Shift+N** back, **T** stops time and lets it go on. Address: `?time=22.5`, `?rate=0` (the old `?dark=1..5` still works: an hour of that darkness, standing still). The hour is remembered between visits, unless the address gave it. The tools open the page with the clock standing at half past ten (`lib.mjs`), so that pictures can be compared; `keys.mjs`, `fight-perf.mjs` and `quiet.mjs` let it run as for a player.

**The look at each hour** is one line in `look.js` (`HOURS`): how many times the approved picture's moon, sky, fog, snow in the air, exposure, how early the film falls to black, firelight, how far the air carries it. `hours.js` lays one smooth curve through the lines, round the clock, and writes the result once a frame into numbers the shaders read anyway, so it costs the card nothing. It never gets sunny: by day it is the same storm, grey and full of snow. The later the darker, and the darker the stronger the fires.

**Moon and shadows** wander with the hour (`MOON` in `look.js`: up at 16:00, down at 8:36, 112 degrees round). Its shadow map is drawn anew when it has gone .1 degree, about every two seconds; one redraw costs .23 ms in that one frame. The picture stirs no more with the clock running than with it standing (`stable.mjs`, 120 frames, share of pixels off by more than 24 of 255: bridge .067 / .068 %, landing .046 / .047, path .225 / .226). **Bounced light** needs nothing: the probes look round with rays all the time and take the moon and sky as they are, so they follow by themselves: even after a leap from 22:30 to 7:36 the picture is within a second as bright as if it had always been that hour. The baked file holds no light.

## How it is put together

three.js (WebGPURenderer) loads the models and draws them once per frame into five pictures: colour, shape, movement, glow, and the film of water or ice on top. Everything after that is our own WGSL on the same device. `pipeline.js` holds the order, `frame.js` what every shader knows, `gfx.js` the thin layer below.

| File | What it does |
|---|---|
| `look.js` | **The place to tune the picture**: colours and strength of fires and moon, fog, mirrors, glare, and how all of it changes with the hour (`HOURS`, `MOON`). Everything else comes from `js/place.js` |
| `clock.js`, `hours.js` | What time it is, and the look that follows it (above) |
| `material.js` | Surfaces, in three's node language: snow, frost, wet stone, ice, footprints. Same call as `js/material.js` |
| `world.js` | Takes what `place-shrine.js` describes and makes it run here. Counterpart of `js/world.js` |
| `baked/shrine.bin`, `unbake.js` | What was worked out beforehand: simpler shapes, the light copy for rays with its tree, where the bounced-light points stand. Unpacked aside, in a worker. **Bake again after changing the place** (below) |
| `stock.js` | Loading: pictures go to the card while others still arrive, instead of all at the end |
| `steady.js` | No load waits for ever: when nothing at all arrives any more, files are asked for again, shaders built the plain way, the page loaded once more, and at last it says so. `LOADING()` in the console tells what is awaited. Test: `tools/vista/gpu/steady.mjs` |
| `press.js`, `wgsl/press.wgsl` | Every picture lies packed on the card, in a quarter of the room (Memory, below) |
| `lod.js`, `wgsl/first.wgsl` | Which shape is drawn: full, 3.5 mm or 10 mm off, by how large that error would look (never more than 1.1 pixels). Still pieces far from the path are drawn as patches of 11 m. They are drawn as distance only first, so that nothing hidden is painted, and drifts can thin out over the stone below them |
| `stone.js`, `bvh.js`, `wgsl/rays.wgsl` | A light copy of the place that rays can be traced through |
| `probes.js`, `wgsl/probes*.wgsl`, `gi.wgsl` | Bounced light: a grid of points that look around with rays, a share of them every frame, plus near light from the screen |
| `shadows.js`, `wgsl/shadow.wgsl` | Shadow maps in all directions for every lamp; still things are drawn once, moving things every frame. A swinging lantern draws only the boxes of the place each of its six faces can see |
| `casters.js` | Which pieces of a moving thing (one link, one bone, one ribbon, one limb of the hero) a face of a lamp can see; only those are drawn into it. The maps come out the same, point by point |
| `wgsl/light.wgsl` | All light on all surfaces. `contact`: the short shadow at feet and claws, found in the depth picture; it fades to nothing at the end of its search and takes what it meets as 3 cm and 9 % of the search thick, so that a thin limb over bright sand casts no box (`shots/contact-shadow` in `tools/vista/gpu`) |
| `wgsl/mirror.wgsl`, `resolve.wgsl` | Reflections: over the screen first, through the traced copy where the screen ends |
| `wgsl/medium.wgsl`, `medium-at.wgsl` | How thick haze, smoke and dust stand, worked out once per frame for a grid of 160 x 90 x 56 boxes |
| `wgsl/air.wgsl` | Fog, blowing dust and light shafts, with the shadows of every lamp |
| `fire.js`, `wgsl/fire.wgsl`, `flame*.wgsl` | Fire as a small gas simulation; the brazier and the torch. When he runs the torch's flame is a tongue drawn out behind him (`Torch.trail`, `drawn()` in `flame.wgsl`): above 1 m/s the gas feels less and less more of his speed, its box hangs back from the wood, and the tongue leans further the faster he goes. Standing is untouched, and so is the field (its own `torch.hold` and `flame-field.wgsl`) |
| `snow.js`, `wgsl/snow.wgsl`, `trail.js` | The storm in the air, footprints |
| `wgsl/taa.wgsl`, `lens.wgsl`, `film.wgsl` | Clean edges, glare, film |
| `bend.js`, `wgsl/bend.wgsl` | The enemies' bodies, bent on the card (below) |
| `view.js` | The stage of `gpu-view.html` (below) |
| `foes/`, and the shaders named there | What an enemy needs of his own (below) |

**What nobody can see is not worked out** (`Pipeline.spare()`, asked for by the shrine, the crypt and the glassworks, main.js). `THIN` (mirror.wgsl): a film that would throw back less than 1.6 % of what it mirrors gets no ray, the soft light in the room stands in (in the crypt every other pixel keeps its ray, `EVERY`: its rocks lie under the open sky and would go 6 % darker). `FAINT` (air.wgsl): a fire that hardly lights the air along a look is asked for at two places instead of seven. Another place may ask for it once its picture has been compared with and without.

`gpu.html` maps `js/pipeline.js`, `js/material.js` and `js/shadows.js` to the files here. All other modules of `js/` are shared and must not use WebGL. `wgsl/skin.wgsl` does what `SKIN` in `js/hero.js` does: change both together.

## The Sunken Crypt Choir

`gpu.html?place=choir` is the crypt by itself, `gpu-fight.html?enemy=lady` the Lady's fight in it. The place is described in `js/place-choir.js`, like the shrine in `js/place-shrine.js`: stone from `assets/choir/`, the 256 pieces of `props/dressing.json`, lamps, camera. What only this place can do on the card is one class it names as `own`: `Crypt` in `crypt.js`. `world.js` and `pipeline.js` ask `own` at a handful of spots and do nothing different where a place has none.

| File | What it does |
|---|---|
| `crypt.js` | Puts it together. `Wax`: the candles as light. `Pane`: the broken window. The look at each hour (`DAY`). `prepare()` swaps three shader files for this place (`thru` for `thru-window`, `wax-none` for `wax`, `shaft-none` for `shaft`), so the shrine does not pay for any of it |
| `wgsl/wax*.wgsl` | 810 flames are gathered into at most 256 small lamps (groups on piers, sills and cornice, the light in every niche, the swimming ones). Each knows once and for all how far it sees in every direction (rays, `wax-see`), each 16 pixel square of the picture knows which of them reach it (`wax-tiles`), and a small box of the room holds all of them together for haze and water (`wax-room`). They flicker, and lean where somebody runs past |
| `wgsl/thru-window.wgsl` | The one light from outside: which colour of the window (`props/window_light.webp`) falls where. `stain()` in `crypt.js` makes that picture fit for it first: soot along the frame, so that the colours end in loose panes instead of a cut, and shards in the broken half, so that they lie as wide as the beam. `aglow`: snow dust in the shaft sends its light sideways on vault, piers and water; it alone shows the stone where no candle reaches |
| `wgsl/shaft.wgsl` | The shaft in the air, exact in its edges, and the light over the round window when she dies |
| `pool.js`, `wgsl/pool*.wgsl` | The water, at y .085. Waves run in a 1024 square map 60 times a second (`drop, drag, ring, push`); the crypt is drawn a second time upside down at half size from the light copy of the stone, with everything that moves and every flame; `pool.wgsl` puts floor, murk, colours of the window and mirror picture together. Nothing in it is drawn by lot, so still water stands still |
| `floats.js` | Candles that swim: they bob on the waves, are pushed aside, go out when something rushes past, and burn again 16 s later |
| `motes.js`, `wgsl/mote.wgsl` | In place of the storm: snow and dust in the shaft, drops from the vault with their rings, splashes at feet and hem |
| `lady-fx.js`, `wgsl/lady-marks.wgsl` | What `js/fight-lady.js` tells of the fight, drawn on the water: gaze, safe wedges, tears, panes, the window in the floor (below, "The Lady in the crypt") |
| `wheel-fx.js`, `wgsl/wheel-mark.wgsl` | Where the Broken Wheel and the pack will come along: ruts and furrows that burn into the ground, dark in the sun, glowing in the shade (`ways(list)`, at most three). Wherever a wheel fights, also among those who roam: his `mark()` says `go`. The slopes of the ruts take the light of sun and lamps (`wgsl/carve.wgsl`) |
| `ground-mark.js`, `wgsl/ground-mark.wgsl`, `wgsl/carve.wgsl` | Every other lane and sector before a blow (`mark()`, `uMark*`): the rule's edge torn open as a furrow with grit thrown outward and heat in its cracks, the ground inside raked toward the far edge until the blow. A spot something comes down on is a mark too if the caller says so (`mark({..,a:-PI,b:PI,r:0,R,spot:true})`: pressed in, cracked, its rim thrown out when it lands), and `ring:R` with it if something weaker runs on outward from there (the sand of the Tyrant's stamp and the Club-tail's hammer): a thinner furrow at its end, there from the first moment; `out:r` once it has landed, how far it has run: behind that the mark is gone; `tell()` stays the glowing ring of the bells. A blow that hits part by part gives `parts:[{a,b,r,R}]` (`js/mark-parts.js`, the Tyrant's slam): only those pieces are torn, as one area. The whole outline is there within a tenth of a second (dark, dust, one pulse of heat). In a place with `place.depth(x,z)` (metres of water, 0 on dry land) the part under water is foam and ripples instead of scorch. A pass of its own in the place's lays, only while something is marked |
| `baked/choir.bin` | As `baked/shrine.bin` |

**The clock in the crypt.** It lies under the ground: the hour changes only the window. At three at night its shaft has a third of the light of the approved hour (22:30), from there it grows to a cold pale at first light (1.5 times at 7:36), by day it is storm grey, at most 1.9 times, and at dusk still 1.5. It never moves, for the stone is built round it. While she looks, and already while she raises her head, it dies back to a sixth (`Pane.step`, `hush`; `lady-fx.js` tells it how hard she looks) and returns slowly: at noon, the worst hour, it adds 2 to 14 % to her light on the water where its colours lie. Candles, haze, exposure and all rules of the fight stay as they are: the candles carry this place at every hour. The table is `DAY` in `crypt.js`.

**Tuning.** Candle colour and strength, tints of the stone, water (`dark`, `window`: how bright the window lies in the mirror), her gaze in this room (`look.gaze`) and the pale fill (`look.glint`) stand in `js/place-choir.js`. After changing a tint or moving a piece: `node tools/vista/gpu/bake.mjs choir`.

**Another place** needs a module like the three there are, a line in `main.js` that loads it, and a bake. Only if it has light or water of its own kind does it need an `own` class with `start()`, `step(dt,t)`, `before(e,dt)`, `resize(w,h)`, `tiles(e,t,w,h)`, and, if it wants them, `hours`, `gaze`, `grow(e,pipe)` (its own things into the G-buffer), `soil` (what the fight throws up is earth, not snow), `pool`, `static weather(w)`, `eye()`, `water(e,t,room,tD,prev)`, `res`.

## The burning field

`gpu.html?place=field` is the Scythecrow's field by itself, `gpu-fight.html?enemy=crow` his fight in it (`gpu:` in his line of `js/fight-foes.js` names a place for this renderer only; `fight.html` still fights him at the shrine; here he is planted, and five like him stand round the serpent, `js/field-crows.js`). The place is described in `js/place-field.js`: ground, wheat and props from `assets/field/`, where and how hard it burns, camera, colours. Its `own` class is `Field` in `field.js`.

| File | What it does |
|---|---|
| `field.js` | Puts it together. The clock (`NIGHT`), the moon: its disc, its light, and a shadow map in which whoever moves stands too (what stands still is drawn only when the moon has moved on). Hot air over the four nearest hearts of the fire. `prepare()` swaps four shader files for this place (`thru`, `wax-none`, `air`, `taa`), so the others do not pay for it |
| `field-wheat.js`, `wgsl/wheat*.wgsl` | 44,000 clumps out of one buffer. The card finds out which are in view and in which of three shapes (full to 12 m, light to 31 m, far beyond; they dissolve into one another), and draws them in at most 44 calls into the G-buffer, near ones first. Bending: a slow sway, gusts that run over the field as waves (`gust()`, the same that lays over flames and smoke), and away from hero and enemy (`bodies`). They are in no shadow map and not in the ray buffer; stalks get darker toward the root instead |
| `field-fire.js`, `wgsl/blaze*.wgsl` | `Blaze`: along the line the fire has eaten to stand some 130 small lights without shadow maps, each with a flicker of its own; for whatever is more than 3 m off four of them count as one. Six real lamps with shadows stand at the strongest hearts (`place-field.js`) and the small ones step back there. The flames have a body: boxes of 1.2 m stand along the line without gaps or overlap, drawn far to near, and the eye steps through each (`blaze-draw.wgsl`): height, width and lean come from how hard it burns there, the wind and noise in the world, so no two places look alike and none lies flat, from wherever one looks. Straw in front of them is hardly a pixel wide and sways: there 13 pixels are asked how many let the fire through, and that share of it comes (`straw`), else it would break up into dots. Under them the coals. |
| `js/field-ring.js` | Where the ring burns, as plain numbers without a renderer, for rules as well as for the look: `place.fire` (`F.V.place.fire` in a fight). The ring is a sign, no fence and no weapon (owner's decision): it hurts nobody and stops nobody. `warm(x,z)` 0..1 is there for looks and sounds only, `near(x,z)` the nearest burning point, `edge(angle)` how far out the fire begins, `segments` the line itself |
| `js/field-edge.js` | The open field. `EDGE` {free 46, last 55}: metres from the middle he walks as everywhere, and where he gets no farther. `verge(x,z,vx,vz)` between the two: the wheat gets thicker and higher, he gets slower and is turned along the edge, no wall (`place.verge`, asked by `js/hero.js` and `js/fight.js`). `lie` puts whatever grows on the hills, `grown` sows the outer belt of high wheat |
| `field-lane.js`, `wgsl/lane*.wgsl` | Lanes: what goes through the wheat and what it leaves (next section) |
| `field-fire.js`, `wgsl/smoke*.wgsl`, `air-field.wgsl` | `Smoke`: 128 x 28 x 128 cells over 52 m, 25 steps a second, fed by the hearts, blown by the same wind. Up to 14 vents at the hottest spots feed it, the less the sooner the wind carries their plume over the circle where they fight. `air-field.wgsl` tears it into wisps drawn out along the wind, dense and brown over the fire, pale farther off; before hero and enemy it opens (`open`, `uDraft`, `uDraftV`), and of the ground within some twenty metres it never hides more than half (`keep`) |
| `field-embers.js`, `wgsl/embers.wgsl` | In place of the storm: sparks, ash, straw in the wind, earth and embers under his boots; and what hero and enemy stir up when they are quick near the ring (`throw`, called by `Field.fan`) |
| `wgsl/flame-field.wgsl`, `wgsl/spark-field.wgsl` | The hero's torch out here, under the names of `flame` and `spark` (`g.alias` in `prepare`): the colours of the ring's flames, tongues, a flame with room and some shelter from the wind (`torch.hold`, `torch.gas` in `place-field.js`), thin orange sparks. The other places keep theirs |
| `wgsl/taa-field.wgsl` | Smoothing that knows stalks move by themselves (else a gust smears the field), and lets blue go below nought where there is much red: `blaze-draw.wgsl` needs that, because the film turns a plain orange into peach |
| `baked/field.bin` | As `baked/shrine.bin` |

**Lanes: long bodies in the wheat.** Two pictures of the field from above (128 m wide, 12.5 cm a point) hold where the wheat lies and which way, how white it is and how far burnt, who pushes it just now, where it burns and how fresh the frost is. The wheat bends after them, the ground is painted with them, the flames of a lane are the flames of the ring over another map (`lane-fire.wgsl` in place of `blaze-map.wgsl`). Hero and enemy leave a trodden lane by themselves. An enemy with a long body carries it on its root and changes the numbers in every frame; nothing else has to be called, and the WebGL version does not look at it:

```js
root.userData.lane={samples:[[x,z,radius,value], ..]}   // from one end to the other, up to 90
// radius  metres, half its thickness where it lies on the ground; 0 = raised here, the lane is interrupted
// value   0 frost: white, brittle wheat | .5 only a flattened lane | 1 embers: it catches fire, smoulders, is black
// samples may lie up to twice their thickness apart. Anybody else (no enemy): const t=world.lanes({samples}); t.drop()
```

Flames stand about three seconds behind it, then it smoulders some ten more; three lamps without shadow maps and two plumes of smoke go where it burns hardest and are dark otherwise. Frost puts fire out, fire melts frost. A body of fire that lies still does not burn on: what is black only glows. In some minutes the wheat gets up again (not quite), the frost melts, and burnt ground stays longest, so that a long fight does not lay the whole field flat. The picture is worked out only round moving bodies, and one square of 16 m a frame elsewhere.

**The hero deep in the wheat.** Between the camera and him the stalks lean out of the way to both sides, just as far as they would cover him (`Wheat.see`, `W[4]` in `wheat.wgsl`); the moon's shadow map goes with him in steps of 4 m (`Field.about`).

**What it costs.** RTX 4070, 2560 x 1440, High, nobody else on the card, whole picture: he waits 6.7 ms, the scythes turn 7.0, the field round them burns 7.2 (before this round 9.0, 9.5, 9.7). Where it came from: the wheat is drawn before everything else, so what it covers is never shaded (`grow` stands before three's own pass in `pipeline.js`); nothing in this place mirrors, so the mirror chain is left out (`dull`); far clumps thin out from 34 m; and `prepare()` asks for .82 of the screen's size and fewer looks into the shadows in a fight.

With the field open, its outer belt, the lanes and the new torch (other programs were on the card all day, so this is the card's own clock, the fastest of 150 pictures, old and new in turns; compare the pairs, not the absolute numbers): in the ring 9.2 to 9.8 ms (before 9.7), out in the wheat 8.5 to 8.8 (9.0), two bodies 14 m long gliding round him, one of fire, 9.5 to 10.3. The pictures of the lanes cost .03 ms, the flames .57 (before .37: they ask how much straw stands before them), and .72 with a burning lane.

**The clock in the field.** It is always the night of the fire; the hours change who rules, moon or ring. Half past ten is the approved picture. The moon rises red at 19:12 and hangs over the farmhouse; at three it stands highest and palest and the fire is at its lowest; by day there is no sun but a brown sky behind the smoke, the smoke is thick and grey, and the ring carries the light. The table is `NIGHT` in `field.js`.

**Tuning.** In `js/place-field.js`: `tone` (tint of the earth), `HEARTS` (where it burns hard), `sun.power`, `look`, `disc.size`. In `field.js`, constructor: `fire` (colour of the ring's light), `glow` (moon in the clouds), `pale` (how much paler than itself the moon lights the ground), `thick` (smoke). After a new tint or a moved piece: `node tools/vista/gpu/bake.mjs field`. **Lighter**: Q goes down to Medium and Low, which also shorten the reach of the full and the light wheat (`near` and `C` in `field-wheat.js`).

### The two-headed serpent in the field

`gpu.html?place=field` has her asleep in the ring (`js/place-serpent.js`; `?foe=none` leaves it empty). Her body, moves and mind are `js/serpent*.js` (rules in `tools/vista/serpent/README.md`); this is what the renderer adds. **It takes one line: `world.serpent = serpent`** after `serpent.enter(world)`, then the field dresses her by itself. The rest it hears from her own events. `js/place-serpent.js` is the pattern for a fight: `s.lamps` go first into `place.lights`, `s.blocks` into `world.free`, `s.hides` into `frame.uSee.y`, `s.shove` after `s.update`.

| File | What it does |
|---|---|
| `js/serpent-air.js` | **What a fight asks**, plain numbers without a renderer, `serpent.air`: `cold(x,z)`, `burning(x,z)`, `steam(x,z)` 0 to 1, `blast(x,z)` {ice, fire} for a breath that blows through him this moment, `veil(ax,az,bx,bz)` for whether she can see him through the steam, `white`, `black`, `jet`, events `steam_bursts`, `wheat_catches`, `fog_reaches`. `clear()` after `serpent.reset()`. The head of the file explains each; `node tools/vista/serpent/air.mjs` checks it |
| `foes/serpent-fx.js` | Puts it together: her lane (white at one end, burning at the other, pressed flat only where she lies on the ground), two lamps that go with her breaths, what each event of the waking, the fight and the death sets off, the camera |
| `foes/serpent-gas.js`, `wgsl/serpent-*.wgsl` | Freezing fog, fire, steam, smoke and dust as one gas in 160 x 40 x 160 cells of 20 cm, a box that goes with the fight. Fog falls and creeps, fire rises, where they meet it steams. What lies on the ground comes from `serpent-air.js`, so what hurts is what one sees. `pop(x,y,z, r, k, kind)`: a burst of steam 0, dust 1, fire 2, fog 3 |
| `foes/serpent-bits.js` | Sparks, splinters of clear ice (never darker than her white scales behind them), earth, molten drops, rime, ash, small flames: thrown once by the script, flown by the card, 6144 at most |
| `foes/serpent-coat.js` | Laid over her own surfaces: clear ice on the rims and in the hollows, cracks deep in it; a wet middle; a glow that swells with her breath; what a head is about to breathe runs up its neck as light. Reads `o.mask` {cold, hot, ice, wet} from her paint, and works it out from the place along her if there is none |
| `wgsl/serpent-fire.wgsl`, `before.wgsl`, `blaze-soft.wgsl`, `lane-soft.wgsl` | While she is there all the big fire (her breath, the wheat it lights: lanes that say `soft: true`, and the ring) is worked out on half the pixels each way (`SMALL` in `serpent-gas.js`; `serpent-jet.wgsl`, `blaze-soft.wgsl` and `lane-soft.wgsl` carry the same number) and laid back edge by edge. `before()` says how much of a fire comes through the fog and steam in front of it |
| `wgsl/shock.wgsl` | The cry: two rings running outwards at 27 m a second (`frame.uShock`, `uShockB`: x, z, radius, strength) that press wheat, flames, smoke and gas before them. A negative strength is the Stomp's: only wheat and flames hear it (`gale`) |

**What a fight can ask of the world.** `world.own.breath` is `serpent.air`. Put back to sleep out of a fight she leaves no frost and no embers behind.

**What a fight has to say.** `serpent.tell('struck', null, {x, y, z, k, nx, nz, power})` when a weapon lands on her: ice, sparks or stone fly, by where along her it was (`k` 0 ice to 1 fire, `serpent.near(x,z)` has it; `nx, nz` away from her hide; `power` 0 to 1.5).

**Her burning crown** (out for now: the burnt head carries none, `Skin.bald`, and `glows` does nothing while that is so; nor do molten drops fall or small flames lick out of its mouth). From the front and from behind one sees little of the fire head but its crown. `glows(dt)` in `serpent-fx.js` says how much it burns, `stir` 0 to 1: it smoulders while she is awake, stands in flames before and while she strikes or cries, and goes out as she dies. From that follow the coals between its scales (`serpent-coat.js`, stronger from afar, where her own cracks are too fine to see), flames and sparks off it (`crown(kind, n, hard)`, also for `rattle`: sparks from one head, rime and splinters from the other) and the light in her open mouth. It costs .06 ms. `serpent-fx.js` hands every event to its method of the same name, so a method that is no answer to an event must not be called like one.

**Her face.** Either head has a face that acts: names and ranges are `FACE` in `js/serpent-face.js`, the shaping is `wgsl/serpent-face.wgsl` (a pass of its own over her rest list, before `wgsl/serpent.wgsl` bends her: neither knows of the other). `js/serpent.js` drives it with one object a head: `skin.pose(spine, {..., face: [ice, fire]})`. What is left out is at rest, and at rest is the approved head. `jaw`, `gaze`, `beat` and `rattle` go along as they always did; with a `face`, its `lid`, `under`, `pupil`, `throat` and `tongue` stand in for the old `lid`, `slit`, `gulp`, `tongue` and `curl`.

| Number | Least, at rest, most | What it does |
|---|---|---|
| `lid`, `under` | -1, 0, 1 | upper and lower lid: torn wide open, at rest, shut |
| `brow` | 0, 0, 1 | the scales over the eye sink down and forward across it |
| `squeeze` | 0, 0, 1 | the flesh round the eye bunches up: a flinch |
| `pupil` | 0, .42, 1 | a thread before fire .. nearly round in the dark |
| `gape` | 0, 0, 1 | wider than `jaw` 1: the jaw drops much further, the snout goes up |
| `lip` | 0, 0, 1 | the lip drawn up and back off the teeth |
| `fang` | 0, 0, 1 | the long teeth swing forward sooner than the jaw would let them |
| `spread` | 0, 0, 1 | the bones of the jaw swing out, the head grows broad and flat behind |
| `skew` | -1, 0, 1 | one half of the lower jaw walks before the other |
| `nostril` | -1, 0, 1 | pinched .. flared |
| `muscle` | 0, 0, 1 | the jaw muscles stand out hard behind the eye |
| `throat` | 0, 0, 1 | the skin under the jaw fills and hangs |
| `swallow` | 0, 0, 1 | a lump on its way from the gullet down eight metres of neck; at 0 and 1 there is none |
| `tongue` | 0, 0, 1 | how far out; it goes through the notch of the lip, the mouth may be shut |
| `side`, `rise` | -1, 0, 1 | where it tastes: her left .. right, down .. up |
| `fork` | 0, .35, 1 | how far its two tips stand apart |
| `slack` | 0, 0, 1 | no life in it: jaw to one side, skin hangs, lids half down |

Six states are made of them (`STATES`): `watching`, `hunting`, `threat`, `strike`, `pain`, `dying`. Ease into one with `mixed(face, STATES.hunting, k)`, or let a `new Face()` a head do it: `F.to('hunting')`, then `F.step(dt, toward(h, hero))` a frame gives the object, with breath, slow blinks and a tongue that tastes toward him. `jaw` in a state is how far open the mouth belongs to it. `gape` only works above `jaw` .6. Until `js/serpent.js` sends a face, the skin guesses one from the old numbers (`Skin.guess`). Both heads take all nineteen: they are one skull. **To look at it:** `serpent.html`, key E (or `?face`, `?face=fire` for the burnt head); in the console `FACES.turn('fire')`, `FACES.to('hunting')`, `FACES.run()`, `FACES.near(true)`, `FACES.hold.brow = 1`, `FACES.off()`.

**How she sounds.** `js/place-serpent.js` starts `hear(serpent, ear)` (`js/serpent-sound.js`) here as well. It takes `steam_bursts`, `wheat_catches` and `fog_reaches` from `serpent.air` by itself: keep those names, with `x`, `z` and on the steam `strength`.

**The camera.** He stays in the middle, the wheel is his. `rig.lens(camera, target)` (one call in `js/camera.js`, one in `js/fight-show.js`) moves the eye back along its own line: a little and flatter while she wakes, so that both heads rise against the sky; in the fight only as far as both heads need (up to 1.48 times his distance; both are in view about 85 % of the time, at his own distance it was 58 %), out quickly, in slowly. `VIEW` in `serpent-fx.js`. The trembling of the ground is off with key B or `?shake=0`.

**What it costs.** 2560 x 1440, High, RTX 4070, bursts of 90 pictures one after the other as fast as they come. The card to itself (13 % and .7 GB before the page opened), with her first model: she hunts him 133 pictures a second, hems him in 114, both heads breathe 108. With her second model the card was never free again; other test browsers were open and still in that moment (4 to 14 % right after): asleep 107 to 130, hunting 91 to 114, hemmed in 92 to 108, both breathe 89 and 120. The waking 94 to 130 in one go while others drew, single bursts after a pause down to 77 (the low eye looks into much wheat at once: `lean` in `field-wheat.js` keeps less of it in its full shape meanwhile). While others really work the card: 60 to 105. Last run, with crown and sounds (0 % and 2.9 GB before the page opened, others came and went after that): both breathe 117, 120, 102, and 90 and 81 while others drew, hunting 100 to 119 with one 88, hemmed in 93 to 106, the waking 92 to 108, at the start 109 to 121. The script takes 3.5 to 5 ms of a picture. With her in it the field is worked out at .76 of the screen and sharpened up (`lives()` in `field.js`; `?full`: at 1).

Two savings since: while only small flames lick from her mouth (`fire` up to .5, that is all the time she hems him in) her gas is worked out some 52 times a second and not in every picture, .40 > .20 ms in the middle; and seen from low down, as in the waking, less of the wheat stands in its full shape (`lean` in `field-wheat.js`), 2.08 > 1.86 ms.

**Looking at it.** `SERPENT.show(name)` in the console plays any of `SERPENT` moves: `wake`, `breath_ice`, `breath_fire`, `breath_both`, `hem`, `loop`, `chase`, `hunt`, `die`, `sleep`.

## The red canyon court

`gpu.html?place=court` is the Broken Wheels' place by itself, the one under the sun; `&wheels=4` lets small wheels roll round the hero (steered by `js/brokenwheel-pack.js`, nobody is hurt), `&time=17.5` is another hour. The place is described in `js/place-court.js`: stone from `assets/court/`, the dressing of `props/dressing.json`, what blocks the way. What only it has lies in `court*.js`; `main.js` loads that for the court alone. Approved look: `design/approved/place-wheel-red-canyon-court.png`; what stands now: `tools/vista/court/shots/second_*.jpg`. The camera stands 14.5 m off here (`js/place-court.js`), so that hero and small wheels are not tiny.

| File | What it does |
|---|---|
| `court.js` | Puts it together. The way of the sun and of the moon (`WAY`, `NIGHT`) and the look at 13 hours of the day (`HOURS`), one smooth curve through each number. `prepare()` swaps seven shader files for this place (`moon-tap`, `moon-soft`, `sight`, `thru`, `air`, `medium`, `wax-none`), so the shrine and the crypt compile exactly what they always did |
| `court-sun.js`, `wgsl/court-tap.wgsl`, `wgsl/court-soft.wgsl` | The shadows. One picture holds two maps: 4096 x 4096 over the court (`place.sunbox.near`, 1 cm a point) and 2048 x 2048 over the whole canyon (`sunbox.far`), whose rock throws the big shadow and sends light back. What stands still is drawn anew when the sun has gone on by .012 degrees (.9 ms, about 19 times a second), whoever moves is drawn over a copy each frame. The box lies still and does not follow the camera, so nothing crawls. The edge is as soft as the sun is wide: sharp at a pole's foot, half a metre under the canyon's rim An edge is never narrower than 1.3 points of the map, along each of its sides: seen from a low sun a point is a long thin strip on the ground (1 by 5 cm in the sun arena), and a harder edge shows them as teeth. |
| `court-paint.js` | How sand lies on things (`sanded, dune, rock, rag`), a `paint` of `js/material.js`'s `surface()`. The alpha of the vertex colour says how far sand covers a slab. `worn` makes old paving patchy, brown and plum, so that a floor in full sun is not one even colour |
| `court-air.js`, `wgsl/court-sand.wgsl`, `wgsl/court-haze.wgsl`, `wgsl/court-medium.wgsl` | Everything that flies: sand off the ledges (`anchors.json > sand_falls`), what the gusts drive over the ground, motes, what feet and wheels throw up; and the dust in which the shafts stand. Veils of sand drift through the court (`veil` in `wgsl/court-thru.wgsl`): they stand in the light as haze and dim the sun on the ground below them, up to six tenths |
| `court-iron.js` | The Wheels' iron while it glows, for a place where stone is as bright as a glow: black scale, cherry, orange, singed wood, smoke, orange splinters that cover the stone behind them (`court-air.js`, `ember`; a glowing spark turns white over sunlit stone), trembling air. And what announces a wheel that winds up below the picture's edge |
| `court-cloth.js`, `wgsl/court-cloth.wgsl` | Awnings, banners, canvas: about a thousand points in the wind on the processor (.9 ms), forty thousand corners hung on them by the card. Hero and wheels push them aside |
| `court-birds.js`, `wgsl/court-bird.wgsl` | The vultures. They look about, shake themselves, hop; who comes within 3 m drives one up: it crouches, turns to where the court is open, pushes off, climbs with heavy beats, circles, and some twenty seconds later, when nobody is near, comes in with its feet out, touches down and folds its wings. Three can be up at once. Sitting and flying are two models; they change places at the push and in the folding. Two more hang high above the canyon by day, only their shadows are seen |
| `wgsl/court-fill.wgsl` | The light of the ground and the sky on whoever moves here, gathered finely: twelve ways out of every spot on him, so that he can be read in the shade. No outline: only sand that lies in the sun sends light. `FILL`, `RIM` in `court.js`; `Court.known(root, k)` marks who takes it (hero, wheels, vultures) |
| `court-open.js`, `wgsl/court-seen.wgsl`, `wgsl/see.wgsl`, `wgsl/see-join.wgsl`, `wgsl/see-depth.wgsl` | Opens walls, roofs and wagons where they hide the hero (`see:'place'`): narrow behind a wagon, wide under a roof, and some sky falls in. A few rays from him to the eye through the light copy say whether anything is in the way, so nothing in it knows the shape of the place; the glassworks uses the same code. How it is made: The opening, below. Pictures: `shots/court-opens-*.jpg` |
| `wgsl/court-heat.wgsl` | Hot air over the ground, only well behind the hero |

**The opening** (`court-open.js`, court and glassworks). `new Open(world, cloths, {narrow, wide, foe})`: half its width in metres where little hides him and where a roof does, and whether the enemy beside him gets one too (`world.fx.f.him`, up to 7 m away; the two become one while they stand closer than 4.6 m, or a beam's end would hang in the air between them). What shall open says so itself: `surface({see:'place'})`. Sixteen rays a picture: on him, round him, where he will be in a quarter of a second, on the enemy. It is open after some .4 s, waits .3 s when nothing hides him any more, and has closed within a second.

The edge is thin, not dotted. The G-buffer still leaves out grains (it can hold only one surface a point) and marks both sides of a torn spot (`g3.w` 2); after the light `see-join.wgsl` looks at 5 x 5 points, tells those in front from those behind and lays one over the other by how thick the wall is there; `see-depth.wgsl` then gives rain, sparks and flames a whole depth to stand against. Both run only while something is open. The outline is one large, smooth noise that is fixed to the place, so it stands still when he walks, with a soft edge of the same breadth in metres everywhere. **The shape is written twice**, in `see.wgsl` and as `hole()` in `material.js`: change both. The strengths are `uSeeD.z` and `.w`, not `uSee.w`: `maps()` in `fight-fx.js` writes that one anew after the place's step, which is why the court had no opening at all in its fight until now.

**Enemies, posts and pillars before the hero** go the same way in every place (`see-fade.js`, `Fade`): `js/fight-look.js` (`Look.see`) and `hides()` in `js/serpent.js` say when, `material.js` (`body()`) cuts grain by grain, `see-join.wgsl` lays the two over each other after the light, `see-depth.wgsl` tidies the depth. The shape is `seeBody()` in `see.wgsl` and `body()` in `material.js`: change both. It is a smooth oval about him, with no straight side. A body thins to about half in it and never goes altogether, or a beast falls into two pieces; he himself shows clear through that veil (`him` in `see-join.wgsl`). A post or pillar opens wide and wholly. It opens only what is nearer to the eye than he is at that height (`uSeeB.w`: how much nearer to the eye he is a metre further up). How far a point is from the eye comes from `eyeZ` in `material.js`: `screenCoordinate` has no z (it answers 0, and everything in the opening, even behind him, was cut). `veil()` lays the body over what is behind it by ratio of brightness, or a dark flank before bright sand is not seen at all; the distance written for dust and sparks goes over as softly as the picture, or dust fills the opening and stops at a line. `g3.w` says what a spot is: 2 of a place, 3 an enemy, 4 a post, 5 to 6 a surface that says itself how far it is open (`open(k)` in its `paint`: the arms of the giant hand, `relic-arm.js`), 8 the hero himself. Pictures: `tools/vista/gpu/shots/see-hero/`. An enemy that opens must open wholly (`see` above .75 counts as 1): what is left standing at .6 is speckle. `glow` in an enemy's `bulk()` (the Last Door) says how much of the light in the air before the hero goes with the part that opens; it comes to the shader as `uSee.w`, and what stands there right before his lamps is held back in brightness, not in colour (`meek()`). The serpent uses the same opening: a surface that cuts by itself and does not mark `g3.w` is never mended and stays grainy. The pass runs only while something is open. Where the body that opens carries a lamp (`glow`, only the Last Door), `held()` in `see-join.wgsl` holds back how bright it is about there, for him and for the ground each by itself, so that bricks and the folds of his coat stay.

**The hero in the dark** (`hero-rim.js`, `wgsl/hero-meter.wgsl`, `wgsl/hero-rim.wgsl`). After the light, the mean light on him is measured on his own pixels; no spot counts for more than `most`, or a lamp behind him that burns along one shoulder would pass for light on all of him. Where that is next to nothing (`dark`, `lit`), a little night sky falls on him from high behind: along the edges that turn away (`edge`), and as a trace on his own colours (`fill`). The same measure takes how bright it is round him, and that much of it comes back to him in its own colour (`back` over him, `brim` along his outline): his red cloak anywhere, his armour only over dark stone, since on bright snow it is its darkness that is seen. Where nothing near is lit that part is nothing. As soon as a lamp, a fire or the moon is on him it is exactly nothing and is not drawn. Off in the burning field (`dull`). `VISTA.pipe.rim.off=true` compares.

**For the fight.** `world.own.roll(wheel)` once for each small wheel: from then on `wheel.dust` throws sand, leaves a track and moves cloth; it gives back a function that ends it. `world.weather.burst({x,y,z,r,k,dx,dz,up})` is a cloud of sand for a blow or a fall (k 1 a heavy one). `world.own.more=[{x,y,z,r,top}]` are other bodies that push cloth and scare birds. The fine shadow map reaches 12 m up.

**The clock** is its own (`vista-clock-court`) and starts at 10:30, where the shadow lies as in the approved picture; it runs evenly, .7 hours a minute like the shrine's. When an hour is jumped with N the shade follows in about a second (`world.probes.haste`: so many times the usual share of the points looks around in each picture; `court.js` sets it while the clock is on its way and shortly after).

**A warning from outside the picture** (`court-iron.js`, `reach`). The camera stands 14.5 m off and stays with the hero; the picture ends 6.2 m from him toward the camera and 10.9 m to the sides. A wheel begins to glow 2.5 to 7.6 m from him, so about one warning in a hundred begins below the lower edge (30 computed fights, 309 warnings: 0.6 % quite outside, 1.3 % less than half to be seen; a crossing rush less than half to be seen in 14 of 269). Then smoke rolls in over the edge after a quarter of a second, and after less than half a second there is a pool of its light and a fan of sparks where it will come in. `iron.lamp(wheel)` tells `js/fight-pack.js` where its lamp has to stand for that.

**What a place may bring** (`world.own`, new with the court, each one optional): `map` its own shadow map for sun or moon, `eye()` the matrix that belongs to it, `tier(t)` when the quality changes, `late(e)` after everything that moves has its place, `hour(h)` the look at an hour instead of `hours.js`, `heat` its own hot air, `air` what `medium` and `air` need besides; `export const CLOCK` where its clock is kept.

After anything has moved: `node tools/vista/gpu/bake.mjs court`.

**What it costs.** High, 2560 x 1440, RTX 4070, hero and four small wheels: 7.6 to 8.4 ms for the whole picture on the card while little else draws (G-buffer 1.4, light .9, smoothing .6, air .55, `gi` .5), the page by itself 110 to 120 fps with other programs drawing beside it, 78 when they take most of the card. At rest .009 % of the pixels stir by more than 24 of 255 (the shrine's landing: .015); with the clock running only the edge of the shadow changes.

## The Reliquary Ossuary

`gpu.html?place=ossuary` is the hall by itself, `gpu-fight.html?enemy=hand` the Bottled Hand's fight in it (on this page alone: the line `gpu` in `js/fight-foes.js`; `fight.html` keeps the shrine). `js/place-ossuary.js` describes it: stone from `assets/ossuary/`, what `props/dressing.json` says stands where, every flame, every vessel. Its `own` class is `Ossuary` in `ossuary.js`. It borrows from the crypt how small lamps are listed and looked up (`wax-list`, `wax-tiles`, `wax-room`), nothing else: there is no water here.

| File | What it does |
|---|---|
| `ossuary.js` | Puts it together, holds the clock (`DAY`), and has what the fight may call (below). `Lamps`: 131 flames (ten more never were lit), each a light of its own with a life of its own: a slow swell, a tremble, a tick when the wick spits; they duck when somebody runs past or a wave of the Hand's goes out |
| `wgsl/ossuary-thru.wgsl` | Night falls in through ten holes in the roots, laid by hand (`HOLE`: where on the floor, how wide, how strong). `roofIn`: the same holes as pale patches in the polished slabs. `aglow`: the dust in the shafts sends their light sideways, on arches and piers no lamp reaches |
| `wgsl/ossuary-wax.wgsl`, `-see`, `-shaft` | The lamps on every pixel, soft shadows of whoever stands before one, the cold mirror patches / how far a lamp sees from inside its jar / the shafts in the air |
| `ossuary-glass.js`, `wgsl/ossuary-glass.wgsl`, `-web` | All glass is one list of corners, one draw a vessel, farthest first, on the lit picture before the air. The film of dirt catches the flame from within, more on the far wall than on the near one: that is what the hand stands dark against. Cobwebs the same way |
| `ossuary-air.js`, `wgsl/ossuary-mote.wgsl` | In place of the storm: dust in shafts and round lamps, dry earth that runs from the roots, three moths. What can be heard of it goes to the sound when it is seen (`calls`, taken up by `js/ear.js`) |
| `baked/ossuary.bin` | As `baked/shrine.bin` |

**For the fight,** `world.own`: `jar(i,'broken' | 'gone' | 'whole')` one vessel with its hand, its lamps, its shadow and the sound of it; `lamp(i,on)` one flame (`on` null: the clock decides again); `near(x,z,r)` which vessels and lamps are within reach; `gust(x,z,k,r)` flames duck; `body({id,x,z,r,top,vx,vz})` every frame for anyone else who shall throw soft shadows (hero and enemy do already); `burning` how each flame burns just now. What a vessel is stands in `place.jars[i]`: `kind, at, height, lamps, group`. Broken forms there are for great, tall, crown, bell and small jars, eight of each kind at a time; other kinds simply go. The nine big soft lamps follow the flames of their bay: put those out and that side of the hall is dark.

**The clock in the ossuary.** Nobody fills these lamps. At dusk all of them burn; from midnight on one after the other burns down, at three 79 are left of 131, by day 57 (those in the great jars last). The holes do the opposite: at three nearly nothing falls in, at first light a grey twice as strong as at night, and by day the pale storm stands in the hall in shafts. 22:30 is the approved picture.

**What to look at:** `gpu.html?place=ossuary&view=` `picture middle entry far left right near jar jar_far shelf window shaft floor centre`. Pictures: `tools/vista/gpu/shots/ossuary-*.jpg`.

**Tuning.** The order that makes the picture: jars brightest and most orange, walls behind them brown and darker, floor cold. Tints, big lamps, night (`sun`), floor (`floor$`) stand in `js/place-ossuary.js`; how strong and how far the small lamps are (`EACH`, `REACH`), how brightly the floor mirrors (`wx.n.w`) in `ossuary.js`. After changing a tint or moving a piece: `node tools/vista/gpu/bake.mjs ossuary`.

## The abandoned glassworks

`gpu.html?place=glassworks` is the hall by itself, `gpu-fight.html?enemy=door` the Last Door's fight in it (on this page alone; `fight.html` keeps the shrine). `js/place-glassworks.js` describes it: stone and dressing from `assets/glassworks/`, paints for wet brick, puddles, shards, the inside of the kilns, lamps, drips, sound. It imports nothing from here.

| File | What it does |
|---|---|
| `glassworks.js` | Puts it together, holds the clock (`DAY`), lightning far off, and what the fight may call (below). `Kilns`: three small gas fires (fire.js) taken out of the common list, because water and glass must see them; they swell and sink each in its own time, and flare up when the coals settle |
| `wgsl/glassworks-kilns.wgsl` | The three mouths as numbers (`MOUTH`), and how much of one a look finds (`mouthSeen`). The kilns' lamps are always the first three in the list |
| `wgsl/glassworks-flame.wgsl` | How the fire looks: tongues torn out of the gas, deep orange |
| `wgsl/glassworks-thru.wgsl`, `-wax`, `-shaft` | Moon behind cloud, the sky, cold light from the open roof / the mouths as long streaks in the wet floor, and the pale night in it, brick by brick / rain haze between the beams, and the night mist outside the walls |
| `glassworks-glass.js`, `wgsl/glassworks-glass.wgsl` | All blown glass. Which vessel is whole, broken or gone is `ossuary-glass.js`; new is the look, in two layers: `fsTint` colours what lies behind, `fsShine` adds rims, mouths mirrored whole, caught light, and the place behind bent at the rim |
| `glassworks-rain.js`, `wgsl/glassworks-rain.wgsl` | In place of the storm: rain that ends on whatever stands highest there, splashes, water off the beams, rings, boots in puddles. Small rings in the puddles are painted on the floor (`ring`) |
| `glassworks-splinters.js`, `wgsl/glassworks-splinters.wgsl` | What flies when a vessel is smashed: 56 splinters each, reckoned from the clock alone, that bounce once and stay lying; the last twenty vessels' worth. Swept away when everything stands again |
| `glassworks-steam.js`, `wgsl/glassworks-steam.wgsl` | Steam on the domes and at the mouths, wisps that lean with the wind |

**For the fight,** `world.own`: `item(i,'whole'|'broken'|'gone',{dir:[x,z],hard})` one thing with all that stands on it, gives back the numbers of what went (`dir`, `hard` 0 to 4: which way the blow drives the splinters); `near(x,z,r)` the numbers of what stands round a spot; `surge(i,k)` a kiln flares up; `burning`. The numbers count `place.jars` ({kind, at, height, r, glass, on}). The Last Door's fight calls it from `js/fight-glass.js`.

**He is to be seen everywhere.** While the glass stands nothing hides him: the bottles keep him out from under the beams. Once they are broken he gets in there, and walls, roof timber, racks, tools and wreckage open round him and round the Door beside him (`see:'place'`, see The opening in the court's chapter; bottles thin out with their rack, `stays()` in `glassworks-glass.wgsl`). Floor, kilns and heaps of shards never open. `node tools/vista/gpu/edges.mjs` breaks all the glass, puts him on every walkable edge with the Door beside him and counts how much of each shows: 93 places, he at least 92 %, the Door at least 80 %; before, a fifth of him was left at the worst spot. Run it after anything along the walls has changed. New timber or furniture needs `see:'place'`. Pictures, before and after: `tools/vista/gpu/shots/glassworks-opens-*.jpg`.

**What to look at:** `gpu.html?place=glassworks&view=` `picture middle entry far left right flasks near mouth mouth_left glass glass_near heap rack puddle moon dome roof wall`.

Pictures: `tools/vista/gpu/shots/glassworks-*.jpg`.

**Watch out.** Film turns bright orange pale: fire here stays under about 1.5 in red with a tenth to a fifth of that in green, and streaks are held back in `glassworks-wax.wgsl`. The kiln lamps name sides nothing ever moves on (`skip`), so their shadow maps are not copied there. The floor keeps its true shape at every distance: where water stands hangs on millimetres of height, so `place-glassworks.js` gives those shapes a name for which lod.js finds no shorter list. Only standing water (roughness under .30) sends rays; wet brick gets its streaks and its sheen from `glassworks-wax.wgsl`. If a kiln moves in the model, `MOUTH` in `glassworks-kilns.wgsl` must move with it. After a change of shapes: `node tools/vista/gpu/bake.mjs glassworks`.

**What it costs.** 2560 x 1440, High, RTX 4070, played live (`fight-perf.mjs 9 door --size 2560x1440`), counting only seconds in which no other program drew: 108 fps standing, 99 fps in the fight (about one such second each; other programs were at work on the card all day). All passes together 7.5 to 7.9 ms, waiting or in the beam (fastest tenth of some 400 pictures): light 1.5 to 1.9, G-buffer 1.35, smoothing .5, mirrors .5, glass .4 to .5, `gi` .43, air .4, shadows .3. The opening adds .2 to .25 ms all told: just under .2 in the G-buffer whether open or not (what can open cannot throw away hidden points early), and while it is open .1 for the rays and the mending.

**Done:** three kilns, rain, drips, rings, wet floor, glass, shards, steam, trembling air, lightning, clock, sound calls, baking, the fight's place, things that can break and the splinters that fly.
**Next:** the fight breaking glass and racks (`world.own.item`, fight-door.js); more racks that differ, sharper coals, big things close to the eye at the front edge (artist).

## The ringers' gallery

`gpu.html?place=ringers` is the ringing chamber of a cathedral, indoors, at eleven at night: the Bellwraith's place: his fight is `gpu-fight.html?enemy=bellwraith` (his old one in the snow is still there as `?enemy=bellshrine`, and on `fight.html`). `js/place-ringers.js` describes it: room and props from `assets/ringers/`, paints for waxed floor, dust and lantern panes, lamps, what opens for the camera. How the models are made: `tools/vista/ringers/README.md`.

| File | What |
|---|---|
| `ringers.js` | Puts it together. The clock of the world stands at 23:00 and it is night at every hour (`?time=` or `?rate=` lets it go). `strike(x, z, dx, dz, k)`: a blow, k metres a second, for what hangs there; returns how many it met |
| `ringers-ropes.js` | Ten ropes and the dead on them: two weights on threads each, pushed aside by the hero and by `world.foe`, a rope that trembles, legs and hem that come after. Nothing here stops anybody; walls and the clock stop them |
| `ringers-clock.js` | The tower clock. The pendulum (one beat 1.62 s) lets the escape wheel go a tooth at each end of its swing, and the wheels hang on each other by their teeth (`props.json`, `clock_frame.works`). The hands stand near four minutes past eleven and tremble at every beat; every 24th beat (39 s) the train is wound a notch and the long hand falls a whole minute, so that one sees it go. `push`: its weights swing too |
| `wgsl/ringers-thru.wgsl`, `-shaft` | The moon through the gaps in the shutters, worked out (no shadow map: the shutters throw none) / its blades in the dust, each a thin sheet a look crosses once: no steps, no noise |
| `ringers-air.js`, `wgsl/ringers-mote.wgsl` | Dust in the blades and round the lanterns, in place of the storm |

**The doll's house.** The camera stands above the ceiling, and in the near half behind the wall. `over()` in `place-ringers.js` takes away all above 6.75 m and every wall the eye is behind (east and west: comes near to) down to its panelled foot; `overStair()` does the same for the stair. **Nothing lies beyond the walls:** `rim.glb` is only the cut stone and the sawn posts one looks down on, darker towards the outside, and then it is dark. The stair is dark too until the hero comes to the arch (`STAIR`, set in `Ringers.hide`) or it is seen through the opening. A lantern on a wall that is gone keeps its light, its flame and its glow go. The fight's dust stays indoors as well: `hold()` slows each grain so that it stops at the wall, and drops what would be born beyond the walls or over a cut one (`gpu/fight-fx.js` asks `world.own.hold` if there is one). **The dead are never opened:** the hanged men, their clothes and ropes have no part in the see-through of the other places, at any setting; one may stand before the hero for a moment. The numbers of the walls stand twice: `python tools/vista/ringers/25_check.py` compares.

**Light.** One big lantern on a chain (`middle` in `anchors.json`, 4.25 m up) throws the shadows of the ten outwards over the boards; one on an iron stand before the south bench (`south`) lights the two front men from the side the camera sees; two hang before the clock (`keeper` at its weights, `works` at its wheels) and are all that its brass has to shine with; the small ones on the walls only make pools, or they would wash those shadows out. Strengths: `K` in `place-ringers.js`.

**The fight in it.** He sleeps at (0, 0, -4.2) and wakes when the hero comes near, not at the door. `leave` in `place-ringers.js` (16.5 m from his home, and 6 m from him, for 2.5 s) is when he gives the hero up, on the stair or beyond; he turns round if the hero comes back, wounds and all, and is whole again only at home. A place without `leave` keeps the old rule. `fight()` in `ringers.js` lets every ring of his run on through the room at 13 m/s and push the ten and the clock's weights, and hands the hero's strokes to `strike()`; his body pushes too, dead it does not. Nobody carries a hanged man along: he is turned aside off the runner's line and swings back (`shove`, at most 1.9 m/s). Tests: `node tools/vista/ringers/95_fight.mjs`.

**Told to the sound** (`['detail', name, position]`, iron, wood and hemp only; their sounds are in `snd/ringers/`, played by `sound.js`, and the main thing in there is the clock): `clock_tick`, `clock_tock`, `clock_ratchet`, `rope_creak`, `body_brushed`, `body_struck`, `body_knocks` (against a wall or the clock). `clock_tick` and `clock_tock` come at the two ends of the swing, the moment the wheel is let go; `clock_ratchet` with the falling hand. `node tools/vista/ringers/98_clock.mjs` compares them with what is seen.

**What to look at:** `gpu.html?place=ringers&view=` `picture middle north east south west south_east under door landing stair passage room ceiling arch shutters clock floor steps dead dead2 dead3 dead4 dead5 fight`.

## Memory

The files stay small to load (webp, avif), but a card can only draw from points that lie open, and a picture of 4096 x 4096 then takes 85 MB. So the card packs every picture itself, the moment it arrives (`press.js`: BC7, all its smaller sizes too, about 8 ms for 2048 x 2048), and gives the open one back. Everything that is loaded with `assets.tex`, `set`, `glb` or `fit` goes through it, in every place and fight: nothing to do for a new one. A loader of your own: `.then(g=>assets.fit(g))`.

| 1920 x 1080, High | on the card before | now |
|---|---|---|
| Court | 3.07 GB | 1.80 GB |
| Shrine | 3.53 | 1.88 |
| Choir | 2.73 | 1.92 |
| Field | 2.96 | 1.79 |
| Ossuary | 3.23 | 1.78 |
| Glassworks | 3.29 | 1.70 |

That is all the browser holds on the card (Windows' own counter for its process). The page itself holds 1.2 GB less in the computer's memory: of a picture from a model only 96 x 96 points stay behind, which is what `stone.js` reads. Loading takes up to half a second longer; painting the surfaces is a quarter faster.

What it loses: `node tools/vista/gpu/press.mjs assets/court` compares every picture point by point (47 dB on the average; fine cloth and soil in the normal maps least, 27 to 31). From the game camera nothing of it is to be seen. `?press=0` loads without it, to compare. `needsUpdate` on a packed texture still brings a new tiling or filter, but never another picture: whoever wants to draw into one makes his own texture. A card that does not know BC7 (some phones) keeps the open pictures.

## Baking


`node tools/vista/gpu/bake.mjs` (half a minute; needs `npm i meshoptimizer` in `tools/vista`) writes `baked/shrine.bin`. Do it after anything in the place has moved, been added, tinted or modelled anew, and after changing how much snow lies or its colour in `look.js`. Lamps, fires and all other numbers in `look.js` do not need it. If it is forgotten nothing breaks: the game notices, says so in the console, works everything out while loading (10 seconds instead of 5) and draws the full shapes.

## Ice on the frozen (frost_bind)

`frost-bind.js`, `wgsl/frost*.wgsl`. The fight says who is frozen (`F.frost.active`, `F.frost.onCast`, list at the top of the file); this only draws it and needs no line in any enemy. While nobody is frozen no pass runs.

| | |
|---|---|
| `frost-mask` | the frozen bodies once more from the eye, with the shapes their shadows are drawn with: whose pixel is it. Meshes marked `noShadow` are added by themselves |
| `frost-skin` | the frost itself: nothing stands round him, what he is made of is changed in the surfaces of the picture (`g0` colour, `g1` normal and kind, `g4` the wet film) before any light falls on them. Dark glaze in the hollows, white rime on edges and in feathers, snow on what looks up; it keeps his shape to the pixel, fits every enemy at any size and is lit as the snow beside him. It runs over him from the side of the cast in a third of a second (`delay2`). Its white is colder than the snow's: under a torch snow has the colour of bone |
| `frost-icicle`, `frost-hang` | what hangs from him: 48 places for each, looked for on the undersides and sides of what is seen of him where there is air below; they keep their place and grow in the first second. Drawn as slim cones into the same surfaces, with depth |
| `frost-crack` | the blow itself: from the wound a crack races over him while he still stands (`ICE.hold` in `js/fight-dead.js`: .07 s, .028 s more for each further one the same swing kills, so they go one after another). Dark gaps between plates, white crushed rims, his own surface in between. Drawn on the finished picture, after TAA, which would smear four pictures away |
| `frost-seed`, `frost-shard`, `frost-puff` | 720 pieces of what froze for each of up to 16, begun on what is seen of him and in its colour (packed into `B.p.w`, `hex`), no state (place and turn follow from the time alone): lumps with a raw break and hoar on them, grains as streaks, the last ones (from 600) spurts of snow where lumps come down. How hard he was struck (`f.b.z`, .45 dagger, 1.06 longsword, 1.5 Mjolnir, to 2.4) says how far they fly along the blow; up to three hops, a skid, gone after 2.25 s (`LIES`). `frost-puff`: 32 puffs of ice powder, a body of it where he stood, some with the blow, some snow off the ground; hangs and falls in under a second. All of it lit by `lit` and `bounce`, lumps glint as they turn past a lantern, nothing shines by itself |
| `frost-mark` | on the ground's own colour, before it is lit: the way of the cold (`path`; what grows is `frost-way`, for land and water alike): frost shoots out over the ground in the wedge of the cast in a third of a second, crystal by crystal, cracks into plates, and each shrinks away by itself: nothing of it 1.5 s after the breath (`GONE`), however long the ice holds them. On water it is `frost-skim`, laid over the lit picture after the sea: a skin that breaks into floes, and round whoever stands frozen in it stays as long as he does. Look at both with `tools/vista/relics/frost-path.mjs`; a little hoar round the feet while he stands frozen (`hoarOn`), then the wet mark where he burst, faded after 1.5 s. Each is drawn only over the piece of the screen where it can lie (`seen`, `cut`), and so is the cold air |
| `frost-gleam` | the same path at night (`crust` in `frost-way`): on snow by lamplight white says nothing, so there the frost is a glassy crust, darker than the snow and paler than wet stone, with black cracks; every plate leans its own way and throws each lamp and the moon back (added after the light, no such pass in a place with a sun: `SUN` in `frost-bind.js`), and thin vapour rises from its edges as it goes (`frost-map`, `late` in `frost-air`) |
| `frost-map`, `frost-air` | under the breath: where the cold air lies low over the ground, stopped by `clip`, and a walk through it on half the pixels, lit by the place's own light. 7 m in about a third of a second, gone within a second and a half |
| `frost-breath` | what the three below share: the numbers `frost-jet.js` writes, how far the breath is (`comes`, the same as in `js/frost-bind.js`), when it sweeps where, how white cold vapour is by the light that falls on it (`cold`, `white`) |
| `frost-jet` | the breath itself, out of the mouth of his mask (`F.breath.mouth`, `js/still-breath.js`): a walk through one body of vapour on half the pixels. A dense stream that follows his mouth from left to right, round it the wedge the rule freezes; what is farther out left him earlier. It leaves as one tight jet and opens within an instant. `body` says where it is: coarse billows push its sides and crown out, and the outer layers hang back, so it rolls. It is asked twice more towards the light (at every other step when it is over 6 m from the eye), which makes the lit rims and the dark insides. Long strides through empty air, short ones inside it and near the eye. Stopped where the rule's rays stop. Before it leaves: the air he draws in. All of it gone 1.3 s after it left him |
| `frost-bits` | 1500 needles and flakes that fly in it, 420 that are sucked into his mouth before, 14 puffs of steam before his mask afterwards. No state: place follows from number and time |
| `frost-rime` | his mask, hood and shoulders white for a moment, laid into the surfaces before any light falls on them |

**Who dies in the ice leaves nothing** (`js/fight-dead.js`, `crumbles` and `shatters`): no body, no bones, no thrown thing; he counts as dead at the blow. Killed without ice he falls and lies as ever. The small Broken Wheels do the same (`js/fight-pack.js`). Bosses do not shatter: struck dead in the ice it melts off them, quietly, and their deaths are their own (`ordinary` in `js/frost-bind.js`).

`node tools/vista/relics/frost.mjs --out dir --enemy dead --near 3.2` takes pictures with numbers of its own instead of the fight's; `frost-check.mjs` asks that nothing runs or stays when nobody is frozen. `frost-real.mjs --wait 1.2` plays it as a person does, in real time with nothing set: F, that many seconds, one swing, and somebody must burst. `frost-play.mjs --enemy dead` plays it with the real rules: F, held (the dead 3 s, bosses 1), thaw, a deadly blow in the ice, begun anew. `breath-look.mjs --out dir [--near 1] [--time 13] [--hands dagger+longsword] [--unique harvester] [--was commit]` makes a sheet of the cast itself, or a film. `frost-kill.mjs --out dir` looks at the picture itself: bag, F, longsword, the game's own camera; four moments drawn with the ice and without it: his own shape, frozen all over and not shining while he stands, many small pieces, nothing left at the end (`--tier Medium`, `--torch 0` for a dagger in the torch's place; `--was 787ebdf` shows it failing with the thick blocks; `--film 1` keeps every picture; `--cost 1 [--many 3]` measures). `frost-passes.mjs` says what each pass costs, `first-cast.mjs` which pictures of the first cast take long, `frost-stills.mjs` compares the look with a commit, `frost-blow.mjs --out dir --with longsword|dagger|mjolnir|pistol [--was commit] [--film 1] [--near 1]` the moment of the blow in any hand; numbers in `FIRST-FREEZE.md` there.

## Tools (`tools/vista/gpu/`, Node; no window, no sound)

`shot.mjs` pictures, `strip.mjs` WebGL and WebGPU side by side, `film.mjs` a film while walking, or of the night going by (`--time 17 --rate 38`), `hours.mjs` a sheet of places at hours (`hours.mjs out.jpg --hours 17,22.5,3 bridge landing`), `perf.mjs` speed, `stable.mjs` what flickers (`HOUR=20 TIME=.7`: while the clock runs), `keys.mjs` presses every key, `quiet.mjs` frame rate per second next to what other programs draw, `storm.mjs` storm motion old against new, `soak.mjs` memory over time, `wgsl.mjs` compiles all shaders in seconds, `press.mjs` what packing takes from a picture (Memory), `passes.mjs` what each pass costs whatever else the card is doing, `crowd.mjs` what one, two and three enemies cost, `bake.mjs` see above. `view.mjs` photographs an enemy in the viewer, plays his moves and says what each pass costs; `bend.mjs` holds every body bent on the card against the same body bent by the script, in mm. For the fight: `fight.mjs` runs code in it and takes pictures, `beside.mjs` puts WebGL and WebGPU next to each other, `fight-perf.mjs` frame rate while a bot fights, `fight-passes.mjs` what a toll, a rush and a turn of the scythes cost pass by pass, `fight-script.mjs` where the script's time goes, `seen.mjs` whether the hero is to be seen while an enemy passes before him, `edges.mjs` whether he and the enemy beside him are to be seen along every walkable edge (`--step 1.5 --to .5`, then `--from .5`: half the place in 40 seconds each; `--whole`: with the glass standing), `versus.mjs` one shader (or number) against another in the very same moment of a fight: cost, and how far the pictures lie apart. The moments are in `moments.mjs`.

## The enemies one by one

`game/vista/gpu-view.html?who=hand|door|lady|wheel|crow|bell`: the shrine, the enemy, and the hero to walk round him. Buttons or 1 to 9 play his moves, V goes through the views (front, back lit, side, behind, above, then those of the shrine), C the camera of the game, X quarter speed, G what each pass costs. Nobody is hurt here. Door, wheel and crow bring the stages of their old viewers (`js/lastdoor-stage.js`, `brokenwheel-stage.js`, `scythecrow-view.js`); bell, hand and Lady have theirs in `view.js`. `&view=front`, `&shot`, `&tier=` as in `gpu.html`.

## The fight

`game/vista/gpu-fight.html` is `fight.html` with this renderer: the hero against the Bellwraith, the Broken Wheel, the Scythecrow, the Last Door, the Bottled Hand or Our Lady of the Fallen Window, chosen on the page or with `?enemy=wheel`. The clock is the one of `gpu.html`, everything else is as in `fight.html`. Rules, enemies, sounds, bars and camera are the very same files (`js/fight*.js`, `js/bellwraith.js`, `js/brokenwheel.js`, `js/scythecrow.js`, `js/lastdoor.js`, `js/bottledhand.js`), unchanged. The page's import map hands them the files here wherever they ask for something that draws:

| They ask for | They get | What it does |
|---|---|---|
| `js/fight-fx.js` | `fight-fx.js` | Takes the original, lets it work everything out (rings, camera, lamps, every grain that is born), and draws what it worked out. `fight-shim.js` stands in for the WebGL pass the original would make |
| `js/bellwraith.js` | `foes/bellwraith.js` | The original, with cracks, glow, shiver and ash as node materials |
| `js/scythecrow-gl.js` | `foes/scythecrow-gl.js` | His cloth and its burning edge, the trails of the scythes, and the fire he ends in |
| `js/lastdoor.js` | `foes/lastdoor.js` | The original, with embers, cracks and ash as node materials |
| `js/lastdoor-light.js` | `foes/lastdoor-light.js` | The light behind him: seam, flood, spill, beam (`wgsl/door.wgsl`) |
| `js/bottledhand-gl.js` | `foes/bottledhand-gl.js` | Glass, fluid, eye, shards, splash (`surf`, `clear`, `bottle`, `shards`, `splash`, `caustic`) |
| `js/lady-gl.js` | `foes/lady-gl.js` | Her window, gaze, tears, loose panes, pillars (`window`, `window-map`, `lady`, `skirt`, `panes`, `high`) |
| `js/fight-choir.js` | `../js/place-choir.js` | The Sunken Crypt Choir in place of the bare floor (above) |
| `js/material.js`, `js/pipeline.js`, `js/shadows.js` | the ones here | as in `gpu.html`. The Broken Wheel needs nothing else |

Should an enemy fail to load, the page says so in plain words and the menu leads on to the others.

What an effect is on this renderer:

- **Toll** (`wgsl/toll.wgsl`): the ring is a hoop of light. `light.wgsl` lets it fall on stone, snow, bodies and the wet film, `air.wgsl` on fog and torn-up dust, `sprite.wgsl` on every flake. The last two rings have shadow maps of their own (`world.tolls`, two more places behind the 32 lamps), so posts and the hero throw shadows that turn as the ring passes. The enemy it came from throws none. `blow.wgsl` lays the sharp line of the front, the bent air, the warning before the blow, the marks on the ground and the stun over the finished picture; it only runs while one of them is there.
- **Grains and clouds** (`grain-move.wgsl`, `grain.wgsl`): only births are sent, the card moves them, lets them land on the ground and stay there. Sparks light what they fly past. With every flake the rules ask for go two finer ones.
- **The bell before the blow** (`gleam.wgsl`): light wells up under the rim and stands in the driven snow, driven by the same `glow` that heats the bronze.
- **Warnings on the ground** (`blow.wgsl`): the landing circle, the reach of a toll, the eye and the pulses of the Hand, split stone. The rules only give numbers (`uTell`, `uBand`, `uEye`, `uPulse`, `uSplit` in `js/fight-fx.js`, copied by `fight-fx.js`). A line has to be read in the brightest spot there is: it burns the brighter the brighter the ground is (`LIFT`), and a dark seam runs beside it (`seam`). Line against ground, WebGL > here: landing circle by the fire 4.7 > 5.3, on torch-lit snow 2.5 > 3.6; reach of the toll 3.1 > 4.2, its ring 2.8 > 3.1. **A new kind of mark in `js/fight-fx.js` needs its lines in `blow.wgsl`.** The eye of the Hand is a pool here: with each of the five beats one tongue of the bottle's liquid crawls in from the exact rim, wet, lit by the lamps; shut it is black with a bone-pale rim. `uPulse` only lights the stones it passes.
- **No light on enemies but the place's own**: nothing outlines them, in no colour (the owner's rule, design/VISION.md). They are read by fires, lamps, moon and candles, and by the warnings on the ground. `MIST` in `fight-fx.js` keeps the Bellwraith's own light out of the air in front of him.
- **Blade** (`edge.wgsl`; longsword and dagger: `pair-cut.wgsl`, see The combined moves), **scythes** (`steel.wgsl`): triangle strips in the flames pass. The scythes leave seven thin threads of brushed steel, bright only where a fire, lamp or the moon really mirrors in them, a short smear right behind the blade, and driven snow; no surface that one could take for glass.
- **The hole round the hero**: `surface({see:'props'|'foe'})`, grain by grain in the G-buffer; the big flame opens too. Court and glassworks: `see:'place'`, with a soft edge (The opening, in the court's chapter).
- **A burning body**: a third gas simulation, fed by up to 16 spots (`fires.add({points:16})`, `sim.fuel`).
- **The Last Door** (`door.wgsl`): the doorway is a sheet of light of its own shape, not a lamp: surfaces get what of it they can see, past the leaves. His two lamps carry the shadows, so posts and hero throw long ones that swing with the leaves. The beam lights snow and stone as a line, stands in the fog as thick as the haze is there, and every flake that drifts through it lights up (`uRayA/B/C`, `rayAir` in `toll.wgsl`).
- **The Bottled Hand** (`bottle.wgsl`): drawn over the finished picture ("clear glass" pass) from a copy of it. Every pixel follows its ray through glass, fluid, eye and out again, and looks up in the copy where it leaves; the fluid swallows red and blue on the way (`SIG`), so it is dark where it is deep and clear at the rim. The surface of the fluid is a plane that tilts with him, with a meniscus that climbs the glass. The lamps' light through all that lies on the ground as a caustic (`caustic.wgsl`). The shards are clear pieces with the same refraction (`shards.wgsl`).
- **The Lady** (`window*.wgsl`, `lady.wgsl`): her skirt is shut to every lamp's shadow map; what comes through her panes is laid on top in their colours, from the fire inside her and from lamps outside, on snow, stone, wet film and in the haze. The fire inside has a second shadow map that leaves her out, so hero and pillars stand dark in the colours. Her gaze is a fan of light with the shadows of its lamp, also in the air. Tears light what they fly over.
- **The Lady in the crypt** (`lady-fx.js`, `lady-marks.wgsl`): a pass between her light on the floor and her glass, only while something is there. *Gaze*: a warning first draws the outline of the fan from her feet outward, the shadows of the pillars already in it; then all water in it burns gold and glitters, and the wedge behind a pillar is black to its very end with a thin bright edge, brighter where the hero stands in it. *Tears*: a ring of coals as wide as it will burn, a second one closes in, then crusted fire on the water. *Panes*: a cold line runs out from each the way it will fly. *Her death*: the round window (`assets/choir/rose_window.webp`) burns its way through the water from the middle outward; vault, piers and hero are lit by it from below (`aglow`), he most of all, and the glass under him goes dark in his outline as the camera sees it; it stands in the haze (`shaft.wgsl`, `risen`). Warnings that other enemies use as well (landing circles, lanes, reach) come from `blow.wgsl` as everywhere.

**Bodies are bent on the card** (`bend.js`, `bend.wgsl`). Every enemy brings a `Bend` of his own in his file; its `run` stays the truth. `world.bends(enemy)` takes the loop over the points out of it and does it in a compute pass that reads the same bones, waves, shiver and flinches and writes place, place before and normal into the buffers three draws from. Same corners to within .001 mm (crow .6 mm, in cloth that flies). **Whoever changes a formula in one of those loops changes `bend.wgsl` as well** and runs `bend.mjs`; until that is done `?bend=0` in the address lets the script bend again.

**Where a file of an enemy can hook in** (all lists on `world`): `early(encoder)` before the shadows; `lays(pass)` adds light onto the lit picture, before haze and smoothing; `shine(pass,depth)` adds onto the finished one; `clear {on(),draw(pass,depth,picture)}` for glass; `aside` shadow maps that leave somebody out (then `world.setTier(world.tier)`). `userData.noShadow`, `userData.lamp=i` (not in that lamp's map), `userData.shadowRoot` (falls on its own).

### The combined moves

`pair-fx.js` draws what the moves of both hands do. `weapons-plain.js` asks `fx.pairs(A,S)` once; from then on it only listens to the events of `weapons-skills.js` (`does`, `caught`, `burn`, `hit`, `swing`) and reads `A.fire.on` for whoever burns. No rule knows of it. Before and after: `tools/vista/weapons/shots/pair-*.jpg`.

| | |
|---|---|
| torch and dagger | `wgsl/pair-gas, -move, -div, -jac, -fire`: one body of gas in 64 x 40 x 44 cells of 7 cm that stands where he threw it and lives 2.3 s. The serpent's fire made small, but open on every side except the ground: with her closed walls (`serpent-jac`) the throw piled up against the end of its box. It parts before whoever stands in it (`A.targets()`, up to four) |
| the catch | `tear()` and `wgsl/pair-torn`: torn sparks and one hard flash (lamp `fight:'pair'`, casts shadows). In their first .13 s the sparks show through up to .75 m of whatever leans over the blow |
| whoever burns | `wgsl/pair-cling, -burn`: up to 24 flames for each body, 8 bodies. When one catches fire a kernel looks once at all of its skin and picks the places (`choose`); from then on every flame rides on its triangle, also where the card bends the body. Without a body it can read, a ring round the mark. All that burn share one lamp (`fight:'burns'`, no shadow) |
| every strike with longsword or dagger, double cuts, shove | `wgsl/pair-cut`: the way of each blade as a thin torn glint in the colour of the light that is there, brightest near the point, gone in .1 s, none where the blade moves slower than 6 m/s (`steel(n)` in `pair-fx.js` says for whom; the torch and the Thorn-iron blade keep `edge.wgsl`). In a move of both hands also dust by the weight of the weapon (`Grains.puff` kind .25: dry earth, at full strength) |

- They run on real time, not on the fight's: a blow that holds time (`stop`) holds the bodies, while sparks and fire fly on. Only the streak of the blade hangs with it (.2 of the pace).
- A light as sudden as the catch left black squares on the ground: the history of `taa.wgsl` was held to colours it had never seen. `pipeline.sudden` (from `fx.sudden`) sets `uCut` to .4 for those pictures: tighter clamp, quicker blend. 1 is still a cut, 0 nothing.
- Both lamps lie parked far below the ground when nothing burns and cost nothing then. Only places with a `fight:'hit'` lamp get them. While the thrown fire outshines it, whoever burns gets no lamp of his own.
- At 2560 x 1440, High, his own passes in the vault: the gout at its peak .31 to .33 ms (light .08 to .10, shadows .08, fire .08, gas .05, glass .02, flames .01), a burning enemy .05 to .07 ms, the catch .17 to .2 ms for a fifth of a second.

### The Hanged Man's Hand

The relic whose skill runs out from him as black water with arms in it: up to twelve round the serpent, one for a small enemy, three for a big one that can be taken in one place only (`mates()`: two of them are for the eye alone). `js/relic-hand.js` is the rules and the clock (plain numbers, no three.js); the rest only draws what it says.

| | |
|---|---|
| `js/relic-hand.js` | `Hands`: how far the water has run, where the ground breaks, what each arm does (under, rise, reach, shut, hold, torn, open, sink), how big it is and whether it comes up low or high, and `aim(arm)`, where its palm wants to be. Seconds in `TIME`, lengths in `ARM`. The line in `weapons.json` says how many arms, how long, how far |
| `relic-flood.js`, `wgsl/relic-at, relic-flood` | the water. Once, when it is called, the shortest way over this ground to every spot within 16 m is worked out (132 x 132 squares of 25 cm; a step higher than 42 cm stops it, a brink too), so that it runs round things and over small steps. Its waves are those of the crypt's water (`pool-*`) in a 512 map of its own. One pass over the lit picture: a film some six centimetres thick with a lip at its front; what lies below is swallowed after a finger's breadth; it mirrors the last finished picture along the ray, a ring of fire where the ray meets it (`place.fire`), lamps, moon (red over the field), and whatever small lights the place has behind `wax-none`. Ripples finer than a pixel are left out (`rip`): with them the picture falls into blocks. The colours of the fire on it stand in `streaks` and `mirror`; more of it, and the water looks like embers |
| `relic-arm.js` | an arm: one arch over all its bones, never a corner. The model says how much of the bend each bone may take (`bend` in its extras); the arch is then the one number that brings the palm where it is wanted, 86 degrees at the very most (`MOST`), and the arm leans out of the water toward its work, forty to seventy degrees steep and never upright. The hand is never more than 55 degrees off the forearm's way, the plane of the arch takes part of its turn, the rest is spread over the forearm; it turns at most 13 radians a second. Fingers close joint by joint until each lies on a round thing of radius `r`; ropes are points on a string. The lowest metre stays under black water: it is drawn up round the foot like a skirt (`swells` in `relic-flood`, twelve) and clings to the skin above it (`soak`). Bent on the card like every soft body (`bend.js`). Its shadow is thrown by a body four centimetres thinner, or every flat side of so big an arm shades the next |
| `js/serpent-grips.js` | where the serpent can be taken hold of, how far any point is from her hide (so that each finger lies on her scales), and `lie()`: how her neck bends and where a head comes to lie when it is pressed down: some three metres from him, beside or behind him, not toward the eye, her neck out of the line from there to him, the skull never on her own coils (no blade gets up there). These pull against each other: whoever changes one weight counts afterwards how often a head cannot be reached and how often she lies before him. It weighs some hundred ways to lie for each head, once, when the hands are called, and the way there as well as the place: not through her own coils, nor through the other neck. Both heads are thought out together (`mate`), each to its own side. Not behind her coils, where he would not see it, and not so far off that he cannot run there and strike. From on top of a pile the neck dives (`fall`): five pitches so steep that the skull ends on the ground. On the processor both heads together take 1.2 ms where she lies flat, 10 ms at worst in a knot, once in a cast |
| `relic-bits.js`, `wgsl/relic-bits` | water, clods and straw it throws up |
| `relic-hand.js` | puts them together: `RelicHand.load(world, {arms})`, `follow(hands)`. `fight-fx.js` asks for twelve against the serpent, else for three |

**Models**: `assets/relics/hand/arm-a.glb` (heavy: whatever holds a head), `-b`, `-c` (the others), `-far` (light, for the small ones behind). Each is used for a left and a right arm. A new one: its name into `THERE` at the top of `relic-arm.js`, where also stands what a model must bring.

**The ring**: heads first, each with a second hand close behind it; the rest is spread over the whole body. What takes a head is 1.75 times as big as modelled (`size` in `serpent-grips.js`), the others 1.35 near him to .95 far off (`ARM.rest` in `js/relic-hand.js`). A hand that comes from above is tilted over what it presses (`ARM.over`): the wrist stands high, the fingers go down the far side; on a head it sits behind the eyes (`CROWN.at`), so that the snout stays to be seen. All break out within about 1.2 seconds, none before the water is there. A quarter of a second before one comes up it is looked at once more whether what it was sent for is still there; if not, it comes up elsewhere or not at all (`again`). One is torn off halfway. They let go one after another, the farthest first, the heads last. An arm that holds a body near him comes up low, its elbow in the water: a standing one is a post before the picture.

**What an enemy needs** (in his Mind, `fight-foe.js`; the Bottled Hand in `js/fight-hand.js` is the example, eleven lines):

- `grips()` gives the places where one can take hold of him just now: `[{id, name, x,y,z, nx,ny,nz, r, ax,ay,az, head}]`. `x,y,z` a point on his skin, `n` which way the skin looks there, `r` how round it is (spikes and scales counted in, or the fingers sink into them), `a` which way the limb runs (left out: round like a skull), `head` what bites, `id` the one of his `targets()` a blow there meets, `name` always the same for the same place. Asked every moment: the fingers stay on a body that moves. Long bodies: one about every 1.5 m, heads first.
- `seized({name, head, to, k, for})` is said every moment while the fingers are shut: this grip is to be drawn to `to` with strength `k` (0 loose, 1 pressed down). Not said any more, he is free. He gives back `false` if he cannot be held just now (he is asked again), or how hard he pulls against it, 0 to 1: the arm strains by it. It is not called `hold` because the serpent's Mind has a `hold(dt)` already.
- Without `grips()` the arm takes the head of each of his `targets()`. Without `seized()` he stands open to the blade while it lasts, but nothing keeps him there: he walks on, and beyond an arm's reach he slips out of the fingers.
- `lie()` on a grip, if he knows better than "before the hero" where that place of him will lie: `{x, z}`, asked once, when the hand goes into the ground. Up to seven metres beyond `seize` he is taken all the same if that place is near enough. A head that has it may be twelve metres over the hero, anything else eight: it comes down by itself.
- `mired(seconds)`: the water is under him. So long, until the hands are on him, he should come no farther and strike at nobody; whoever has no `mired` just walks on.

**What the serpent does for it** (`js/fight-serpent.js`, on top of the Stomp's stun, so there is one way to lie stunned and not two): from the key on (`stamps`) and until the hands have shut (`mired`, `mires`) she stands still, breaks off whatever she was at and rears both heads; nothing of hers hurts him or throws him about. Stopped in the middle of a sweep or a loop she lies in a knot, and throws it open when she is free (`loosen`): without that her coils pile up eleven metres high. The first head seized calls `thrown({k:.5})` (or her body, held for .6 s, if no hand reached a head); both heads get `h.o.to` = `{x, z}`, where the middle of the skull shall lie, `h.o.lie`, the bend of the neck that brings it there (`side`: five turns, as in her poses), `h.o.held` 0 to 1, `h.o.pull` 0 to 1 (how hard she pulls just now); the clock of the stun stands still while a hand is shut (`out.t`), and she does not uncoil (`s.closed = 0`). The wrapper round `s.want` in `view()` steers the neck by that. **Whoever rebuilds her has to keep, or put in its place:**

1. In `stun` with `h.o.to`: the neck swings aside first and goes down after that (from above, .3 to .4 s), so that the skull does not come down on the hero; its middle ends within half a metre of `to`, the chin on the ground (skull centre some .9 m up).
2. While `held` is over .5: jaw shut to .06 or less, the head bucks 20 to 40 cm with `pull` and does not wander; the body strains and may ripple, but does not travel, nor spring open.
3. Let go, it rises where it lay for half a second and only then turns to him, or it pushes him about.
4. `s.spine.S`, `s.skin`, `s.necks[e].x/z/base` and `s.heads[e].pos` go on meaning what they mean: `serpent-grips.js` reads them.

- She lies as the hands press her, not as the Stomp froze her: `seized` clears `s.down` (the pose the Stomp keeps while she lies stunned) as long as she is held. The Stomp alone, and her death, keep it.
- The smoke volume of the field ends 10.9 m up, and the fires' light was read out of it: whatever stood higher went dark at a line. `overhead` in `thru-field.wgsl` goes on above it with the fires' own fall-off; below 10.7 m nothing is different.
- Arms never break out between him and the eye (`Hands.arm`). The eye is asked for once, when the fist is down: a script that moves the camera before that gets a ring laid out for the wrong camera. Move it afterwards. Should the camera turn so that one stands before him all the same, it opens round him as places do (`skin` in `relic-arm.js`, `before` in `relic-hand.js`).
- Whoever draws over the lit picture before the glass and the flames can do as the water does: `world.flood = (encoder, pipeline, picture) => picture`; null: nothing happens.
- **His kneeling move**: `cast()` is the moment the hand touches the ground, and it is said by the event `"do":"hands"` in `weapons.json`. He plays `kneel`, with the Thorn-iron blade `thorn_kneel` (`tools/vista/hero/README.md`): the fist is down at .42 s, there the event stands, and he strains on it until he is `free` at 1.30. Move one, move all. The heads are down some two seconds after the fist, so he is on his feet before them.
- **Cost**, 2560 x 1440, High, RTX 4070, with and without it in turns: 1.1 ms more while the ring breaks out (7.6 against 6.5 ms), 1.2 ms while twelve arms hold her (7.3 against 6.2 ms). Of that the water is .7, shadows .25, bending .14, the arms themselves .03; the script takes some two milliseconds of the processor. The card was not wholly quiet (6 to 47 % busy in the seconds before); a run with more going on beside it gave 1.1 and .6 and is not to be trusted. On a quiet card, with the smaller arms of before, it was 1.0. When it does not run: nothing.
- **Try it from any moment of a fight**, not only from a good one: `node tools/vista/weapons/hands-serpent.mjs [casts] [seed] [--shots sheet.jpg]` runs him about in the real fight and calls the hands again and again. Whoever changes her or `lie`, `mired`, `again` should run it with two seeds and look at the sheet: stills from one good start hid that she slid 26 m out of the hands. And `hands-high.mjs` beside it: she lies in a tight knot, her necks leave it three and four metres up, both heads alive or only one.
- To see it: `gpu-fight.html?enemy=serpent` (twelve arms) or `?enemy=hand` (one), E takes the relic up, Q uses it. Rules without a browser: `node tools/vista/weapons/hands.mjs`; against her in the real fight: `hands-serpent.mjs` beside it. Stills: `tools/vista/weapons/shots/hanged-*.jpg`.

### The Stomp (a relic)

`relic-stomp.js` draws it, `../js/relic-stomp.js` has the plain numbers (how the ground breaks, where each slab is at every moment, whom the wave has reached). It works in every place that has a line in `GROUND` (all eight have one: which meshes break, which ride along, the colour of its soil); a place without one does not get the relic at all (`fight-arms.js`). Slabs over a brink, a high step, a wall's foot or boards stay the place's own (`stays()`). When his leg goes up, the ground under him is looked at once from above; 91 slabs in six rings wear that picture until every one lies where it was cut out. The rules' ground stays flat: hero and enemies are only drawn `world.stomp.lift(x, z)` higher or lower (down to 1.75 m, the innermost ring).

Seconds, counted from the moment the foot strikes (T):

| T | |
|---|---|
| -.60 (`STOMP.lift`) | the leg goes up |
| 0 | THE MOMENT OF IMPACT. The plate under the foot cracks and gives a hand's breadth |
| .17 (`hush`) | the weight: the middle falls, rings of slabs are flung up one after the other (`run` 24 m a second), the wave runs out to 14 m |
| .7 to 1.1 | slabs and head-sized clods in the air, the curtain of soil at its highest; from here on he can be seen again |
| 2.5 | the last clod lies |
| 6.1 to 10.6 (`heal`, `whole`) | the ground closes |

**For whoever animates the stamp (Hugo):** the moment of impact is yours: `STOMP.lift` is .60 s, the `hits` of your clips, and T 0 is the sole on the ground. `hush` is still .17 s; only `heal` and `whole` are later than in the first version. He sinks 1.7 m between T .17 and .55; his feet are set on the slabs by `F.body.ground`.

What flies: clods, 64 of them as big as a head (`stomp-clod.wgsl`), thrown and falling by their weight, worked out beforehand so that none of the big ones crosses the line from the eye to him; soil in some 700 fingers of 200 lumps (`Crater.sprays`, `stomp-crumb.wgsl`), the tall ones in a crown round the edge of the hole. The dust comes .2 s behind it, thin between the eye and him, thicker behind him, and it is laid over the settled picture after the temporal pass, which would keep it for a second.

A clod that flies before the sky uncovers smoke that nobody has looked at yet, one noisy look per point: it stood there as a cloud of dots beside every clod. While clods fly (T 0 to 3.2) `sky()` sets the third number of `pipe.u.b3`, and `blur.wgsl` then fills such places from what lies beside them. At all other times that pass does what it always did.

In the wheat: every stalk rides on the slab its root is in, or is torn out and grows back while the ground closes (`stomp-wheat.wgsl`, taken in by `wheat.wgsl`; `world.pit.under` hands over the numbers). The ring of fire goes out over the hole and eats its way back along its own line until T 12.6: `own.blaze.smother(x, z, r)` in `field-fire.js`, r = 0 lights all of it again. The wave stands in `frame.uShockB` with a **negative** strength: `gale()` in `shock.wgsl` (stalks, flames) hears it, `shock()` (the serpent's mist, the smoke) does not, because there it stirred up a brown fog over the whole blow.

On the serpent: only what she offers is used. `lain(s)` lets her body sink into the hole (`Crater.bowl`, a smooth one without steps) and keeps the slabs under her down; `meets()` breaks the wave against her side, five rows of her body at a time, with frost off the cold half and ash off the hot one; `falls(e)` answers her `ground_hit` with a ring of earth where a head comes down.

What it costs (RTX 4070, 2560 x 1440, High, card at 3 % before the run, a still enemy; the whole picture takes 6.1 ms without it): +.7 ms at T .35, +1.1 while all of it flies (T .96 and 1.17), +.8 in the open crater; .9 to 1.7 ms of the processor; the slowest picture, at the blow, takes 13 ms. Nothing when it does not run.

`enemy.thrown({from, k})`: the wave has reached this enemy. `from` is where the foot struck, `k` how hard (1 beside it, .34 at 14 m). Optional; the Bellwraith shows one way (`fight-bellwraith.js`).

### Bringing the next ones in

- **Last Door**: is in, with everything.
- **Bottled Hand**: is in, with everything.
- **Lady**: is in, with everything, in a place of her own.

**A new enemy** needs nothing here if his surfaces come from `fromGLTF`/`surface` of `./material.js`, he changes them only through `material.uniforms` (`uEmit uAlpha uSnowK uTint uSat uMetal uRough uNS`), and he comes in through his own `enter(world)`: `world.dress()` gives stiff parts, bent bodies (`userData.own`, attribute `aPrev`) and chains (InstancedMesh with `aPrevM`) their shaders and shadows. GLSL of his own needs a file in `foes/` with the same exports and a line in the import map; `surface({paint})` is where such a surface puts its marks. Things that only shine set `root.userData.shine = world => (pass, depth) => draw`, or push such a function into `world.shine`.

### What reaches into WebGL and should not

These places in the shared files work here only because a file here pretends to be what they expect. They are worth cleaning up on that side:

1. `fight.js`, `Arena`: reads heights with `world.r.readRenderTargetPixels(world.shadows.roof …)`. Should be `world.top(x,z)`, given by both worlds.
2. Done: what happens (rings, booms, camera, lamps, births) stands in `js/fight-show.js`, the same on every page; its numbers (`SIGNS`, `SEE`) are read there as they are. `DARK` in `js/fight-fx.js` is no longer asked for by anybody here and can go.
3. Its constructor takes `pipe.p.haze`, `pipe.t`, `pipe.G`, `weather.scene`, `weather.u.uOut` and `world.flame` for itself.
4. Flames are pushed by writing `uLean`, `uAt`, `uPow` into `world.cards[].uniforms` and `torch.card.material.uniforms`, `torch.lv`. Should be one call, `fire.shove(x,z,k)`.
5. `bellwraith.js`, `scythecrow-gl.js`, `lastdoor-light.js`, `bottledhand-gl.js`, `lady-gl.js`: marks are patched into the shader text by replacing lines of it. The pattern of `scythecrow-gl.js` (all GLSL in one file that can be swapped) is the good one; `bellwraith.js` keeps its patch in the same file as his body.
6. `fight-cast.js` has no way to pass `material` or `gl` to an enemy, so the swap has to happen by file name.
7. `lastdoor-light.js` takes `world.pipe.G`, `weather.u.uOut` and `world.flame` for itself; it runs here against a stand-in (`foes/lastdoor-light.js`).
8. Sums that exist twice, once in a shared file and once in WGSL: the loop in every enemy's `Bend.run` and `bend.wgsl`; the cut of the Lady's skirt (`js/lady.js`) and `window.wgsl`; `SKIN` in `js/hero.js` and `skin.wgsl`. Nothing warns when only one is changed, but `bend.mjs` finds the first.
9. `js/lady.js`, `Drops`: tears are wound inside out and their normals point inwards. Harmless while they only glow.
10. `tools/vista/lady/stage.mjs` and `hand/stage.mjs` show neither hero nor torch, so pictures from there and from here differ in light.
11. `tools/vista/fight/bots.js`, `LEFT`: reads the hero's pixels out of the WebGL pipe, so the five `-seen` tests stop with an error on this page (`FIGHT_PAGE=gpu-fight.html`; all others run). `tools/vista/gpu/seen.mjs` asks the same here.

### What it costs

High, 1920 x 1080, RTX 4070, a bot playing (`fight-perf.mjs`). fps: only the seconds in which no other program drew are counted. ms: the whole picture on the card, first pass to last (`fight-passes.mjs`); "before" is the round in which the three fights came over.

| | fps | ms before | ms now |
|---|---|---|---|
| Bellwraith, waiting | 126 | 9.7 | 7.8 |
| Bellwraith, one toll | 115 | 10.2 | 8.5 |
| Bellwraith, third of three tolls | | 10.3 | 8.5 |
| Broken Wheel, rush | 109 | 10.0 | 8.4 |
| Broken Wheel, crash | | 10.1 | 8.3 |
| Scythecrow, scythes | 112 | 9.5 | 8.2 |
| Scythecrow, burning (both at the shrine; in his field see below) | | 9.7 | 8.1 |
| Last Door, waiting | 128 | | 8.1 |
| Last Door, beam | 116 | | 8.9 |
| Bottled Hand, waiting | 127 | | 7.9 |
| Bottled Hand, taps and leaps | 114 | | 8.1 |
| Bottled Hand, camera of the game (viewer, full size) | | | 9.0, close up 11.7 |
| Lady, standing / her gaze (viewer, full size) | | | 10.4 / 11.1 |
| Bottled Hand in its ossuary, 2560 x 1440: waiting / taps and leaps | 100 to 105 / 92 to 101 while others drew 12 to 33 % on the same card; at 1920 x 1080, card to itself, 127 in the fight | | 8.3 / 8.3 |
| Lady in her crypt, standing | 124 | | 7.2 |
| Lady in her crypt, a whole fight / looking, weeping, turning | 93 to 100 / 95 to 103 | | 7.9 to 8.2 |

Where it went, third of three tolls, ms before > now: light 2.26 > 1.47, G-buffer 2.27 > 1.89, mirrors .86 > .59, air .72 > .57, probes .42 > .35, near light .31 > .26, smoothing .33 > .28, shadows .79 > .84. About half of it is less work in the shaders, the other half this: **in a fight High draws at .9 of the screen in each direction** and `taa.wgsl` adds the frames up to its full size (one line in `fight-fx.js`; `?full` in the address draws every pixel). In the same frozen moment the two pictures lie .6 of 255 apart, two pictures of the same size .2; pixels that stir while nothing moves go from .16 to .24 %. `gpu.html` and the viewer draw every pixel.

The script takes 6 to 8 ms of a picture with other programs at work beside it. What bending the bodies costs there, before > now: Bellwraith 1.9 > .04 ms, Broken Wheel 1.4 > .04, Scythecrow 1.3 > .14, Last Door .7 > .02, Bottled Hand .9 > .04, Lady 2.0 > .08.

In the ossuary, 2560 x 1440, the Hand's leap, ms: light 1.68 (the 131 lamps in it .36, the nine big ones .7), G-buffer 1.25, its bottle .55, air .42, jars and cobwebs .15. Taken on a busy card: 160 pictures, the fastest 3 %.

In the crypt, her gaze, ms: light 1.74 (all candle lamps in it), G-buffer .98, shadows .88, her glass .74, wet stone's mirrors .70, the room upside down for the water .58, water .26. Water and candle points at rest: .02 to .04 % of the pixels stir by more than 24 of 255 (the shrine: .05 to .23); with everything alive .01 to .04 % flash up for a single picture.

In the field, at 2560 x 1440 (High, the Scythecrow fighting; other programs were at work on the card all day, so only bursts in moments when it was idle count): 9.0 to 9.9 ms while he waits, 9.5 to 9.7 with the scythes turning, 9.7 to 10.2 while he burns, that is 98 to 111 fps; Medium 8.8, Low 5.7. Walking there without him keeps step with a 144 Hz display. Where it goes, scythes, ms: wheat 2.0 (full shape .9, light .5, far .8), light 1.75 (the six fire lamps and the torch 1.2, the 130 small fires .4), G-buffer 1.24 (nearly all of it the soil), air and smoke .85, smoothing of the light .9, everything else together 2. **A fight in the field draws at .86 of the screen** instead of .9 (`prepare()` in `field.js`; `?full` draws every pixel).

The clock, the clearer warnings and the steel scythes changed none of this: measured right after one another against the version before, each moment lies within .4 ms.

When another game runs on the same card, a picture takes two to three times as long.
