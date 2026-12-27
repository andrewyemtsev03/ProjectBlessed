# Project Blessed

Dark fantasy action RPG.

## Owner's taste
- Dark fantasy action RPG. Grim, never cartoony, never stylised-cute, never plastic.
- The earlier note "Three elements: Bless, Chaos, Fate. Normal health bar. The game is not about candles." is no longer the vision (owner, 2026-12-29). Do not design around elements; do not invent element effects or hooks.
- Sounds are never musical. The Bellwraith only ever sounds like a bell and metal. Rain level in the painted game is right as it is.
- Worlds are crafted by hand, never procedurally generated.
- Places and environments must look "sooo good", "as good as the snowy area that we did": the frozen shrine is the bar for every place.
- "I want a quality product": quality comes before saving credits or time.
- The long goal is a big open world game.
- DO NOT LIMIT THE PLAYER (owner): "I don't want to limit the player; if he wants to run away from the boss, he can. Kind of like Elden Ring open world." Fights are not locked arenas: no walls of fire, coils or fog that pen the hero in for a whole fight. Bosses live in open places, chase, and give up when he is far away.
- Drama and spectacle win over safe and small: the owner picked the frozen mountain shrine, the biggest layout (stair and bridge over a crevasse), the darkest lighting (storm night lit by fire), and for the boss the sunken candle-lit crypt.
- Weapons must be interesting dark fantasy weapons, not plain historical ones: the owner turned down an ordinary greatsword, maul, spear and flail ("I want an interesting dark fantasy weapon") and chose a blade of thorn-grown black iron.
- Weapon handling must "feel impactful and strong": the owner called the first Thorn-iron blade hold and animations "cheap and stupid". Heavy weapons need a strong stance, big wind-ups, violent strikes, a moment of impact, weight in every transition.
- The owner judges by playing, not by screenshots. Every result must be something they can walk around in or fight in. Nothing is "done" until the owner has played it and said so.
- The owner also likes short videos of new places to see progress (often from the phone); rough videos are fine, do not polish them. Videos shown to the owner must lie in the Director's media folder, about 25 MB each.
- Lighting matters most to them. Flat, even, directionless light is a failure even if materials are good.
- A still scene is a dead scene. They love a strong storm: "those chains move like crazy, and I actually like that." Wind must visibly throw chains, cloth, snow, wheat, sand, fog and fire around.
- CAMERA (owner, 2026-12-29): always centred on the hero. It must not drift to frame an enemy, a fallen bell, an edge or anything else, and must not change with movement or situation. A place may have its own fixed pitch and distance; the mouse wheel is the player's.
- Screen shake must have an off switch (built: key B, `?shake=0`).
- No coloured highlight on enemies: the owner disliked enemies outlined / rim-lit in blue. Enemies are lit by the scene only. The owner said not to worry that the Bellwraith is harder to see without it.
- The hero's existing combat moves and controls are the owner's own and stay exactly as in the painted game. His run speed in 3D is 4.6 m/s (owner found 6.1 too fast). The torch and the storm-blown coat are liked additions.
- The Bellwraith is 2.4 m (owner found 2.9 m too big). Striking his fallen bell after death is a feature the owner loves; keep it.
- The owner does NOT want the Coffin Hound brought over. All their other enemies, yes.
- Speed of development matters: Unreal felt "10 times slower" to them.

## DECIDED: a place for every fight (owner, 2026-12-29)
"This snow location is made very well, it is going to be the bell enemy fight." Every fight gets its own hand-made place, different from the others, not all snowy, to the shrine's bar. Each place lives in `game/vista/assets/<place>/` (+ `props/`), delivered bare in the crypt's form (`anchors.json`, `walk.glb`, `props.json`, `dressing.json`); the renderer adds light, weather and life (`js/place-<place>.js`, `gpu/<place>*.js`, one entry in the `OTHER` table in `gpu/main.js`, bake with `node tools/vista/gpu/bake.mjs <place>`); then sound (`createSound({place, room})`, `snd/<place>/`) and the fight (`gpu:` key on the enemy's line in `js/fight-foes.js`).

| Enemy | Place | Approved picture | Folder and state |
|---|---|---|---|
| Bellwraith | Frozen mountain shrine, storm night | `design/approved/vista-frozen-shrine-*.png` | `assets/shrine/`: approved by the owner |
| Our Lady of the Fallen Window | Sunken Crypt Choir | `design/approved/choir-sunken-crypt.png` | `assets/choir/`: first version; owner: NOT good yet, see below |
| THE TWO-HEADED SERPENT, a new boss (see below); the Scythecrow is fought there for now | Burning stubble field at night, tall dead wheat in the wind, creeping fire, red moon | `design/approved/place-crow-burning-field.png` | `assets/field/`: lit, with sound; the owner LOVES this place; second pass on flames, smoke, speed under way |
| Bottled Hand | Reliquary ossuary: bones, glass reliquaries each with a withered hand and a lamp; dry, dusty, amber; must not feel like the Lady's crypt | `design/approved/place-hand-reliquary-ossuary.png` | `assets/ossuary/`: lit, with sound, fight moved there; waits for the owner's verdict; art quality pass (camera-side foreground) under way |
| Last Door | Abandoned glassworks: three glowing kilns, carboys, shard heaps, rain through the broken roof; grimmer than the painting | `design/approved/place-door-glassworks.png` | `assets/glassworks/`: bare place and sound in; kilns, rain, wet floor and real glass on the renderer under way |
| Broken Wheels (a pack) | Red canyon court in a sunny desert: the one bright place in the game, hard sun, black moving shadows, still grim. The owner chose the original picture and turned down combined versions. | `design/approved/place-wheel-red-canyon-court.png` | `assets/court/`: lit (moving sun), with sound, walkable with four harmless Wheels (`gpu.html?place=court&wheels=4`); art quality pass (masonry, paving, rock, foreground) under way; pack fight not built |

The Lady's fight (owner, 2026-12-29): "nowhere near done, it looks not good": the crypt's visuals are "not quite there", and the Lady herself, her animation and her look are "not there". To be reworked AFTER the four new places are finished, not before.

## DECIDED: the burning field's boss is the two-headed serpent (owner)
- "What I really love is Burning field. I actually wanna put a boss fight in there." Cold and fire in one creature, with two heads. Approved picture: `design/approved/boss-serpent-two-heads.png` ("I love the snake so much!"): an enormous serpent with a head at EACH END and no tail; one end a pale ice head (frost-crusted scales, icicle fangs, freezing mist), the other a black burning head (ember eyes, fire dripping from the fangs); the body blends from frosted white through steaming grey to charred black with glowing cracks. Each head is larger than a horse. It has no name yet.
- NOT an arena fight: the coil is not a wall and the fire is not a fence. The serpent roams the open field, slithers fast through the wheat (a flattened lane behind it, frost on one end's trail, embers on the other's), circles, chases, and gives up and returns to its lair to coil and sleep when the hero is far away. Either head can lead; in the open it curves round the hero so both heads attack from two sides. The field must become open ground the hero can cross and leave, not a ring he is stopped inside.
- Fight plan the owner agreed to ("sounds good"), minus the wall: the ice head lays freezing fog that turns ground and wheat white and slows the hero; the fire head sets wheat alight; where frost and fire meet, steam bursts and hides things for a moment; after a lunging bite the head lies on the ground and can be hit; each head has its own health; when one head is badly hurt the serpent changes (heads swap sides, faster, both strike together); a thrown loop of body is an attack he can roll or run out of; death: the two heads turn on each other, the body freezes from one end and burns from the other and lies still, steaming.
- Being built: character (`js/serpent.js`, `assets/serpent/`, test page `serpent.html`); then fight rules, frost/fire/steam effects in the renderer, sound. "Don't worry about Scythecrow for now": he stays in the field only so it is playable until the serpent exists.

## DECIDED: the Broken Wheel is a pack (owner, 2026-12-29)
Not one big Wheel: several, "much smaller than they currently are", each "relatively weak", about four "coming at you" at once. The small Wheel exists as a character (1.25 m, four looks, pack moves; `createBrokenWheel` with `size`, `look`); the pack's fight rules come next (for the court: `world.own.roll(wheel)`, `world.weather.burst`, `world.own.more`).

## DECIDED: browser, full 3D, on three.js WebGPU
- 2026-12-27: the game is built in the browser. Unreal work has stopped; `unreal/` stays only as reference.
- 2026-12-28: "I think we are going with WebGPU." The WebGPU renderer in `game/vista/gpu/` (pages `gpu.html`, `gpu-fight.html`, `gpu-weapons.html`; read `game/vista/gpu/README.md`) is THE renderer from now on. It is three.js WebGPU with mostly hand-written WGSL shaders (`gpu/wgsl/`) and its own lighting pipeline; TSL is used only in a few materials. It needs a WebGPU browser. The old WebGL renderer (`game/vista/js/pipeline.js`, `material.js`, `fight-fx.js`, the `*-gl.js` files; pages `index.html`, `fight.html`) keeps working until everything it shows runs on WebGPU, but nothing new is built only for it. Gameplay, characters, rules and sound stay independent of the renderer and feed it plain data (positions, colours, strengths, timings), never shader code.
- Darkness follows a clock in the game (owner's wish, built): `world.clock`; N / Shift+N change the hour, T stops time. Each place has its own hours (shrine: storm dusk to grey first light, first visit 22:30; court: a real moving sun, first visit 10:30). "Never a sunny day" holds everywhere except the Wheels' desert.
- Speed bar: 100+ fps at 1440p on an RTX 4070 in a fight. Field and ossuary sit only just at it and were never measured on a free graphics card.

## DECIDED: the hero's fighting system (owner, 2026-12-28, extended since)
- A weapon in the left hand and a weapon in the right hand. Left click uses the left-hand weapon, right click the right-hand weapon.
- Free flow: every click is that hand's next strike; alternating hands is quicker and more fluid than repeating one hand, so left-right-left becomes a natural rhythm. No memorised combo strings.
- LEFT + RIGHT TOGETHER is a combined move, and what it is DEPENDS ON THE PAIR of weapons held: some pairs get a big joint attack, some a guard or parry, some a trick (for example torch + dagger might throw fire). Every pair of weapons should get its own. Rules being built on the try-out page (first designs: torch + sword a blinding two-step that sets alight; torch + dagger a thrown gout of fire; dagger + sword a cross-parry and riposte; Thorn-iron blade a planted guard and shove).
- The torch is a left-hand weapon like any other: left click swings it (fire, light). Laying it down means fighting darker, with only the belt lantern.
- A two-handed weapon takes both hands, and left click and right click are two different sets of moves.
- RELICS: the hero carries ONE relic at a time. Each relic gives one special skill, limited by a COOLDOWN (use it, wait some seconds, use it again). Choosing the relic is a big decision. The slot is being built with stand-in relics; real relics need designs and concept art (interesting dark fantasy objects, like the weapons).
- Built: longsword (his existing strikes), torch, dagger; rules in `js/weapons.js` + `js/weapons.json`, hero side in `js/hero.js` / `js/held.js`, try-out page `gpu-weapons.html` (Q / E take up with left / right hand, hold to lay down). Being wired into the real fights (Finn).
- First real two-hander (approved 2026-12-29): the Thorn-iron blade, `design/approved/weapon-thorn-iron-blade.png`. Model from Tripo (`assets/weapons/thornblade.glb`), pitted iron with a thin ember-red seam; tip 1.70 m from the grip; second set of carry and strikes (heavy, `impact` events, own click memory) merged and waiting for the owner's verdict. Known weak: its swing streak is dim and the blade is hard to see at the moment of impact (renderer work under way); its new sounds exist in `snd/fight/` but are not wired (`snd/fight/WIRING.md`).
- Open with the owner: any weapon in either hand (as built) or torch left / sword right only.

## What exists
- The painted game in `game/` (outside `vista/`): works, stays untouched. Its rules and timings, and those on the branches `origin/feature/enemies-polish` and `origin/feature/bosses-lady-polish`, are the source of truth for every enemy unless the owner has decided otherwise here. Read branches with `git show`; never check them out or merge them.
- The 3D game in `game/vista/` (three.js r188 vendored, no build step, no CDN at runtime): five places on WebGPU (shrine, crypt, field, court, ossuary) plus the bare glassworks; the hero with storm cloth and moves for being grabbed, thrown, pulled, crushed and knocked flying; six enemies as 3D characters (Bellwraith, Broken Wheel big and small, Scythecrow, Bottled Hand, Last Door, the boss Our Lady of the Fallen Window); six playable fights on `gpu-fight.html`.
- Sound: nobody on the crew can reliably hear. All sound (places and the 48 rebuilt fight sounds) is measured, not listened to; the owner's ears are the only judge. Each sound report lists what to listen for.
- Not built: the Grave Snail (needs the owner's decision on what it revives).
- Open with the owner: how deadly the bridge edge is; enemy health in 3D (fights last 9–36 s with painted numbers, shorter with two weapons); the Lady is much harder at the hero's 4.6 m/s than at 6.1; whether the other fights' places should also be opened up so the hero can leave.

## The look
- Camera: from above, classic action RPG camera, centred on the hero at all times, in perspective and close enough that materials read. Each place has its own fixed pitch and distance (the field's is low to show the horizon and moon).
- The bar is a modern game, not "good for a browser": physically based materials, dramatic convincing light, weather and particles that sit in the light, reflections where surfaces are wet or icy, film-like grading, motion everywhere. No flat colours, no visible low-poly silhouettes, no repeating-tile look, no flicker or shimmer. Everything must read from the game camera, not only close up.

## Shared measures and assets
- Metres, Y up in glTF, camera looks toward -Z, screen right is +X. Places and props are delivered bare; the renderer adds snow, frost, ice, water, wetness, fire, dust and light.
- Sound `game/vista/snd/<place>/`, hero `assets/hero/`, weapons `assets/weapons/`, enemies `assets/bell|wheel|crow|hand|door|lady|serpent/`.
- Assets: hand-made here, CC0 scans (Poly Haven, ambientCG), or generated with Tripo from approved concept art. Tripo: the owner upgraded to the Max plan (25,000 credits a month) and said NOT to limit credit use: use it wherever it makes the result better, and regenerate compromises. Still report roughly how many generations were used. Meshy has 6 credits left: do not use it. Nothing sent to an outside service may contain the owner's name, e-mail or the project's name. Generated models are cleaned up to the bar (no baked light, true PBR, sane budgets). Credits files list every source. Nothing with an unclear licence. Nothing taken from another game.

## Working rules
- The branch/PR rules in AGENTS.md and CLAUDE.md do not apply to studio work; finished work goes to main through the Director. Still: stay in your own files, do not reformat files, do not touch the painted game.
- `node tools/check/check.mjs` must pass before anything is merged.
- AI usage can run out: work in small finished steps, each passing the check and committed in your copy, with a short done/next list, so that finished parts can be merged even if you are stopped mid-way.
- For the Director: never leave an agent's reasoning effort on the default; set low, medium, high or extra high on purpose for every job. Do not chain jobs with `after` on busy agents: it left a renderer engineer queued for hours.
- Drive C: is tight, drive A: has room: heavy scratch files, caches, browser profiles and films go to `A:\ProjectBlessed\tmp\<name>`. Source art for rebuilding places lives there too (do not delete artists' folders). The PC has 32 GB of memory and has run out before: one test browser per agent, closed when done. Films never go into a change; stills only.
- Prove what you claim with screenshots from the game camera and, for anything that moves, stills or film of the running game, and say honestly what still looks weak.
