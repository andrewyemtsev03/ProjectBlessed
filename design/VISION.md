# Project Blessed

Dark fantasy action RPG.

## Owner's taste
- Grim, never cartoony, never stylised-cute, never plastic, never robotic. The world is realistic, and everything in it must look as real as the best place in it.
- The earlier note "Three elements: Bless, Chaos, Fate. The game is not about candles." is no longer the vision (owner, 2026-12-29). Do not design around elements; do not invent element effects or hooks.
- Sounds are never musical. The Bellwraith only ever sounds like a bell and metal. Rain level in the painted game is right as it is.
- Worlds are crafted by hand, never procedurally generated.
- Places must look "as good as the snowy area that we did": the frozen shrine is the bar for every place.
- "I want a quality product": quality comes before saving credits or time.
- The long goal is a big open world game.
- DO NOT LIMIT THE PLAYER (owner): "if he wants to run away from the boss, he can. Kind of like Elden Ring open world." Fights are not locked arenas: no walls of fire, coils or fog that pen the hero in for a whole fight. Bosses live in open places, chase, and give up when he is far away. A fight he stays in never heals the enemy; one he leaves starts over.
- Drama and spectacle win over safe and small. "our small char suppose to win such big snake it should look epic."
- Weapons and relics must be interesting dark fantasy objects, not plain historical ones.
- Weapon handling must "feel impactful and strong": strong stance, big wind-ups, violent strikes, a moment of impact, weight in every transition.
- CREATURES must look real and alive. The owner's verdict on the first serpent, after playing her: "very far from there": "he doesnt look real, he look cartoony", "doesnt fit this cool realistic looking world", "his textures are not there", "his heads are very bad animated, they dont look alive, look robotic or plastic", "the way he moves is buggy and not cinematic". This is the test for every creature: does it look like a living animal filmed in that place, in that light, with weight, breath, muscle under skin and small involuntary motion, even when it does nothing?
- FEELING BUGGY IS WORSE THAN BEING SIMPLE: the owner preferred the older serpent movement to a richer new one because it "feels less buggy". No pops, no body through body, no sliding.
- What the owner DOES love in a creature (the serpent's new ice head: "this director is super right!!"): the skull of a real animal instead of a dragon's, heavy, dry, matte scales that vary in size, skin that folds, muted natural colour, lit only by the place. See `design/approved/serpent-ice-head-direction-*.jpg`.
- When the owner criticises a creature, the place around it is not up for change. Ask before touching the look of a place they like.
- The owner judges by playing, not by screenshots. Nothing is "done" until the owner has played it and said so.
- The owner also likes short videos of new places (often from the phone); rough is fine. They must lie in the Director's media folder, about 25 MB each.
- Pictures of things that will be seen in menus must be drawn as finished game interface from the start (owner): one object, centred, clear at a glance, no still life.
- Lighting matters most to them. Flat, even, directionless light is a failure even if materials are good. Nothing may be brighter than the light that falls on it: no hidden fill that makes a thing stand out of its scene.
- A still scene is a dead scene. They love a strong storm: "those chains move like crazy, and I actually like that."
- CAMERA (owner, 2026-12-29): always centred on the hero. It must not drift to frame an enemy or anything else, and must not change with movement or situation (agreed exception: the slow pull-back while the serpent wakes, with control kept). A place may have its own fixed pitch and distance; the mouse wheel is the player's.
- Screen shake must have an off switch (key B, `?shake=0`).
- No coloured highlight, outline or rim light on enemies. They are lit by the scene only.
- The hero's existing combat moves and controls are the owner's own and stay as in the painted game. Run speed in 3D is 4.6 m/s; holding SHIFT sprints at 6.4 m/s (owner's wish), no stamina bar; a strike, roll or relic ends it at once. The torch and the storm-blown coat are liked.
- The Bellwraith is 2.4 m. Striking his fallen bell after death is a feature the owner loves; keep it.
- The owner does NOT want the Coffin Hound brought over. All their other enemies, yes.
- Speed of development matters: Unreal felt "10 times slower" to them.

## DECIDED: relics (owner)
The hero carries ONE relic at a time (G takes up, F uses). Each gives one immense skill ("powerful as fuck and look so good") with a long cooldown: one use changes the fight. Damage alone feels "kinda weak": a relic must take control of the enemy and open it to free hits. Choosing it is a big decision. No glow, no runes, no magic circles: real skin, bone, iron, earth, smoke, lit by the place. They work against every enemy and in every place. Five are chosen; the cards are approved ("looks good!") and the object in the game must be the object on its card.

| Relic | Skill, approved picture | Card (= object) | How it plays (first numbers, tuned later) |
|---|---|---|---|
| Hanged Man's Hand | `design/approved/relic-hanged-hand-skill.png` | `relic-cards/hanged-hand.png` | He drives the hand into the ground, his shadow floods the field like black water, giant dead arms with gallows ropes seize the enemy and force the nearest head down before him; open for about 4 s. 60 s |
| Giant's Bone | `relic-giants-bone-skill.png` ("looks amazing"; "you become mega strong and both ur weapons become so much bigger") | `giants-bone.png` | Giant arms of bone and sinew grow round his; both held weapons become monstrous for about 10 s; his clicks become slow crushing blows with huge reach. His body stays human-sized |
| The Stomp | `relic-stomp-skill.png` (his own feet, NOT the big boot) | `stomp.png` | "he slams ground with his feet": crater, slabs of earth, a wall of soil racing outwards, everything thrown back. "it should stun the snake and u can hit her freely": both heads crash down and lie open for 6 s. 45 s. In the game in the field; its look must still become more violent |
| Moth Lantern | `relic-moth-lantern-skill.png` ("I love it") | `moth-lantern.png` | A living storm of moths wraps round the nearest head: it is blind, and blows on it hurt more for a while; moths that touch fire become sparks |
| The Dead King | `relic-dead-king-skill.png` | `dead-king.png` | A giant king of smoke and rusted armour rises behind him and copies every swing a moment later, with far greater reach |

Building order: Hand, Bone, Stomp, Lantern, King. The two old stand-ins (ember step, stagger ring) go when the first real ones are in.
Cards: iron reliquary frame, tall 2:3, name on the iron plate written by the game. Walking up to a relic opens its card; if he carries one, both stand side by side. The relic he carries sits as a small icon by the health bar, goes dark when used and fills up again (confirmed by the owner). Turned down: Ember Heart, Thorn Crown, Weeping Icon, anything with a bell.

## DECIDED: a place for every fight (owner, 2026-12-29)
Every fight gets its own hand-made place, different from the others, not all snowy, to the shrine's bar. Each place lives in `game/vista/assets/<place>/` (+ `props/`), delivered bare (`anchors.json`, `walk.glb`, `props.json`, `dressing.json`); the renderer adds light, weather and life (`js/place-<place>.js`, `gpu/<place>*.js`, one entry in the `OTHER` table in `gpu/main.js`, bake with `node tools/vista/gpu/bake.mjs <place>`); then sound (`createSound({place, room})`, `snd/<place>/`) and the fight (`gpu:` key on the enemy's line in `js/fight-foes.js`).

| Enemy | Place | Approved picture | Folder and state |
|---|---|---|---|
| Bellwraith | Frozen mountain shrine, storm night | `design/approved/vista-frozen-shrine-*.png` | `assets/shrine/`: approved by the owner |
| Our Lady of the Fallen Window | Sunken Crypt Choir | `design/approved/choir-sunken-crypt.png` | `assets/choir/`: owner: NOT good yet, see below |
| The two-headed serpent (the Scythecrow is fought there too for now) | Burning stubble field at night, tall dead wheat, creeping fire, red moon; open ground to run out into | `design/approved/place-crow-burning-field.png` | `assets/field/`: the owner LOVES this place. Its look, light, clock and camera must NOT change: "dont change up how the place looks, it is good as of right now" |
| Bottled Hand | Reliquary ossuary: bones, glass reliquaries each with a withered hand and a lamp; dry, dusty, amber; must not feel like the Lady's crypt | `design/approved/place-hand-reliquary-ossuary.png` | `assets/ossuary/`: playable, waits for verdict; floor readable now, but its light has become too even: a later pass brings back shafts and shadow |
| Last Door | Abandoned glassworks: three glowing kilns, carboys, shard heaps, rain through the broken roof | `design/approved/place-door-glassworks.png` | `assets/glassworks/`: playable, glass breaks, timber opens around the hero; waits for verdict |
| Broken Wheels (a pack) | Red canyon court in a sunny desert: the one bright place in the game, hard sun, black moving shadows, still grim. The owner chose the original picture and turned down combined versions. | `design/approved/place-wheel-red-canyon-court.png` | `assets/court/`: new art, harder sun, hot iron and warnings from outside the picture are in, camera at 14.5 m, pack fight playable; waits for verdict |

The Lady's fight (owner, 2026-12-29): "nowhere near done, it looks not good": the crypt's visuals are "not quite there", and the Lady herself, her animation and her look are "not there". To be reworked after the four new places and the serpent.

## DECIDED: the burning field's boss is the two-headed serpent (owner)
- THE TARGET for the animal: `design/approved/boss-serpent-real-whole-body.png` ("this looks exactly what i want to achieve"). It replaces `boss-serpent-two-heads.png` for shape and surface. Only the animal is taken from it; the field stays as it is in the game.
- An enormous serpent with a head at EACH END and no tail; one end pale with frost and freezing breath, the other charred black with ember eyes and thin glowing cracks; the body blends between them. She has no name yet.
- THE ICE HEAD AND HIDE ARE APPROVED by the owner and in the game (`tools/vista/serpent/shots/ice_*.jpg`), now with very frosty teeth as they wished. The fire head follows the same animal.
- LATEST VERDICT (after playing): "Overall the snake is good, we are making a lot of progress, but she still doesnt feel real. She could be moving more naturally and her face expression could have some work." So: natural movement without bugs first, then a face that acts (lids, jaw, throat, tongue, eyes), always an animal and never a human face.
- No dragon crest, no armour plates, no fill light on her. Lit only by the field.
- Movement is being redone: heads that are alive and not in step with each other, movement like a real giant snake, filmed. The first try was taken out again because it felt buggier; it returns when it plays cleanly. The hide bends no tighter than 2.0 m within 8 m of a skull and 2.5 m further back.
- NOT an arena fight, no wall. She may circle the ring and put her moving body in his way, so that getting out is sometimes hard; it must always be possible, and nothing artificial stops him. She chases into the wheat and gives up when he is far (about 46 m), goes home, sleeps, heals.
- Fight (`js/fight-serpent.js`): two health bars, and BOTH heads must be beaten; a dead head stays dead and is dragged along by the other, which goes mad. A head lies open after a bite, longer when parried; freezing fog and fire breath, steam where they meet; the second half opens with both heads screaming in steam; loop, sweep, slam. The ground hurts only where fire is visible. The heads turn on each other in death, the body freezes from one end and burns from the other.
- THE GRAB (owner): "grabs my char with mouth other snake uses a spell (fire or cold vice versa) and then I am affected by this skill." One head seizes and lifts him, the other breathes on him, she flings him away. A long clear warning that can always be dodged; a miss leaves that head open. Once caught he can get out, "but it is very hard, u need to press space bar so many times that is basically impossible": about 28 presses of SPACE in 2.5 s. Afterwards fire keeps burning until he rolls it out; cold slows him for a few seconds and wears off. Taken at full health it does not kill by itself. The camera stays centred on him. The hero's side is built (`js/hero-taken.js`).

## DECIDED: the Broken Wheel is a pack (owner, 2026-12-29)
Several, "much smaller than they currently are", each "relatively weak", about four "coming at you" at once. Built (`js/fight-pack.js`); waits for the owner's verdict.

## DECIDED: browser, full 3D, on three.js WebGPU
- The game is built in the browser. Unreal work has stopped; `unreal/` stays only as reference.
- The WebGPU renderer in `game/vista/gpu/` (pages `gpu.html`, `gpu-fight.html`, `gpu-weapons.html`; read `game/vista/gpu/README.md`) is THE renderer: three.js WebGPU with mostly hand-written WGSL shaders and its own lighting pipeline; TSL only in a few materials. The old WebGL renderer (pages `index.html`, `fight.html`) keeps working but gets nothing new. Gameplay, characters, rules and sound stay independent of the renderer and feed it plain data.
- A clock in the game sets the hour: `world.clock`; N / Shift+N change it, T stops time. Each place has its own hours. "Never a sunny day" holds everywhere except the Wheels' desert.
- Speed bar: 100+ fps at 1440p on an RTX 4070 in a fight.

## DECIDED: the hero's fighting system (owner, 2026-12-28, extended since)
- A weapon in the left hand and one in the right. Left click uses the left, right click the right. Every click is that hand's next strike; alternating hands is quicker than repeating one. No memorised combo strings.
- LEFT + RIGHT TOGETHER is a combined move that DEPENDS ON THE PAIR held: torch + sword a burning two-step; torch + dagger a thrown gout of fire; dagger + sword a cross-parry and riposte; two of a kind a double cut; Thorn-iron blade a planted guard and shove. Built, with real animations and real effects; waits for the owner's verdict.
- The torch is a left-hand weapon like any other. Laying it down means fighting darker.
- A two-handed weapon takes both hands; the two clicks are two different sets of moves.
- All of this works in every fight on `gpu-fight.html`. Q / E take up with left / right hand, hold to lay down.
- First real two-hander: the Thorn-iron blade, `design/approved/weapon-thorn-iron-blade.png` (`assets/weapons/thornblade.glb`); its handling waits for the owner's verdict.
- Open with the owner: any weapon in either hand (as built) or torch left / sword right only.

## What exists
- The painted game in `game/` (outside `vista/`): works, stays untouched. Its rules and timings, and those on `origin/feature/enemies-polish` and `origin/feature/bosses-lady-polish`, are the source of truth for every older enemy unless decided otherwise here. Read branches with `git show`; never check them out or merge them.
- The 3D game in `game/vista/` (three.js r188 vendored, no build step, no CDN at runtime): six places, eight fights on `gpu-fight.html`.
- Sound: nobody on the crew can reliably hear. All sound is measured; the owner's ears are the only judge.
- Not built: the Grave Snail (needs the owner's decision on what it revives).
- Open with the owner: how deadly the bridge edge is; enemy health in 3D (Bellwraith and Bottled Hand fall in 7 to 15 s); the Lady's difficulty; whether the other places should also be opened up so the hero can leave.

## The look
- Camera: from above, centred on the hero, in perspective and close enough that materials read. Each place has its own fixed pitch and distance (the field's is low to show the horizon and moon).
- What hides the hero opens softly around him: `surface({see:'place'})`, see the renderer's README.
- The bar is a modern game, not "good for a browser": physically based materials, dramatic convincing light, weather and particles that sit in the light, film-like grading, motion everywhere. No flat colours, no visible low-poly silhouettes, no repeating-tile look, no flicker. Everything must read from the game camera, not only close up.

## Shared measures and assets
- Metres, Y up in glTF, camera looks toward -Z, screen right is +X. Places and props are delivered bare; the renderer adds snow, frost, ice, water, fire, dust and light.
- Sound `game/vista/snd/<place>/`, hero `assets/hero/`, weapons `assets/weapons/`, relics `assets/relics/<relic>/`, enemies `assets/bell|wheel|crow|hand|door|lady|serpent/`.
- Assets: hand-made here, CC0 scans (Poly Haven, ambientCG), or generated with Tripo from approved concept art. The owner upgraded Tripo to the Max plan (25,000 credits a month) and said NOT to limit credit use; report roughly how many generations were used. Meshy has 6 credits left: do not use it. Nothing sent to an outside service may contain the owner's name, e-mail or the project's name. Generated models are cleaned up to the bar. Credits files list every source. Nothing with an unclear licence. Nothing taken from another game.

## Working rules
- THE GRAPHICS CARD IS SHARED (the owner calls this rule "insanely good and important"): the game is open only while you are looking at it, filming or measuring. Close the test browser, or stop its drawing, before you think, write code or wait. One hidden browser per agent, never two. Film in fixed time steps instead of live where you can. Do not trust a speed measurement taken while others draw: measure when the card is quiet, and say how busy it was. Before you report, make sure nothing of yours is still running.
- The branch/PR rules in AGENTS.md and CLAUDE.md do not apply to studio work; finished work goes to main through the Director. Still: stay in your own files, do not reformat files, do not touch the painted game.
- `node tools/check/check.mjs` must pass before anything is merged.
- AI usage can run out: work in small finished steps, each committed in your copy.
- For the Director: set reasoning effort on purpose for new jobs. Do not chain jobs with `after` on busy agents. For anything the owner will judge by eye, look at MOTION and at full-size game-camera pictures, not at shrunken sheets, and have a small piece approved by the owner before the whole is built.
- Drive C: is tight, drive A: has room: heavy scratch files, caches, browser profiles and films go to `A:\ProjectBlessed\tmp\<name>`. Do not delete artists' folders there. The PC has 32 GB of memory and has run out before. Films never go into a change; stills only. Pictures meant for the owner must lie in your copy of the project (the app cannot show files from tmp); films in the Director's media folder.
- Prove what you claim with full-size pictures from the game camera and, for anything that moves, film of the running game, and say honestly what still looks weak.
