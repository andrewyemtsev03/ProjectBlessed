# The sounds of the Lost Shore: the dinosaurs, and the place

The place's own sounds are attached by `js/more-snd.js` once its line stands in `gpu-fight.html` ([../SOUND-AUDIT.md](../SOUND-AUDIT.md), lines 1 and 2). Do not attach them a second time. How far river, jungle, cave and rocks are it asks the place itself (`place.heard`, `js/shore-heard.js`), and the waves that are drawn are told to it from there. What each weapon sounds like in hide and on horn: `tools/vista/shore-snd/arms.py`.

Carrion runner (`runner-…`), Surf stalker (`surf-…`), Cliff flyer (`flyer-…`): 78 files, 28 sounds. The two that stand alone, the Club-tail (`club-…`) and the Tyrant (`tyrant-…`): 119 files, 53 sounds. After the lists in `DINOSAURS.md` 3 to 7. **Measured, not listened to.** Nobody has heard any of them yet; the owner's ear decides.

**To listen:** serve the repository root with any static server and open `/tools/vista/shore-snd/listen.html`. Every sound is on a button, as loud against the others as in the fight.

## What to listen for

Two questions for every one of them: is it an animal, or does one hear a machine or a bird? Does anything in it sing?

| Sound | Files | It should sound like |
|---|---|---|
| `runner-tear` | 3 | Wet meat pulled with braced feet: a sinew strains, holds, and goes. |
| `runner-bone` | 3 | Two ribs knocked together, dry and dull, two or three times. |
| `runner-click` | 3 | A handful of clicks far back in a closed throat, slowing down. |
| `runner-bark` | 3 | One hoarse bark that breaks: breath first, then voice, then over. |
| `runner-nip` | 3 | **Tell of the nip.** A hiss through the teeth that sharpens, and at .60 s the teeth. |
| `runner-step` | 6 | Three claws bite into sand. Very quiet; twelve of them run. |
| `runner-scrape` | 2 | **Tell of the leap.** Hind claws tear sand backwards, twice, the second time harder. |
| `runner-yelp` | 4 | A slap in the hide and a high cracked cry that stops as if cut off. |
| `runner-body` | 3 | A limp drop in sand, the tail whips after, it slides. |
| `surf-part` | 3 | Water pushed apart and closing again. A push, no splash. |
| `surf-runoff` | 2 | A sheet of water comes off the back, then strings, then drops. **Tell of the tail slap.** |
| `surf-rattle` | 2 | Single beats deep in the chest that one could almost count. **Tell of the side snap.** |
| `surf-hiss` | 2 | A boiler lets go: long, low, wide, with spit in it. **Tell of the surge**, with the tail beating twice. |
| `surf-jaws` | 3 | A heavy door falls shut on wet wood. |
| `surf-belly` | 2 | A wet hide as heavy as a boat pushed over sand. |
| `surf-tail` | 3 | A wide flat slap on water, and the water closes. |
| `surf-choke` | 3 | Steel in it: a growl with water in the throat, choked off. |
| `surf-fallsand` | 1 | Forelegs give way, the jaw ploughs sand, at one second the side comes down, a breath. |
| `surf-fallwater` | 1 | It rolls over in the shallows, air comes out through water, the sea closes. |
| `flyer-snap` | 3 | A wing thrown open: the skin cracks tight once, like a wet sail. |
| `flyer-beat` | 4 | One slow stroke of air, a little leather on the way up. |
| `flyer-wind` | 2 | Wind in the holes of the skin as it goes over him. No whistle. |
| `flyer-scream` | 3 | **Tell of the dive.** Long and dry, there at once, held for a second. A nail in slate, no note. |
| `flyer-clack` | 3 | Horn on horn, hollow, and once more, smaller. **Tell of the beak stab.** |
| `flyer-beak` | 2 | A short thrust into sand, and it works itself loose. |
| `flyer-knuckle` | 4 | Knuckles of a folded wing press into sand, the skin creaks. |
| `flyer-tear` | 3 | A slap, then skin runs open stitch by stitch, one hoarse squawk. |
| `flyer-rattle` | 2 | A dying breath over loose cords, clicks slower and slower. |

Where the design gives a number (clicks, barks, yelps, bodies; water, jaws, tail; leather, scream, clack) there are exactly so many. Where it gives none, the number is mine: more for what is heard often. The design's flyer list has no body hitting the sand; the flyer and the stalker borrow `runner-body`, slower.

## The two that stand alone

A name alone in the third column is the word that plays it: said by the body at a moment of its clip (`MARKS` in `js/clubtail-clips.js`) or by the fight (`js/fight-great.js`).

### The Club-tail

| Sound | Files | When | It should sound like |
|---|---|---|---|
| `club-step` | 4 | `foot_down` | A foot as wide as a barrel set down in sand. No boom. |
| `club-thud` | 3 | `thud`: twice in the warning, once in death | Heavy and very short; what it threw up falls back. |
| `club-furrow` | 2 | `furrow`, before the sweep | The club ploughs sand to one side, growing until it lets go. |
| `club-bury` | 2 | `bury`: the hammer | A blow with the air taken out of it, then the crater runs in. |
| `club-tug` | 2 | `tug`: the club is stuck | Horn strains, the sand holds. |
| `club-torn` | 2 | `torn`: it comes free | A barrow of sand flies up and rains down. |
| `club-scrape` | 3 | `scrape`: before the shove and the circle | One long rake of a forefoot. |
| `club-inhale` | 2 | `breath` before the circle | A long pull of air, held. |
| `club-breath` | 2 | `breath` in hunkering, and between blows | Let go through the nose, warm and tired. |
| `club-side` | 2 | `side_down`: it has dropped on its flank | Sand, a rib cage, spikes that go in. |
| `club-belly` | 1 | `belly_down`: it hunkers | The belly settles into sand and shuts. |
| `club-haunch` | 2 | `haunch_down`: the hind legs give way | A dull double drop. |
| `club-fall` | 1 | `body_down`: death | A hut falling in, plate after plate. |
| `club-chin` | 1 | `chin_down`: death | The head let down, not dropped. |
| `club-roll` | 1 | `roll`: death | The club rolls half a turn in its hollow. |
| `club-air` | 3 | the sweep; twice in the circle | A wide low push of air. No whistle. |
| `club-plates` | 3 | the wind-up of every move | Horn slides over horn, catches and gives. |
| `club-horn` | 4 | steel on its plates | Dull, like wet wood, dead at once. |
| `club-flesh` | 3 | steel behind the plates | Into something thick and soft. |
| `club-crack` | 1 | at 40% the club splits | One dry crack as thick as a tree. |
| `club-crash` | 2 | the shove ends in rock | Horn, stone, grit coming down. |
| `club-groan` | 7 | **its warning**; short and quiet before hammer, circle, drop; when it is roused | It blows through its nose, wet and rough, no moan. 0 of the earlier cattle and camel, 1-6 one snort or breath each of a horse or a boar (`tools/vista/sound/real/`). |
| `club-grunt` | 8 | sweep, shove, drop, pulling free | Breath pushed out by the blow. |
| `club-heave` | 2 | hammer, circle | Everything it has. |
| `club-pain` | 3 | a blow now and then, a hard one sooner | A short cracked bellow. |
| `club-dazed` | 2 | dazed, staggering | A groan that starts twice and gives up. |
| `club-die` | 7 | death | One breath of one animal that goes out, catches and fails. |
| `club-chew` | 3 | while it grazes (needs line 2 below) | A tuft torn off, jaws that grind it. |

### The Tyrant

A plain animal. No scream, no elephant: a great deal of air through a wide throat, and a chest that beats under it. **Listen first to the roar and the foot.**

| Sound | Files | When | It should sound like |
|---|---|---|---|
| `tyrant-step` | 4 | `foot_down` | Six tons on three toes. A push from below, then sand closing. |
| `tyrant-sleep` | 2 | asleep, one breath each | A slow bellows, a loose flutter at its end. |
| `tyrant-wake` | 1 | clip `wake`, 2.4 s | Nose, a breath that fills it, legs, and the growl as it stands. |
| `tyrant-breath` | 3 | standing, between blows | In through the nose, out wider. |
| `tyrant-sniff` | 2 | he is on its blind side; before the run | Short pulls, one long. |
| `tyrant-growl` | 5 | he is on its blind side; before plough, tail, slam | Lions and a tiger from close by, jaws shut, an alligator under them (`tools/vista/sound/real/`). |
| `tyrant-jaw` | 2 | **tell of the bite** `bite_wind`, `bite_again` | The hinge creaks, spit, breath already there. |
| `tyrant-snap` | 3 | `bite`: the jaws meet | Two halves of a skull. Short, nothing after it. |
| `tyrant-claws` | 3 | **tell of the run** (twice); before plough and slam | One scrape, sand flies far behind. |
| `tyrant-lunge` | 2 | plough (the lunge) and run | The chest let go in one hoarse push. |
| `tyrant-plough` | 2 | `plough` | The lower jaw through the beach, a bow wave of sand. |
| `tyrant-lift` | 2 | **tell of the stamp** `stamp_wind` | Sand trickles from the raised claws, a growl waits. |
| `tyrant-stamp` | 2 | the stamp lands | The heaviest thing on this beach; a ring of sand runs out. |
| `tyrant-tail` | 2 | `tail` | Air pushed, not cut. |
| `tyrant-slam` | 2 | `slam`: the flank arrives | Hide and ribs, then the weight on one leg. |
| `tyrant-grunt` | 3 | stamp, tail, slam | Short, from low down. |
| `tyrant-inhale` | 2 | **wind of the roar**, first .7 s of clip `roar` | It takes the air away from him. |
| `tyrant-roar` | 5 | the roar, from .7 s; once more, softer, when he leaves | A big cat's throat wide open, an alligator's chest under it, an elephant's breath; it tears, stops, starts, and flutters out (`tools/vista/sound/real/`). |
| `tyrant-flesh` | 3 | steel | It goes in, and nothing answers. |
| `tyrant-pain` | 3 | a blow now and then, a hard one sooner | More anger than hurt. |
| `tyrant-crash` | 2 | the run ends in rock or trunk | Skull, shoulder, grit. |
| `tyrant-stagger` | 2 | `kneel`; the Stomp or a parry shakes it | A grunt knocked out, two feet that search. |
| `tyrant-dazed` | 2 | `dazed` | Loose breath, a growl that does not get going. |
| `tyrant-die` | 1 | clip `die`, from its beginning | The voice goes under, the breath runs on alone, stops, once more. |
| `tyrant-fall` | 1 | `body_down` in `die` | The ground shakes once: hip, ribs, skull. |

### How to plug them in

**Nothing is wired.** `js/clubtail-snd.js` and `js/tyrant-snd.js` stand on `js/great-snd.js`. The fights look for a sound of their own by name already (`cast` in `js/fight-clubtail.js`, `js/fight-tyrant.js`). So the line is a file with one line in it:

```js
// 1  js/clubtail-sound.js                                    js/tyrant-sound.js
export {ClubtailSound} from './clubtail-snd.js';              export {TyrantSound} from './tyrant-snd.js';
// 2  js/fight-great.js, at the end of GreatMind's step(dt): grazing, breath, growl between the blows. Without it only these are missing
this.snd.beds?.(this.m,dt);
```

From the Tyrant's clips seven words are wanted, `onEvent(word,{x,z,v})`: `foot_down` `body_down` `snap` `breath` `sniff` `growl` `sleep`. All else the fight says by itself. What body and fight say in one moment is heard once.

**One throat.** Breath gives way to effort, effort to pain, pain to the roar, all to death, never the other way round. A warning falls silent when its blow is off, and everything when it is frozen. For the two great beasts the voice before is gone in 25 ms, whoever asks (`hush()` in `great-snd.js`); a breath never silences a warning.

**Under the limiter.** The desk begins to press at -6 dB. Every footfall file stays below -6.9 dBFS and every voice below -6.4; while there is a voice the feet step back (to a third under breath, to a seventh or a tenth under effort, pain and roar). Whichever foot and voice meet, they come to **-6.1 dB at most** at the desk (by arithmetic, right beside him, with the desk's own chance variation). In whole fights played through the real rules it was -6.9 dB. The great blows (hammer, stamp, jaws, falls: up to -1.4 dBFS) do go into the limiter, as those of the other fights do: with everything on top of each other up to +3.4 dB before it.

## The place itself

86 files, 20 sounds, `game/vista/snd/place/shore/`; the class `js/shore-place-snd.js`. **Measured, not listened to: nobody has heard any of it, in the game or outside it.** A calm, bright beach: small waves, no roar.

**The sea is a real one** (since 1 January 2027). `surf`, `surf_edge`, `run_up` and `draw_back` are waves of 30 cm on a sand beach in Corsica, recorded twice: from ten metres up the beach and with the microphones at the water. `rock_slap` is small waves on rock in Brittany, a fifth slower; `cave_surf` a beach heard in the mouth of a sea cave, with the low roll of another cave under it. All five recordings are CC0, their pages stand in `CREDITS.md`; recipe `tools/vista/shore-snd/sea.py`. Only cut, a rumble taken off below, one end laid into the other, the waterline's swells halved, a wave that goes back dulled a little. Names, lengths, loudness and loops are those of the made ones before, which lie in `old/`: `tools/vista/shore-snd/listen.html` plays old and new against each other. The other water (`slosh`, `river`, `pools`, `wade_…`, `surge`) is still made of rain, a stream and splashes.

What the spectrograms show: in `surf` a wave about every six seconds (3 to 8, never even), each a bright column of foam from 300 Hz to 16 kHz over a steady low wash below 250 Hz; the made one ended at 5 kHz. At the waterline shorter, closer laps every 2 to 6 seconds. No held note in any of them.

| Sound | Files | Heard | It should sound like |
|---|---|---|---|
| `surf` | loop | everywhere outside, by distance to the sea | A far wash along the whole beach, and out of it one small wave after another. |
| `surf_edge` | loop | within 10 m of the waterline | Thin water on sand, bubbles that burst, a lap at the feet. |
| `slosh` | loop | standing or walking in it, 10 to 50 cm and deeper | Heavy water that goes round the legs and comes back. |
| `river` | loop | river mouth, from 36 m | Clear water a hand deep, even and light. |
| `pools` | loop | headland, near the sea | Water sucked in and out of cracks, drips off weed. |
| `jungle` | loop | edge of the trees, from 34 m | Leaves as long as a man, sliding on each other. |
| `insects` | loop | under the trees and just before them | A dry rasp here, a tick there, long nothing. No chirp, no beat. |
| `cave_surf` `cave_air` | loops | in the cave | Each wave a push of air along the walls; low hollow air. |
| `beach_wind` | loop | outside, with the wind | A warm even breeze. No howl. |
| `run_up` `draw_back` | 8, 8 | a wave, at the place of the waterline where it runs | A soft lump of water, then a sheet that spreads and fizzes; a hiss of sand that sinks and stops. |
| `wade_slow` `wade_fast` | 10, 10 | his steps where it is deeper than 12 cm | A leg drawn through water; water stands up on both sides and comes down. |
| `surge` | 4 | when something big goes through the shallows | A hill of water before it. |
| `rock_slap` | 7 | the headland | A flat slap, water goes up, falls, runs down the cracks. |
| `leaf_gust` `sand_hiss` | 6, 6 | gusts, at the trees and on the sand | It comes, the leaves clap, it is over there now; sand runs over sand. |
| `far_call` | 7 | every one to three minutes, from behind the trees | Something large and far away, once. Breath and distance. No bird, no tune. |
| `cave_drip` | 10 | in the cave | One drop from high up, and the walls know it. |

### How loud

As it leaves the page, sixty seconds at each spot with the waves of the class (`tools/vista/shore-snd/place.mjs`). There is no rain at the shrine; the rain that is right as it is runs in the painted town (`game/js/audio.js`), and is measured here the same way.

<!-- place-loud -->
| as it leaves the page | loudness LUFS | loudest .4 s | peak dBFS |
|---|---|---|---|
| **the rain of the painted town**, right as it is | -40.5 | -38.7 | -18.6 |
| at the waterline | -35.2 | -29.4 | -18.3 |
| 12 m up the beach | -39.7 | -33.1 | -21.0 |
| at the trees | -40.3 | -36.9 | -25.7 |
| river mouth | -34.0 | -28.4 | -17.2 |
| headland | -35.3 | -30.2 | -17.5 |
| in the cave | -39.0 | -32.5 | -20.7 |
<!-- /place-loud -->

The warnings of the dinosaurs reach -13 to -21 in their loudest twentieth of a second, the shore with all its waves -26 at its very loudest (with the made sea it was -29). Everything can be set in two lines at the top of the class (`LEVEL`, `ONCE`), or all at once with `volume`.

### For Marlow: how to attach it

Two places, both in the place's own file, and one line in `sound.js`.

```js
// 1  js/place-shore.js
import {ShorePlaceSound} from './shore-place-snd.js';import {anchorsOf} from './roam-places.js';
//    after `const place={...}` has its anchors. update is called every picture (as in js/place-serpent.js)
let snd=null;const up=place.update;place.update=(t,dt,w)=>{up?.(t,dt,w);if(!snd&&globalThis.VISTA?.ear)snd=place.snd=new ShorePlaceSound(VISTA.ear,{
  water:place.water??anchorsOf(place,{}).water,       // metres from the waterline, below 0 in the sea. The same one the stalkers use
  depth:place.depth,                                  // (x,z) => metres of water there. May be left out: 8 cm a metre
  areas:{river:{line:[[x,z],[x,z]],width:6},jungle:[{line:[[x,z],..],width:12}],cave:{position:[x,z],radius:5},rocks:{position:[x,z],radius:12}}});snd?.step(dt)};
// 2  its `hear`: the steps on sand and stone of the red court, nothing else of it
hear:{place:'court',room:{still:true,rubble:[]}}
// 3  js/sound.js, first line inside of `function canyon(dt, state, gust, across, fires) {`. Without it the desert's air, wind, creaking poles and falling pebbles are heard on the beach
if (room?.still) { if ((tick -= dt) <= 0) { tick = .05; mixFires(fires); } burn(dt, fires, 0); return; }
```

**An area** is `{position,radius}`, `{line:[[x,z]..],width}`, a list of them, or a function `(x,z)` that gives metres from its edge, below 0 inside. For the cave the edge is its mouth: the sea outside goes over into the sea inside from 6 m before it to 2 m behind it.

**Waves that are drawn.** By itself the class lets a wave run up somewhere near him every few seconds. As soon as the place sends one, it stops that for good. For foam: `place.snd.runUp(x,z,k)` as it breaks (the sheet is loudest about .8 s later and lasts 2.6 to 4.2 s), `place.snd.drawBack(x,z,k)` as it turns; or `place.snd.wave(x,z,k)` for both, the way back after about two thirds of the way up. `k` 0 to 1: how big. Rock: `place.snd.slap(x,z,k)`.

**Wading** needs nothing: the class takes his steps out of `ear.tell('footstep')` where the water is deeper than 12 cm and leaves every other step alone. If the shore has wading steps of its own already: `feet:false`. **A big body in the shallows:** `place.snd.surge(x,z,k)`; the stalkers' own voices bring `surf-part` for their steps already, so this is for the Tyrant, the Club-tail and the hero's roll. **Memory:** a loop is decoded when its place comes near and let go 40 s after it is out of hearing; on the open beach three are held, some 50 MB, and the short ones, 30 MB.

### Measured

Loops are closed rings: made without an end, not faded into each other afterwards. (The three of the sea are: what the recording goes on with past the end, 4 to 5 s, is laid over its beginning at equal power, at a place where the sea is alike at both.) Each file carries .4 s of its other end on both sides, so that no decoder's padding is ever heard; the loop runs between the two seconds given. *Step*: the jump from the last sample to the first, beside the biggest ordinary one in the same loop, both in average steps. *Ends alike*: how far what lies before the beginning differs from what lies before the end. *Rank*: how many of 200 other places in the loop change less than the seam does; 100 would be a seam one can find.

<!-- place -->
| sound | files | s | channels | peak dBFS | loudness in the file | seam: step / ends alike / rank |
|---|---|---|---|---|---|---|
| `surf` | 1 | **48.000**, loop 0.4 to 48.4 | 2 | -2.6 | -21.8 | 0.4 of 45.9 / -99.0 dB / 17 |
| `surf_edge` | 1 | **37.000**, loop 0.4 to 37.4 | 2 | -4.5 | -21.9 | 1.3 of 40.2 / -13.0 dB / 18 |
| `slosh` | 1 | **29.000**, loop 0.4 to 29.4 | 2 | -6.2 | -22.0 | 0.7 of 17.4 / -32.5 dB / 23 |
| `river` | 1 | **41.000**, loop 0.4 to 41.4 | 2 | -6.5 | -21.9 | 1.8 of 15.8 / -19.8 dB / 36 |
| `pools` | 1 | **31.000**, loop 0.4 to 31.4 | 2 | -2.4 | -22.0 | 1.0 of 134.2 / -26.6 dB / 24 |
| `jungle` | 1 | **43.000**, loop 0.4 to 43.4 | 2 | -5.5 | -22.0 | 1.4 of 10.8 / -21.5 dB / 39 |
| `insects` | 1 | **53.000**, loop 0.4 to 53.4 | 2 | -2.4 | -21.9 | 0.2 of 61.8 / -15.3 dB / 34 |
| `cave_surf` | 1 | **44.000**, loop 0.4 to 44.4 | 2 | -2.7 | -22.0 | 1.8 of 25.9 / -16.9 dB / 73 |
| `cave_air` | 1 | **39.000**, loop 0.4 to 39.4 | 2 | -8.3 | -22.0 | 1.5 of 8.1 / -99.0 dB / 28 |
| `beach_wind` | 1 | **46.000**, loop 0.4 to 46.4 | 2 | -7.0 | -22.0 | 1.7 of 9.9 / -29.3 dB / 63 |
| `run_up` | 8 | 2.6 to 4.2 | 1 | -3.3 | -20.0 |  |
| `draw_back` | 8 | 2.3 to 3.4 | 1 | -3.0 | -20.0 |  |
| `wade_slow` | 10 | 1.0 to 1.0 | 1 | -2.5 | -20.0 |  |
| `wade_fast` | 10 | 0.7 to 0.7 | 1 | -2.5 | -20.0 |  |
| `surge` | 4 | 2.4 to 3.1 | 1 | -7.3 | -20.0 |  |
| `rock_slap` | 7 | 1.7 to 2.5 | 1 | -2.4 | -20.0 |  |
| `leaf_gust` | 6 | 3.2 to 4.8 | 1 | -5.8 | -20.0 |  |
| `sand_hiss` | 6 | 1.9 to 3.0 | 1 | -3.8 | -20.0 |  |
| `far_call` | 7 | 2.4 to 3.1 | 1 | -2.6 | -20.0 |  |
| `cave_drip` | 10 | 0.8 to 1.0 | 1 | -2.4 | -20.0 |  |
<!-- /place -->

## How they were made

(The dinosaurs, and of the place all but the sea.)

As every animal here before: cut, slowed and layered from CC0 recordings, nothing synthesised, and whatever holds a note pressed down (`untune`). The first recordings are not in the repository and could not be fetched, so these are cut from the project's **finished** CC0 sounds: ravens, goose and porcupine of the Court, the Beast's dogs and lions, water of the choir, sand, cloth and bone. That is one generation more than the others, partly out of mp3. Should a voice not convince, recording or fetching a new CC0 animal for it is the way, not more filtering. Which files went into which: `tools/vista/shore-snd/used.json`; the credits: `game/vista/snd/fight/shore/CREDITS.md`.

| `tools/vista/shore-snd/` | |
|---|---|
| `build_shore.py [name …]` | makes all files (a good minute), or those of `runner`, `surf`, `flyer`, `club`, `tyrant` or one sound. Needs only this repository and `requirements.txt` |
| `runner.py` `surf.py` `flyer.py` `club.py` `tyrant.py` | the recipes, one function each, and at the end the list: how many, how loud, and for the great ones how high a point may be |
| `kit.py` | the knives; most of them are the serpent's |
| `check_shore.py [name …] [--write] [--pictures folder]` | the measurements below. `--write` puts the table into this file |
| `place.py` `build_place.py [group …]` `place.mjs [--write] [--out folder]` | the place itself: recipes, build (a minute), proof. `--out` writes a walk along the beach to listen to |
| `sea.py <recordings> [group …]` | the recorded sea (seconds). `build_place.py` never touches those files; `build_place.py -` writes only the lists and credits |
| `great.mjs [--out folder]` | the two great ones in their real fights: `js/fight-clubtail.js`, `js/fight-tyrant.js`, the Club-tail's own bones and clips. `desk.mjs`: the stand-in for the browser's audio both use |
| `fight.mjs [--out folder]` | the three pack classes in real fights by the rules of `js/roam-*.js`, without a page. `--out` writes each fight as one wav to listen to |

## The packs, for the animators: how to attach them

`js/runner-snd.js`, `js/stalker-snd.js`, `js/flyer-snd.js`. Each gives `Sound` and `hears`. What they share is `js/shore-snd.js`. The runner has it already. Four lines in the creature's own file, here for the runner:

```js
import {Sound,hears} from './runner-snd.js';
export default {id:'runner',…,
 own:{hears},                                       // 1 what the rules tell goes to the voice
 async load({ctx,place,n}){…return{…,Sound,         // 2 the class
  begin(F,host){return this.M_={}},                 // 3 must return an object: roam.js hangs the voice on it, and without one there is no sound
  step(dt,raw,beasts){this.M_?.voice?.calm(beasts,dt);…}}}}   // 4 feeding, clicks, wingbeats; and it ends the warning of one that was frozen
```

If `begin` returns a Mind of your own already, leave it so and use that object's `voice`. Use the `hears` given here and not a list of words: it also says whether the animal is in water, in the air, lame or frozen. If you need the function yourself, call it inside of yours: `hears:(name,b,e,voice)=>{…;hears(name,b,e,voice)}`.

**The attacks must have these names** in the table, as in `js/roam-trial.js`: `nip` `leap`; `snap` `surge` `slap`; `dive` `stab` `wing`. The sound goes by them, and a warning is played as fast as `times[0]` is long (.7 to 1.5 times its own speed), so the seconds may be tuned freely.

What the rules tell, and what is heard (nothing to do for it):

| | runner | stalker | flyer |
|---|---|---|---|
| `calls` | bark | rattle, water parts | scream, lower than the dive's |
| `alert` | two more barks at most, some clicks | water runs off, one hiss | wings snap open |
| `steps` | claws | in water `part`, on sand `belly` | knuckles; in the air wingbeats |
| `draws` | hiss, or scraping | rattle / hiss and two beats / water runs | scream / clack / snap |
| `swipes` | the leap's push | jaws / water or sand rushes / tail | wind / beak in sand / snap and beat |
| `wounds` | a short tear | – | – |
| `struck` | the weapon, yelp | the weapon, choke | the weapon, tearing skin |
| `dies` | – (the yelp was it) | choke, and the fall in sand or water | rattle, .75 s later |
| `lands` `wall` | body on sand (and bone) | the same, heavier; in water the tail slap | body, a little leather |
| `gives_up` | a low bark, clicks | low hiss | low scream |
| `takes off` | | | snap, wingbeat |

What only the body knows: call `voice.hear(word,{id,x,z})` at the moment the clip has it. The voice of one animal `b` is `b.voice`.

| | words |
|---|---|
| runner | `tears` `knocks` `clicks` `barks` `scrapes` `body` |
| stalker | `parts` `rises` `sinks` `slides` `hisses` `rattles` `beats`. Say `wet:true` in water |
| flyer | `flaps` `opens` `folds` `clacks` `knuckles` `passes` `screams` |

If your feeding clip tells `tears` itself, `calm()` still adds its own; both go through the same gate (at most two tears at once, .35 s apart).

**What keeps twelve of them apart.** One bark at a time, however many they are. Four feet at once at most, begun .045 s apart. In one stroke through five of them the first cry is whole, two stand behind it, the rest are left out. Twelve sounds of a kind at once (stalkers ten); only a warning, a blow or a death goes past that, and the desk itself ends at 36. What is too far off is not begun and takes nobody's place. Whoever is struck down, thrown or frozen in its warning falls silent.

## Measured

Made by `check_shore.py` from the finished files.

- **loudness**: the loudest twentieth of a second through the ear's filter (K weighting), dB. The same measure as the other fights, and their steps: the great warnings and blows -11.5 to -13.5, being struck about -14.5, feet below -25. The runners' tells are lower (-16), because three come at once.
- **centroid**: where the middle of its power lies; low is dark, high is bright.
- **flatness**: how much of it is noise and how much is lines, moment by moment, with its colour taken out. Even noise .56, a tone towards 0. Above .56 there are single clicks in it.
- **strongest line**: how far the strongest frequency stands above those round it.
- **longest line**: how long one narrow line stands 15 dB or more above its surroundings. A struck bell: over half a second.
- **held pitch**: the longest stretch with one clear pitch.

**The limits were not chosen by taste.** They are what the project's own dry sounds reach: bone, the Beast with its voice, sand, water (second line of the table). The Bellwraith's bell stands in the first line to show that the measure does tell the two apart. None of the 197 goes beyond the dry sounds in flatness, strongest line or longest line. For held pitch 50 ms are allowed, too short for a note; the dry sounds reach 10, and two files here are above that (`runner-tear1` 20 ms, `tyrant-fall0` 30 ms). So by these measures nothing in them holds a note. That does not say that they are good.

<!-- table -->
| file | s | peak dBFS | loudness dB | centroid Hz | flatness | strongest line dB | longest line ms | held pitch ms |
|---|---|---|---|---|---|---|---|---|
| **the Bellwraith's bell** (9 files), least to most | 0.86 to 3.65 | -7.3 to -2.0 | -17.3 to -10.1 | 1397 to 1961 | 0.07 to 0.18 | 27 to 40 | 710 to 3370 | 0 to 1840 |
| **the project's dry sounds** (78 files), least to most | 0.12 to 3.16 | -10.2 to -0.8 | -21.0 to -11.5 | 312 to 3097 | 0.55 to 0.82 | 2 to 15 | 0 to 200 | 0 to 10 |
| `runner-tear0` | 1.00 | -13.4 | -23.0 | 1332 | 0.65 | 9 | 20 | 0 |
| `runner-tear1` | 1.25 | -11.4 | -23.0 | 1387 | 0.62 | 9 | 60 | 20 |
| `runner-tear2` | 0.85 | -12.7 | -23.0 | 1351 | 0.63 | 10 | 10 | 0 |
| `runner-bone0` | 0.25 | -8.9 | -24.0 | 724 | 0.83 | 7 | 0 | 0 |
| `runner-bone1` | 0.35 | -6.2 | -24.0 | 721 | 0.72 | 6 | 10 | 0 |
| `runner-bone2` | 0.26 | -11.6 | -24.0 | 941 | 0.71 | 6 | 0 | 0 |
| `runner-click0` | 0.34 | -9.4 | -23.0 | 759 | 0.79 | 4 | 0 | 0 |
| `runner-click1` | 0.44 | -8.1 | -23.0 | 793 | 0.83 | 5 | 0 | 0 |
| `runner-click2` | 0.28 | -8.9 | -23.0 | 855 | 0.82 | 6 | 0 | 0 |
| `runner-bark0` | 0.36 | -2.6 | -14.0 | 1051 | 0.61 | 5 | 10 | 0 |
| `runner-bark1` | 0.42 | -4.3 | -14.0 | 1288 | 0.58 | 5 | 20 | 0 |
| `runner-bark2` | 0.31 | -3.4 | -14.0 | 1284 | 0.57 | 7 | 0 | 0 |
| `runner-nip0` | 0.80 | -3.4 | -16.5 | 2536 | 0.59 | 10 | 0 | 0 |
| `runner-nip1` | 0.80 | -1.8 | -16.5 | 2620 | 0.64 | 9 | 0 | 0 |
| `runner-nip2` | 0.80 | -3.3 | -16.5 | 2708 | 0.60 | 7 | 0 | 0 |
| `runner-nip3` | 0.80 | -1.9 | -16.5 | 2690 | 0.64 | 7 | 0 | 0 |
| `runner-nip4` | 0.80 | -2.6 | -16.5 | 2567 | 0.61 | 9 | 0 | 0 |
| `runner-step0` | 0.17 | -18.2 | -27.0 | 999 | 0.69 | 8 | 120 | 0 |
| `runner-step1` | 0.17 | -18.2 | -27.0 | 795 | 0.74 | 8 | 60 | 0 |
| `runner-step2` | 0.17 | -15.7 | -27.0 | 2499 | 0.77 | 9 | 40 | 0 |
| `runner-step3` | 0.17 | -15.0 | -27.0 | 1240 | 0.75 | 9 | 60 | 0 |
| `runner-step4` | 0.17 | -14.2 | -27.0 | 1776 | 0.80 | 9 | 40 | 0 |
| `runner-step5` | 0.17 | -14.4 | -27.0 | 1794 | 0.80 | 10 | 30 | 0 |
| `runner-scrape0` | 0.82 | -7.1 | -16.0 | 2095 | 0.59 | 6 | 0 | 0 |
| `runner-scrape1` | 0.82 | -7.6 | -16.0 | 2130 | 0.58 | 5 | 20 | 0 |
| `runner-yelp0` | 0.27 | -4.1 | -14.5 | 1428 | 0.61 | 10 | 0 | 0 |
| `runner-yelp1` | 0.23 | -2.9 | -14.5 | 1654 | 0.62 | 7 | 40 | 0 |
| `runner-yelp2` | 0.31 | -2.2 | -14.5 | 1474 | 0.60 | 6 | 10 | 0 |
| `runner-yelp3` | 0.25 | -2.8 | -14.5 | 1345 | 0.60 | 8 | 0 | 0 |
| `runner-body0` | 0.76 | -5.2 | -16.0 | 539 | 0.66 | 4 | 20 | 0 |
| `runner-body1` | 0.76 | -5.4 | -16.0 | 547 | 0.67 | 5 | 10 | 0 |
| `runner-body2` | 0.76 | -4.3 | -16.0 | 614 | 0.80 | 5 | 30 | 0 |
| `surf-part0` | 1.30 | -13.9 | -22.0 | 1048 | 0.62 | 4 | 20 | 0 |
| `surf-part1` | 1.55 | -12.6 | -22.0 | 1175 | 0.60 | 4 | 30 | 0 |
| `surf-part2` | 1.10 | -12.8 | -22.0 | 1123 | 0.60 | 4 | 30 | 0 |
| `surf-part3` | 1.42 | -13.6 | -22.0 | 1267 | 0.62 | 4 | 10 | 0 |
| `surf-part4` | 1.20 | -14.2 | -22.0 | 1391 | 0.60 | 4 | 30 | 0 |
| `surf-runoff0` | 2.10 | -4.3 | -17.0 | 2079 | 0.62 | 4 | 50 | 0 |
| `surf-runoff1` | 2.10 | -8.5 | -17.0 | 1853 | 0.63 | 4 | 50 | 0 |
| `surf-rattle0` | 1.60 | -7.9 | -19.0 | 437 | 0.65 | 3 | 30 | 0 |
| `surf-rattle1` | 1.90 | -6.6 | -19.0 | 374 | 0.68 | 4 | 20 | 0 |
| `surf-hiss0` | 1.90 | -5.3 | -13.5 | 1047 | 0.60 | 3 | 50 | 0 |
| `surf-hiss1` | 1.70 | -3.5 | -13.5 | 1187 | 0.60 | 3 | 60 | 0 |
| `surf-jaws0` | 0.47 | -1.8 | -11.5 | 852 | 0.64 | 9 | 10 | 0 |
| `surf-jaws1` | 0.47 | -0.9 | -11.5 | 754 | 0.73 | 7 | 10 | 0 |
| `surf-jaws2` | 0.47 | -0.9 | -11.5 | 770 | 0.66 | 7 | 10 | 0 |
| `surf-belly0` | 1.35 | -7.8 | -17.0 | 680 | 0.65 | 4 | 40 | 0 |
| `surf-belly1` | 1.60 | -5.2 | -17.0 | 710 | 0.66 | 3 | 150 | 0 |
| `surf-tail0` | 1.07 | -1.5 | -12.0 | 1153 | 0.67 | 5 | 10 | 0 |
| `surf-tail1` | 1.07 | -3.9 | -12.0 | 1074 | 0.70 | 4 | 10 | 0 |
| `surf-tail2` | 1.07 | -2.8 | -12.0 | 820 | 0.72 | 6 | 30 | 0 |
| `surf-choke0` | 0.85 | -4.6 | -14.5 | 514 | 0.65 | 7 | 30 | 0 |
| `surf-choke1` | 0.95 | -3.9 | -14.5 | 464 | 0.69 | 5 | 120 | 0 |
| `surf-choke2` | 0.78 | -1.2 | -14.5 | 485 | 0.64 | 5 | 30 | 0 |
| `surf-fallsand0` | 2.30 | -4.0 | -12.5 | 249 | 0.66 | 3 | 40 | 0 |
| `surf-fallwater0` | 2.70 | -2.2 | -12.5 | 620 | 0.69 | 3 | 80 | 0 |
| `flyer-snap0` | 0.58 | -4.6 | -15.0 | 632 | 0.62 | 6 | 60 | 0 |
| `flyer-snap1` | 0.58 | -2.7 | -15.0 | 804 | 0.69 | 9 | 10 | 0 |
| `flyer-snap2` | 0.58 | -4.1 | -15.0 | 766 | 0.67 | 8 | 30 | 0 |
| `flyer-beat0` | 0.74 | -11.0 | -21.0 | 427 | 0.65 | 4 | 80 | 0 |
| `flyer-beat1` | 0.74 | -11.6 | -21.0 | 455 | 0.69 | 6 | 30 | 0 |
| `flyer-beat2` | 0.74 | -9.6 | -21.0 | 331 | 0.74 | 7 | 20 | 0 |
| `flyer-beat3` | 0.74 | -8.8 | -21.0 | 234 | 0.72 | 5 | 20 | 0 |
| `flyer-wind0` | 1.50 | -6.3 | -18.0 | 835 | 0.65 | 4 | 110 | 0 |
| `flyer-wind1` | 1.75 | -2.9 | -18.0 | 842 | 0.64 | 5 | 60 | 0 |
| `flyer-scream0` | 1.32 | -3.6 | -12.5 | 2188 | 0.55 | 3 | 10 | 0 |
| `flyer-scream1` | 1.32 | -5.5 | -12.5 | 2102 | 0.57 | 4 | 20 | 0 |
| `flyer-scream2` | 1.32 | -4.1 | -12.5 | 2238 | 0.57 | 3 | 10 | 0 |
| `flyer-clack0` | 0.16 | -1.5 | -18.0 | 1677 | 0.69 | 9 | 0 | 0 |
| `flyer-clack1` | 0.18 | -2.6 | -18.0 | 1486 | 0.58 | 9 | 0 | 0 |
| `flyer-clack2` | 0.14 | -2.1 | -18.0 | 1214 | 0.74 | 9 | 0 | 0 |
| `flyer-clack3` | 0.17 | -2.8 | -18.0 | 1092 | 0.75 | 9 | 0 | 0 |
| `flyer-clack4` | 0.15 | -2.6 | -18.0 | 1065 | 0.73 | 7 | 0 | 0 |
| `flyer-beak0` | 0.68 | -1.4 | -14.5 | 498 | 0.69 | 7 | 30 | 0 |
| `flyer-beak1` | 0.68 | -2.1 | -14.5 | 595 | 0.79 | 6 | 10 | 0 |
| `flyer-knuckle0` | 0.27 | -17.5 | -26.0 | 654 | 0.68 | 6 | 50 | 0 |
| `flyer-knuckle1` | 0.27 | -16.4 | -26.0 | 378 | 0.87 | 7 | 20 | 0 |
| `flyer-knuckle2` | 0.27 | -14.1 | -26.0 | 280 | 0.69 | 9 | 10 | 0 |
| `flyer-knuckle3` | 0.27 | -17.3 | -26.0 | 256 | 0.75 | 7 | 0 | 0 |
| `flyer-tear0` | 0.54 | -3.9 | -14.5 | 1790 | 0.61 | 7 | 0 | 0 |
| `flyer-tear1` | 0.62 | -2.5 | -14.5 | 1856 | 0.64 | 7 | 30 | 0 |
| `flyer-tear2` | 0.48 | -2.0 | -14.5 | 2005 | 0.60 | 7 | 30 | 0 |
| `flyer-rattle0` | 1.70 | -3.8 | -17.0 | 963 | 0.75 | 5 | 0 | 0 |
| `flyer-rattle1` | 1.95 | -5.1 | -17.0 | 992 | 0.71 | 4 | 10 | 0 |
| `club-step0` | 0.36 | -9.2 | -20.0 | 158 | 0.79 | 6 | 10 | 0 |
| `club-step1` | 0.36 | -10.6 | -20.0 | 167 | 0.77 | 5 | 20 | 0 |
| `club-step2` | 0.36 | -10.0 | -20.0 | 223 | 0.81 | 6 | 0 | 0 |
| `club-step3` | 0.36 | -11.2 | -20.0 | 159 | 0.69 | 5 | 10 | 0 |
| `club-thud0` | 0.57 | -5.0 | -13.0 | 347 | 0.75 | 5 | 10 | 0 |
| `club-thud1` | 0.57 | -5.3 | -13.0 | 189 | 0.75 | 7 | 0 | 0 |
| `club-thud2` | 0.57 | -3.5 | -13.0 | 390 | 0.70 | 6 | 10 | 0 |
| `club-furrow0` | 0.80 | -8.1 | -17.0 | 1022 | 0.63 | 5 | 20 | 0 |
| `club-furrow1` | 0.90 | -8.2 | -17.0 | 1085 | 0.63 | 4 | 20 | 0 |
| `club-bury0` | 1.02 | -1.5 | -11.5 | 559 | 0.66 | 3 | 10 | 0 |
| `club-bury1` | 1.02 | -1.5 | -11.5 | 225 | 0.81 | 4 | 10 | 0 |
| `club-tug0` | 0.52 | -9.5 | -19.0 | 673 | 0.66 | 5 | 40 | 0 |
| `club-tug1` | 0.52 | -7.0 | -19.0 | 1151 | 0.64 | 6 | 0 | 0 |
| `club-torn0` | 1.06 | -5.7 | -14.5 | 1454 | 0.64 | 4 | 20 | 0 |
| `club-torn1` | 1.06 | -3.4 | -14.5 | 1831 | 0.64 | 4 | 10 | 0 |
| `club-scrape0` | 0.50 | -6.9 | -17.0 | 799 | 0.63 | 5 | 10 | 0 |
| `club-scrape1` | 0.50 | -4.9 | -17.0 | 1343 | 0.62 | 5 | 0 | 0 |
| `club-scrape2` | 0.50 | -8.5 | -17.0 | 1026 | 0.63 | 6 | 10 | 0 |
| `club-inhale0` | 0.78 | -10.4 | -19.0 | 761 | 0.58 | 5 | 30 | 0 |
| `club-inhale1` | 0.85 | -9.7 | -19.0 | 890 | 0.55 | 6 | 50 | 0 |
| `club-breath0` | 1.35 | -11.7 | -21.0 | 647 | 0.58 | 6 | 30 | 0 |
| `club-breath1` | 1.55 | -9.8 | -21.0 | 624 | 0.61 | 6 | 20 | 0 |
| `club-side0` | 1.12 | -3.4 | -12.0 | 367 | 0.71 | 6 | 10 | 0 |
| `club-side1` | 1.12 | -2.7 | -12.0 | 498 | 0.69 | 5 | 20 | 0 |
| `club-belly0` | 0.82 | -6.4 | -15.5 | 235 | 0.81 | 4 | 10 | 0 |
| `club-haunch0` | 0.73 | -6.8 | -15.5 | 242 | 0.73 | 5 | 20 | 0 |
| `club-haunch1` | 0.73 | -6.6 | -15.5 | 183 | 0.78 | 8 | 10 | 0 |
| `club-fall0` | 1.93 | -2.5 | -11.5 | 398 | 0.70 | 3 | 0 | 0 |
| `club-chin0` | 0.75 | -12.2 | -20.0 | 156 | 0.82 | 6 | 10 | 0 |
| `club-roll0` | 0.90 | -8.6 | -21.0 | 590 | 0.69 | 4 | 20 | 0 |
| `club-air0` | 0.62 | -5.7 | -15.5 | 1303 | 0.64 | 5 | 90 | 0 |
| `club-air1` | 0.70 | -5.8 | -15.5 | 1433 | 0.64 | 6 | 20 | 0 |
| `club-air2` | 0.55 | -5.8 | -15.5 | 1433 | 0.63 | 5 | 20 | 0 |
| `club-plates0` | 0.90 | -9.9 | -21.0 | 539 | 0.64 | 6 | 20 | 0 |
| `club-plates1` | 1.10 | -7.9 | -21.0 | 561 | 0.66 | 4 | 40 | 0 |
| `club-plates2` | 0.80 | -9.0 | -21.0 | 683 | 0.62 | 6 | 40 | 0 |
| `club-horn0` | 0.13 | -2.1 | -15.5 | 805 | 0.64 | 10 | 0 | 0 |
| `club-horn1` | 0.14 | -4.0 | -15.5 | 619 | 0.71 | 8 | 0 | 0 |
| `club-horn2` | 0.13 | -3.2 | -15.5 | 714 | 0.61 | 9 | 0 | 0 |
| `club-horn3` | 0.14 | -3.7 | -15.5 | 1089 | 0.67 | 9 | 0 | 0 |
| `club-flesh0` | 0.23 | -3.5 | -15.0 | 761 | 0.65 | 10 | 10 | 0 |
| `club-flesh1` | 0.23 | -4.3 | -15.0 | 1036 | 0.66 | 8 | 10 | 0 |
| `club-flesh2` | 0.23 | -2.2 | -15.0 | 1022 | 0.74 | 9 | 30 | 0 |
| `club-flesh3` | 0.23 | -2.3 | -15.0 | 685 | 0.69 | 10 | 10 | 0 |
| `club-flesh4` | 0.23 | -4.8 | -15.0 | 858 | 0.76 | 9 | 0 | 0 |
| `club-crack0` | 0.58 | -1.9 | -12.0 | 656 | 0.62 | 7 | 0 | 0 |
| `club-crash0` | 0.88 | -2.2 | -12.0 | 369 | 0.68 | 5 | 10 | 0 |
| `club-crash1` | 0.88 | -1.5 | -12.0 | 489 | 0.71 | 6 | 10 | 0 |
| `club-groan0` | 1.45 | -6.5 | -16.0 | 359 | 0.64 | 4 | 10 | 0 |
| `club-groan1` | 1.60 | -6.5 | -16.0 | 308 | 0.66 | 3 | 0 | 0 |
| `club-groan2` | 1.35 | -6.5 | -16.0 | 337 | 0.66 | 5 | 20 | 0 |
| `club-grunt0` | 0.46 | -9.8 | -18.5 | 337 | 0.68 | 4 | 50 | 0 |
| `club-grunt1` | 0.52 | -9.8 | -18.5 | 357 | 0.71 | 6 | 20 | 0 |
| `club-grunt2` | 0.42 | -9.8 | -18.5 | 397 | 0.67 | 7 | 10 | 0 |
| `club-grunt3` | 0.50 | -9.8 | -18.5 | 410 | 0.65 | 5 | 20 | 0 |
| `club-heave0` | 0.80 | -6.5 | -15.5 | 390 | 0.68 | 4 | 40 | 0 |
| `club-heave1` | 0.92 | -6.5 | -15.5 | 341 | 0.65 | 3 | 60 | 0 |
| `club-pain0` | 0.72 | -6.5 | -15.5 | 389 | 0.70 | 4 | 60 | 0 |
| `club-pain1` | 0.64 | -6.5 | -15.5 | 418 | 0.66 | 4 | 40 | 0 |
| `club-pain2` | 0.80 | -6.5 | -15.5 | 439 | 0.63 | 4 | 50 | 0 |
| `club-dazed0` | 1.60 | -9.8 | -18.5 | 376 | 0.64 | 5 | 20 | 0 |
| `club-dazed1` | 1.75 | -9.8 | -18.5 | 313 | 0.69 | 3 | 80 | 0 |
| `club-die0` | 2.90 | -6.5 | -15.0 | 370 | 0.67 | 2 | 50 | 0 |
| `club-chew0` | 1.32 | -17.4 | -26.0 | 1703 | 0.63 | 8 | 50 | 0 |
| `club-chew1` | 1.29 | -13.7 | -26.0 | 1057 | 0.68 | 7 | 40 | 0 |
| `club-chew2` | 1.37 | -15.1 | -26.0 | 1448 | 0.64 | 5 | 70 | 0 |
| `tyrant-step0` | 0.48 | -7.4 | -17.5 | 177 | 0.67 | 5 | 0 | 0 |
| `tyrant-step1` | 0.48 | -7.1 | -17.5 | 143 | 0.74 | 6 | 0 | 0 |
| `tyrant-step2` | 0.48 | -7.7 | -17.5 | 161 | 0.74 | 6 | 10 | 0 |
| `tyrant-step3` | 0.48 | -8.2 | -17.5 | 144 | 0.69 | 5 | 10 | 0 |
| `tyrant-breath0` | 1.83 | -12.5 | -21.0 | 769 | 0.62 | 4 | 30 | 0 |
| `tyrant-breath1` | 2.08 | -12.0 | -21.0 | 961 | 0.60 | 5 | 50 | 0 |
| `tyrant-breath2` | 1.65 | -12.6 | -21.0 | 859 | 0.61 | 3 | 10 | 0 |
| `tyrant-sleep0` | 2.95 | -12.5 | -22.0 | 776 | 0.61 | 6 | 70 | 0 |
| `tyrant-sleep1` | 3.25 | -13.5 | -22.0 | 687 | 0.61 | 3 | 30 | 0 |
| `tyrant-sniff0` | 1.09 | -11.6 | -19.5 | 1579 | 0.58 | 6 | 0 | 0 |
| `tyrant-sniff1` | 1.35 | -13.9 | -19.5 | 1667 | 0.59 | 6 | 0 | 0 |
| `tyrant-growl0` | 1.90 | -9.8 | -19.5 | 240 | 0.71 | 3 | 40 | 0 |
| `tyrant-growl1` | 2.20 | -9.8 | -19.5 | 279 | 0.68 | 3 | 40 | 0 |
| `tyrant-jaw0` | 1.00 | -9.7 | -17.5 | 686 | 0.63 | 5 | 10 | 0 |
| `tyrant-jaw1` | 1.00 | -9.8 | -17.5 | 746 | 0.62 | 5 | 10 | 0 |
| `tyrant-snap0` | 0.28 | -1.5 | -11.5 | 484 | 0.67 | 11 | 20 | 0 |
| `tyrant-snap1` | 0.28 | -1.6 | -11.5 | 603 | 0.68 | 10 | 10 | 0 |
| `tyrant-snap2` | 0.28 | -1.5 | -11.5 | 689 | 0.66 | 10 | 0 | 0 |
| `tyrant-lunge0` | 0.85 | -6.5 | -15.0 | 327 | 0.70 | 3 | 20 | 0 |
| `tyrant-lunge1` | 0.95 | -6.5 | -15.0 | 326 | 0.66 | 3 | 20 | 0 |
| `tyrant-plough0` | 0.95 | -2.1 | -12.5 | 1063 | 0.62 | 4 | 30 | 0 |
| `tyrant-plough1` | 1.05 | -2.1 | -12.5 | 1031 | 0.63 | 4 | 20 | 0 |
| `tyrant-claws0` | 0.62 | -5.2 | -15.5 | 778 | 0.62 | 5 | 20 | 0 |
| `tyrant-claws1` | 0.62 | -3.6 | -15.5 | 1105 | 0.63 | 4 | 0 | 0 |
| `tyrant-claws2` | 0.62 | -6.3 | -15.5 | 767 | 0.64 | 4 | 20 | 0 |
| `tyrant-lift0` | 1.00 | -9.6 | -17.5 | 1109 | 0.62 | 5 | 30 | 0 |
| `tyrant-lift1` | 1.00 | -9.6 | -17.5 | 1124 | 0.63 | 4 | 30 | 0 |
| `tyrant-stamp0` | 1.07 | -2.2 | -11.5 | 496 | 0.73 | 5 | 0 | 0 |
| `tyrant-stamp1` | 1.07 | -1.5 | -11.5 | 375 | 0.73 | 3 | 0 | 0 |
| `tyrant-tail0` | 0.72 | -3.2 | -15.0 | 1680 | 0.61 | 4 | 20 | 0 |
| `tyrant-tail1` | 0.80 | -5.0 | -15.0 | 1394 | 0.61 | 7 | 40 | 0 |
| `tyrant-slam0` | 0.86 | -1.5 | -12.5 | 282 | 0.75 | 4 | 20 | 0 |
| `tyrant-slam1` | 0.86 | -2.5 | -12.5 | 179 | 0.69 | 4 | 10 | 0 |
| `tyrant-crash0` | 1.10 | -1.9 | -11.5 | 376 | 0.68 | 6 | 30 | 0 |
| `tyrant-crash1` | 1.10 | -1.5 | -11.5 | 262 | 0.71 | 6 | 20 | 0 |
| `tyrant-flesh0` | 0.25 | -4.1 | -15.0 | 728 | 0.70 | 11 | 10 | 0 |
| `tyrant-flesh1` | 0.25 | -5.6 | -15.0 | 734 | 0.64 | 9 | 0 | 0 |
| `tyrant-flesh2` | 0.25 | -3.8 | -15.0 | 642 | 0.66 | 9 | 0 | 0 |
| `tyrant-flesh3` | 0.25 | -4.4 | -15.0 | 698 | 0.68 | 9 | 0 | 0 |
| `tyrant-flesh4` | 0.25 | -5.6 | -15.0 | 801 | 0.61 | 8 | 0 | 0 |
| `tyrant-pain0` | 0.80 | -6.5 | -15.5 | 382 | 0.66 | 3 | 50 | 0 |
| `tyrant-pain1` | 0.72 | -6.5 | -15.5 | 395 | 0.67 | 4 | 30 | 0 |
| `tyrant-pain2` | 0.90 | -6.5 | -15.5 | 322 | 0.69 | 3 | 80 | 0 |
| `tyrant-stagger0` | 1.38 | -6.5 | -16.0 | 234 | 0.68 | 3 | 10 | 0 |
| `tyrant-stagger1` | 1.38 | -6.5 | -16.0 | 213 | 0.71 | 3 | 30 | 0 |
| `tyrant-dazed0` | 1.80 | -9.8 | -19.0 | 620 | 0.63 | 4 | 10 | 0 |
| `tyrant-dazed1` | 1.95 | -9.8 | -19.0 | 585 | 0.64 | 4 | 10 | 0 |
| `tyrant-wake0` | 2.60 | -6.8 | -16.0 | 425 | 0.67 | 5 | 50 | 0 |
| `tyrant-grunt0` | 0.50 | -9.8 | -18.5 | 212 | 0.74 | 5 | 10 | 0 |
| `tyrant-grunt1` | 0.56 | -9.9 | -18.5 | 225 | 0.74 | 3 | 0 | 0 |
| `tyrant-grunt2` | 0.46 | -9.8 | -18.5 | 268 | 0.67 | 4 | 60 | 0 |
| `tyrant-inhale0` | 0.74 | -9.8 | -18.5 | 961 | 0.61 | 6 | 40 | 0 |
| `tyrant-inhale1` | 0.80 | -9.7 | -18.5 | 1053 | 0.61 | 5 | 80 | 0 |
| `tyrant-roar0` | 2.05 | -6.5 | -13.5 | 386 | 0.66 | 2 | 10 | 0 |
| `tyrant-roar1` | 2.20 | -6.5 | -13.5 | 369 | 0.65 | 3 | 50 | 0 |
| `tyrant-fall0` | 2.04 | -2.3 | -11.5 | 294 | 0.69 | 3 | 10 | 30 |
| `tyrant-die0` | 3.55 | -6.5 | -15.0 | 325 | 0.67 | 3 | 20 | 0 |
<!-- /table -->
