# The sounds of the three pack dinosaurs

Carrion runner (`runner-…`), Surf stalker (`surf-…`), Cliff flyer (`flyer-…`): 78 files, 28 sounds, after the lists in `DINOSAURS.md` 3, 4 and 5. **Measured, not listened to.** Nobody has heard any of them yet; the owner's ear decides.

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

## How they were made

As every animal here before: cut, slowed and layered from CC0 recordings, nothing synthesised, and whatever holds a note pressed down (`untune`). The first recordings are not in the repository and could not be fetched, so these are cut from the project's **finished** CC0 sounds: ravens, goose and porcupine of the Court, the Beast's dogs and lions, water of the choir, sand, cloth and bone. That is one generation more than the others, partly out of mp3. Should a voice not convince, recording or fetching a new CC0 animal for it is the way, not more filtering. Which files went into which: `tools/vista/shore-snd/used.json`; the credits: `game/vista/snd/fight/shore/CREDITS.md`.

| `tools/vista/shore-snd/` | |
|---|---|
| `build_shore.py [name …]` | makes all files (20 s), or those of `runner`, `surf`, `flyer` or one sound. Needs only this repository and `requirements.txt` |
| `runner.py` `surf.py` `flyer.py` | the recipes, one function each, and at the end the list: how many, how loud |
| `kit.py` | the knives; most of them are the serpent's |
| `check_shore.py [name …] [--write] [--pictures folder]` | the measurements below. `--write` puts the table into this file |
| `fight.mjs [--out folder]` | the three classes in real fights by the rules of `js/roam-*.js`, without a page. `--out` writes each fight as one wav to listen to |

## For the animators: how to attach them

`js/runner-snd.js`, `js/stalker-snd.js`, `js/flyer-snd.js`. Each gives `Sound` and `hears`. What they share is `js/shore-snd.js`. **Nothing is wired yet.** Four lines in the creature's own file, here for the runner:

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

**The limits were not chosen by taste.** They are what the project's own dry sounds reach: bone, the Beast with its voice, sand, water (second line of the table). The Bellwraith's bell stands in the first line to show that the measure does tell the two apart. None of the 78 goes beyond the dry sounds in flatness, strongest line or longest line. For held pitch 50 ms are allowed, too short for a note; the dry sounds reach 10, and one file here is above that (`runner-tear1`, 20 ms). So by these measures nothing in them holds a note. That does not say that they are good.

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
<!-- /table -->
