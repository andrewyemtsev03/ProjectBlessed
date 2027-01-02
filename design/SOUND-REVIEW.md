# What Astra heard: the order of work for sound

Astra listened to the whole game (2027-01-01). These are her verdicts as the Director passed them on; they replace the earlier order for the real recordings. Paths are relative to `game/vista/snd/`. After each group: before and after clips for her, then a report.

## State

| group | state |
|---|---|
| 1 with the bug and the timing notes | heard and kept: all ten Lady sounds (`ladyrush` is right, do not raise it further), `handshut`, `ui_close`, the Stomp's slam (take 3 best), `crit` but take 4 |
| 1, her corrections | heard and kept: `crit4` a deeper fracture without the hollow wood; `card_turn` the old rustle again without the 180 ms in front of it; `ladystep0-5` wet stone and loose grit instead of the hollow ring; `ladyglint0-2` without the squeak; in `js/tell-mix.js` the Bellwraith's row halved (3/12 to 1.5/6 dB) and his own bells never dip |
| 2, the voices | heard, culled; the Club-tail, the fire head, the ice deaths and the last breath redone, heard and culled ("Verdict on the third batch" below): `tyrant-roar`, `tyrant-growl`, `club-groan`, `club-grunt`, `club-die`, `scream_*`, `die_*`, `last*` |
| 2, the rest of the voices | heard, culled ("Verdict on the fourth batch" below): `tyrant-pain` `grunt` `lunge` `breath` `inhale` `stagger` `dazed` `die`, `club-pain` `heave` `dazed`, `last` |
| 3, chest and haul | heard and kept, all of it (`haul` "excellent"). Somebody did speak in the chest: `mg_saddle` begins with the recordist reading out his number |
| 4, blades in flesh, hide and horn | heard, culled ("Verdict on the fifth batch" below) |
| 4, glass, oak and straw per weapon; more horn and hide | heard, culled ("Verdict on the sixth batch" below). Made anew and kept: the torch on glass and oak, `thornglass`. `sword-horn9-12` softened and switched on, `crowhit4`, `5` with quieter snaps: both kept |
| 4, roll, equipment, swings, the Hook's chain, the weight of a step | heard, culled ("Verdict on the seventh batch" below): 110 of 121 kept. `hook/taut` made anew and kept |
| 5, the creatures: flyers, runners, scorpion, stalker, the serpent's three warnings | heard, culled ("Verdict on the eighth batch" below): 58 kept, 32 out; what she sent back was made anew, heard and culled ("Verdict on the ninth batch" below). |
| 5, the things: the Hand, cave drops, Mjolnir, the Last Door, `dig0`, burn and frost ticks, the relics; the Beast's deaths, the flyers' low cries | heard ("Footsteps, guns and the held-back sets" below): six sets in the game, the rest partly to be made anew |
| gun shots | in the game: all kept |
| footsteps | stone and packed snow in the game, the tombs on the stone set; bone, rubble, the glassworks' sand and the walk on the tombs' jars in the game since; held back: earth, the heaps of glass, the tombs' own tiles, the deep snow sprint, the fast gaits on the jars, and sand, which has no source yet (below) |

## Footsteps, guns and the held-back sets (Astra again, 2027-01-01, after the owner played)

The owner: "Footsteps sound horrible and gun shots dont sound too great." Astra listened as a player would (twenty seconds of walking, running, sprinting; guns between sword blows) and took back what she had approved of both before. New recordings stay out of the game until she has said KEEP.

**In the game now** (she has heard both changes): the weight that lay under every dry step is gone, and all dry steps and the boot's leather lie 6 dB lower (`KIND` in `js/sound.js`). Steps in shallow water are good: untouched, and the model for the rest. Switched on, heard and kept: Mjolnir's spin 0-4 and catch 0-3, Giant's Bone growing, Ember Step, Stagger Ring, Still Heart's breath, the wheel's `dig0`.

Steps, what is wrong, worst first: every contact too emphatic, as if he struck the ground with something he carries; the same padded knock on every ground (gone); run and sprint alike, 305 and 300 ms from contact to contact though he is 63 % faster; abrupt attacks; no left and right boot. More takes of the same kind do not help: new ones come from continuous passages of one person in heavy boots, walk, run and sprint apart, with the movement round each contact left in.

| ground | she hears | wanted |
|---|---|---|
| stone (worst) | a wet slap and a hard crack, "meat on a table"; wet stone a hollow knock | dry uneven flagstones: heel, sole, slight grit |
| boards | hammering a hollow box, far too loud | a thick supported oak floor that gives now and then |
| sand | an airy hiss, a padded slap, a brushed microphone | boots sinking in dry beach sand, grains thrown by the toe |
| snow | a sneeze; a rattle that comes back in deep snow | packed snow pressed together, a softer collapse under it |
| dirt | the best texture | hard-packed earth, sparse grit |
| painted stone, tile, paving, brick, rubble | the same faults | as stone, each its own |
| bone, glass | too explosive for plain walking | less |

Guns: `fight/weapon/pistol0-2` serve the pistol, the Cinder Maw and Severance alike: "an explosion followed by a descending cloud of bass", a cannon or a spell. Wanted: a voice for each, six or more whole black-powder shots, a violent crack first, less mass below, the ragged tear of powder and gas, a quick decay, a tail that answers the place; not louder. `mawbreak`, `mawfeed`, `pistolset`: iron under spring tension, a breech that opens, a charge seated, a positive closure.

### First new takes: stone, boards, guns

Astra's last verdicts (a new listener judges what comes next):

| set | verdict |
|---|---|
| guns: Maw, Severance, pressed, the lock | KEEP, all. Echo between walls (gallery, crypt) as it is; under the open sky 4 dB less echo, the shot itself untouched. In the game |
| stone walk | REDO: a1, a6, b2, b3, b4, b5 (wet debris, chirps, loose rattles as the boot lands) |
| stone run | KEEP without a4, a7, b0, b3, b6, and 3 dB down |
| stone sprint | KEEP without b4, b5, and 3 dB down |
| boards walk | KEEP without a4, a5, and 2 dB down |
| boards run | REDO: hollow hard galloping clacks; wanted: heavy leather boots running on solid supported boards |
| boards sprint | REDO: the gallop tires at speed; wanted: a shorter, weightier sole contact |

**Agent 178's verdicts on the second takes** (2027-01-01; take numbers never change, what is out is named in `out` in steps.py):

| set | verdict |
|---|---|
| stone | **IN THE GAME**, whole. Walk: b11 added; a7 a8 b8 b10 b13 out (scrape, wet gulp, loose clatter, watery). That leaves 5 takes for one foot and 4 for the other; run 6 and 5, sprint 6 and 4 |
| slabs | pass, held until the whole court passes. Out: walk a0 a1 a3 b4, run a5 b2, sprint a3 b4; sprint 1 dB down |
| paving walk | KEEP without a3 a6 |
| paving sprint | KEEP without a3 b4 b5, 2 dB down |
| paving run | REDO, all: "a series of hollow wooden knocks"; wanted: boots running on solid, closely fitted outdoor stone, heel and sole as one short rolling contact |
| sand | REDO, all three: the boots strike something hard; tails that rattle (walk), rubbery squeaks (run b2 b5), a chirp (sprint b4), clacking, wet crunches. Wanted: continuous heavy boots crossing deep, loose, DRY beach sand, the sole sinking, grains moving through the push-off; not the same separate throw of sand behind every step |
| boards walk | as passed |
| boards run | KEEP a0 a3 a4 a5 b0 b1 b3, 2 dB down; a2 b2 b4 out |
| boards sprint | REDO, all: broad explosive slaps and hard clacks by turns; wanted: one person sprinting in leather boots on thick supported boards, the microphone hearing sole and floor together. Boards wait for it |

The quieter paving and slabs are right: the old levels do not come back. All cuts and levels above are in the files. New and old takes are not mixed on one ground.

WHERE STONE IS HEARD: on the stone of the shrine's alcove by the fire and on the gallery's stone end. The choir is shallow water, the tombs `tile`, the glassworks `brick`, the courts sand, paving and slab. Clip for a shortcut: `steps-tombs-on-stone-set-{old,new}`, the passed stone set in the tombs in the place of `step_tile`; not in the game.

Steps: `tools/vista/sound/steps/steps.py` -> `snd/steps/<ground>/<gait>-<a|b><n>.mp3`; a and b are his two feet, as they followed each other in the recording. Guns: `tools/vista/sound/guns/guns.py` -> `snd/fight/weapon/`. Recordings and their authors: `snd/steps/README.md`, `snd/fight/weapon/GUNS.md`.

| set | takes | from |
|---|---|---|
| stone | walk 7+7, run 8+8, sprint 6+6 | one person in medieval leather boots on dry pavement who walks (480 ms), runs (335 ms) and runs faster (300 ms) in one recording |
| boards | walk 7+7, run 8+8, sprint 6+6 | walk: heavy boots on an old wooden floor. Run and sprint: thrown out, made again (above) |
| `mawshot` 0-6 | the Cinder Maw | each a musket in the open field for the crack and another gun close by for the powder, brought to one barrel |
| `sevshot` 0-5 | Severance | six shots of one .44 black-powder gun, each with a bright dry crack in front; nothing below 160 Hz |
| `gunpress` 0-5 | either gun let off against somebody or into the ground (the pair specials, `js/hero-chain.js`) | darker, pressed; the old shot was played at 66 to 74 % of its speed there, which was the descending bass at its worst |
| `mawbreak`, `mawfeed`, `pistolset` 0-2 | the lock | an old flintlock's lock, a break-open gun's latch and closing, a ramrod |

How loud, as the ear weighs the loudest twentieth of a second, new against old in the clips: stone walk -2, run -1, sprint 0 dB; boards walk -2, run -2.5, sprint -1.5 dB; Maw -2, Severance -3, pressed -1.5 dB. The energy of a shot has fallen by 20 dB after 0.1 to 0.2 s (it was 0.95 s). The tail is the place's own echo: between walls the shot sends more into it (`fight-snd.js`: shot).

From contact to contact in the page: run 303 ms at 4.6 m/s, sprint 298.5 ms at 7.5 m/s. That is the animation's own (305 and 300 ms in `hero.json`): all he gains by sprinting is length of stride.

Clips: `steps-{stone,boards}-{walk,run,sprint}-{old,new}`, `steps-*-walk-run-sprint-new`, `guns-{maw,severance,press}-new`, `guns-both-old`, `guns-fight-mix-{old,maw-new,severance-new}`, `guns-reload-{old,new}`, `guns-tail-{open-air,gallery,crypt}-new`.

### The other grounds (Agent 178's order)

Agent 178 ranked the ten weakest things a player often hears (2027-01-01): 1 sand (`step_drift`: brushed air, padded knocks), 2 paving and slabs (crackles like debris; hollow), 3 snow and deep snow (puffs of air, loose rattling), 4 wet stone (hollow, a squeak that comes back), then 5 `fight/wound0-1`, `more/wound0-2` (tearing; flat slap), 6 `shore/runner-step0-5` (wooden tapping), 7 `more/ui_look0-5` (electronic ticks), 8 `more/burn0-3` (clap and scatter), 9 `shore/runner-click0-2` (bubbling trill), 10 `hand/handslosh0-2` (hollow groan).

The desert court, **held back** (`steps-sand`, `steps-paving`, `steps-slab`); the verdicts stand in the table above. The three lie side by side on one floor, so they should go in together. Sand is also the beach's.

| set | takes | from |
|---|---|---|
| paving walk | 7+7 | 69 s of an even walk on a pavement, heel and sole apart |
| paving run | 7+7 | trekking boots running on paving |
| paving sprint | 6+6 | a man running on a pavement (305 ms), toned towards the paving run |
| slab walk | 7+7 | a heavy slow walker in a street, heel, sole and toe |
| slab run, sprint | 7+7, 6+6 | the same man running (308 and 279 ms), other passages, toned towards the slab walk |

Takes after which something falls or crackles, or whose weight comes later than 45 ms after the first touch, rank last (`clean` in steps.py). Falls and rolls on these grounds use the run's takes (`beneath` in sound.js). The loudest twentieth of a second, new against old: sand 1 dB, paving 3 dB, slabs 5 dB lower.

Clips: `steps-{sand,paving,slab}-{walk,run,sprint}-{old,new}`, `-takes` (each take by itself, 0.9 s apart), `steps-{sand,paving,slab}-walk-run-sprint-new`. Order in the `-takes` clips: a0 b0 a1 b1 ..; (sand: see below).

**Sand again, and the snow** (cut, held back: `steps-sand`, `steps-snow`, `steps-deepsnow`; to be heard next):

| set | takes | from |
|---|---|---|
| sand walk | 8+8 | somebody walking over dry sand in the desert (sneakers), its tone brought towards the boots of the run |
| sand run | 7+7 | heavy mountain boots running through sand, close to the microphone; the recording calls the sand wet. Sole first, then the sand giving way, as recorded |
| sand sprint | 6+6 | the dry desert walk again, other steps, cut short for the push and toned towards the boots: NOT a real sprint |
| snow walk | 5+3 | mountain boots on snow |
| snow run, sprint | 6+8, 5+5 | heavy boots running fast over half packed snow with some crust |
| deep snow walk, sprint | 7+7, 6+6 | one person in deep snow; the sprint is other steps of that walk, cut short: NOT a real sprint |
| deep snow run | 6+5 | another walker, the snow gives in one go; toned towards the deep walk |

No sand is added behind the steps any more: what moves is in the recordings. Snow 5 dB and deep snow 4 dB quieter than the old ones, by the loudest twentieth of a second (as with paving and slabs). Clips: `steps-{sand,snow,deepsnow}-{walk,run,sprint}-{old,new,takes}`, `steps-{..}-walk-run-sprint-new`. Order in `-takes` a0 b0 a1 b1 .., without the numbers left out: sand walk a0 a3 b1 b5; snow walk a0 b1 b3, run a3 a5, sprint a5 b1; deep run a6 b5 b6.

**Agent 178's verdicts on sand and snow:**

| set | verdict |
|---|---|
| packed snow | **IN THE GAME**: walk without a4 (double knock), run without b3 a4 b7, sprint without b0 b2; level as supplied. Left: walk 4+3, run 5+6, sprint 5+3 |
| the shrine's other floors | the old wet stone by the fire 5 dB down, the old deep snow 4 dB down, until theirs pass |
| tombs | **IN THE GAME** as a stopgap: `tile` uses the stone set (`LENT` in sound.js) until `tile-own` is taken out of HELD |
| deep snow walk | KEEP without a1 a3 a4 a5, held |
| deep snow run | REDO: short airy bursts, clatter, no sinking |
| deep snow sprint | REDO: clearly accelerated walking; b4 a hard knock. Wanted for both: someone really running and sprinting through loose powder over a packed base, breaking through, sinking, dragging snow forward. The level is right |
| sand | REDO, all three, the second time. Walk: loose bright scatter like gravel or crumpled paper, b9 a hollow gulp. Run: wet, sticky slap and suction (a0 a2 a3 a4 a6). Sprint: fast little slaps, no stronger push; from run to sprint he changes his shoes. Wanted: boots in loose DRY sand at all three speeds, from one source if possible, a soft landing, grains moving long and unevenly behind the sole. Search wider first; if there is no true run or sprint, say so and do not shorten walks |

The doubled landings of the sideways and backward runs are mended at their source (b496681: one landing per boot and stride, 250 to 330 ms apart at a run). js/ear.js still lets only one through within 60 ms, as a safety net.

**The third cut** (agent 173, 2027-01-01, all held back, nobody has listened yet; clips `steps-<ground>-<gait>-{old,new,takes}` and `small-<number>-<name>-{old,new}`):

| set | takes, left + right | the recording |
|---|---|---|
| sand, all three | 7+7 each | one author, one session, one tray of loose sand (Joao_Janz, Footsteps_Sand 1 to 4): four separate passages that go from long and slow to short and hard. Walk 2 and 1 with the foot lifting out at the end, run 3, sprint 4. Nothing is shortened and nothing laid over it. His pages do not say how fast he goes, what he wears, or that the sand is dry; that it is dry and that 3 and 4 serve as run and sprint is read from the pictures |
| deep snow run, sprint | 7+7, 7+7 | boots on powder snow, no noise behind them; he walks, then really runs (one step in 470 ms: run), then faster (390 ms: sprint). Late cracks of the crust are let down. The passed walk is untouched |
| wet stone (new: `steps-wetstone`) | 7+7, 6+6, 6+6 | wet boots on rock, walk and a real run. There is NO true sprint: its takes are other steps of the same run with a shorter push |
| paving run | 5+6 | mountain boots really running on rock; toned towards the passed walk |
| boards sprint | 6+6 | a real run on a solid wooden floor, one microphone |
| tile (new: `tile-own`; held back, the tombs keep the steps on stone) | 4+4, 6+5, 6+6 | mountain boots on tile, walk and a real run; the sprint is the fast run on rock, toned towards it |
| brick (new: `steps-brick`) | 7+7, 6+6, 6+6 | the same mountain boots on rock: walk, run, fast run, toned towards wet stone. No recording of boots on wet brick was found |
| 5 `hero-wound` | 5 | a fist's weight, a heavy cloth and a leather hit, a short breath out 70 ms later |
| 6 `runner-feet` | 6 | the firm sand passage slowed for weight, a drag through sand for the claws, a little grit |
| 7 `ui-look` | 6 | the evenest 130 ms of somebody unrolling stiff parchment, no click in front |
| 8 `body-burn` | 4 | a torch swung about: two or three uneven flares in .8 s, embers far behind; begins softly |
| 9 `runner-throat` | 3 | an alligator's growl shut three or four times at uneven moments, its hiss as breath between |
| 10 `hand-slosh` | 3 | a big bottle, partly full: tipped, stopped, turned back |

**The last grounds** (agent 173, 2027-01-01, all held back, nobody has listened yet; clips `steps-<ground>-<gait>-{old,new,takes}`):

| set | takes, left + right | the recording |
|---|---|---|
| earth (the wheat field) | 7+7, 7+7, 6+6 | one author on hard dirt: a walk, a real run (370 ms a step), a faster one from his other recording (300 ms) |
| rubble (the courts) | 6+7, 5+6, 6+6 | walk: boots over rubble in a cave. Run and sprint: another man's gravel-and-dirt passages, one step at a time, toned towards the walk: NOT a recorded run |
| bone (the tombs) | 5+6, 5+6, 4+6 | dry boots on rock, walk and a real run, with real bones pressed and dragged under the sole. LAID TOGETHER: nobody has recorded boots that run over bones in the public domain. The sprint is the later half of the run |
| glass (the tombs) | 6+6, 6+6, 5+5 | one person on glass: a quick walk, then a run; the sprint is the second half of that run |
| shards (the glassworks' heaps) | 7+7, 6+6, 6+6 | walk: another, denser heap; run and sprint: the quick walk and the run of the set above, toned towards it |
| kilnsand (the glassworks' sand) | 5+5, 7+7, 7+7 | the passages of the new sand, duller and firmer: a thin wet layer on brick. Falls with the sand set, if that falls |

Where these are in, the first step onto a heap no longer breaks out (`FRESH` in sound.js): it is an ordinary step, 1.2 dB louder. Stubble, straw and ash in the field have nobody's complaint and are as they were.

**Agent 178's verdicts on 72b4c8e, and what was done** (2027-01-01). IN THE GAME, cut as the listener asked:

| set | verdict | in the game now, left + right |
|---|---|---|
| wet stone | walk without a2 b2 a4 b4 a6; b0 b1 b3 b5 the same steps as a0 a1 a3 a5 (the author laid his passage end to end); run without a0 a2 a4 a5; sprint without b0 b1 b4 | walk 4+5, with b7 b8 b9 b10 new in place of the copies: NOT HEARD YET; run 2+6, sprint 6+3 |
| paving | walk, sprint KEEP; run without b1 a4 | 5+7, 4+5, 5+4 |
| slab | KEEP | 4+6, 6+6, 5+5 |
| boards | walk, run KEEP (b0, b2 were a1, a3 over again); sprint without a0 b3, 1 dB down | walk 5+7, with b11 b14 new in place of the copies: NOT HEARD YET; 4+3, 5+5 |
| brick | walk without b2 b3 a6; run without b0 b2; sprint without a2 a4 b5, 1 dB down | 6+5, 6+4, 4+5 |
| tile | only the sprint, without a2 a4, 2 dB down | 4+6; walk and run stay those on stone |
| deep snow | only the walk | 3+7; run and sprint are the old step |
| the blow he takes | the two in `fight/` out, the three in `fight/more/` 2 dB down; the middle one is the reference | `fight/wound0-2` |
| parchment | 2, 3 out, the rest 4 dB down | `ui_look0-3` |
| the Hand's glass | 0 out, the rest 3 dB down | `handslosh0-1` |
| Mjolnir | flesh, horn, straw, bone KEEP; wood without 1 2 4, glass without 2 | till there is a hide of its own, hide has the blow on flesh; the bare iron is the old one |
| the Hanged Hand | flood, shuts, sinks KEEP | the arms come up and let go without a sound of their own, as before |

Paving and slab went in without the sand: each ground is held back by itself, and the court's sand keeps its old step.

REDO, **from other recordings, not other cuts**. For every one of them candidate recordings are laid out uncut first, and the listener picks the source:

| set | heard as | wanted |
|---|---|---|
| sand, the third time | "sandpaper dragged across a surface", "identical bursts of friction"; the sprint "hard clapping on a solid surface" | boots sinking into loose dry outdoor sand, with the weight going over |
| deep snow run, sprint | "a separate hollow plop after the crunch"; "every contact doubles, a gallop underneath" | one deeper compression in one movement |
| tile walk, run | loose debris, scraping; hollow wooden clops | clean leather soles on fitted tiles |
| `runner-feet` | a continuous flutter | single clawed feet on loose sand, softer landings |
| `body-burn` 0-3 | poured liquid with rattling metal | cloth burning close by, embers flaring unevenly |
| `runner-throat` | three gated chuckles | one continuous uneven breath out of a reptile |
| Mjolnir `hide`, bare iron | padded; lacks iron | |
| `handbreaks`, `handlets` | cartoon bubbles, suction pops | |
| the Door's pull | accelerates like an engine | heavy timber bending on a loaded hinge |
| `tick_fire` | miniature gunshots | soft ember ignition |
| `cave_drop` | mouth clicks | real drops into shallow water in a stone space |

The grounds cut after these (earth, rubble, bone, glass, the glassworks' heaps and sand) are to go the same way, source first.

**The candidates lie ready** (agent 173, 2027-01-02): a folder for every sound in the media folder under `sources/`, each with a `LIST.md`; the whole list is [SOUND-SOURCES.md](SOUND-SOURCES.md). The waiting cut of the glassworks' sand comes from the recordings that failed as desert sand, so its source should be chosen anew, not the cut listened to.

Wet stone, the run: two more steps of the left foot, a6 and a7, from the same recording, cut and not in the game until they are heard (`wait` in steps.py). Clip `steps-wetstone-run-left-takes`: a1, a3, then a6, a7. (Passed, in the game.)

**The listener on hand-over 1** (98772b8): wet stone walk b7 b8 b10 KEEP, b9 CUT (splash, bright scrape); boards walk b5 b11 b14 KEEP, b6 CUT (b5 once more); boards sprint b2 KEEP, b4 CUT, b5 REDO; wet stone run a1 a3 KEEP, but two takes for one foot are heard as such after twenty seconds. Levels stay. The cuts are made, and the replacements passed (next section).

### The listener on all 163 candidates and the new steps (Agent 178, 2027-01-02)

**In the game now:** wet stone run a1 a3 a6 a7; boards sprint b0 b2 b7 (b1 too close to b0, b5 out). Levels as they were. Boards sprint wants one more distinct right-foot take some day.

**Chosen sources.** Numbers as in [SOUND-SOURCES.md](SOUND-SOURCES.md), seconds in the candidate's WAV. All fourteen are cut; 1 to 9 passed and are in the game (verdicts below), 10 to 14 are held back.

| | sound | from | how | state |
|---|---|---|---|---|
| 1 | Mjolnir, bare iron | `mjolnir-iron` 05 at 15.2-20.9, best 17-20.9; under it 02 at 13.4-18.8, only the first instant of each blow | speech at 13-14 stays out; never 03 07 09 10, they ring like bells | in the game |
| 2 | Mjolnir on hide | `mjolnir-hide` 03, blows near .66, 2.84, 5.25, 7.43, 14.61; rather .55-.95, 2.7-3.1, 7.3-7.75 | compact, no second blow; the loose metal and the handling after each are cut off | in the game |
| 3 | the Hand comes up | `hand-breaks` 01 at .45-1.1, 3.75-4.8, 7.1-8.3 (no round bubble); 02 at 2.35-3.55 for the first big lift, ending before the gulp | quieter than the flood | in the game |
| 4 | the Last Door's pull | `door-pull` 02 at 1.15-2.25, 5.35-6.55, 7.1-8.7; 04 at 13.7-15.1 as a short strain | the uneven catches stay; never faster | in the game |
| 5 | the serpent's burn | `fire-ticks` 09, the flare after each strike: .28-1.20, 4.82-5.85, 8.32-9.40, 11.6-12.55, 15.35-16.35 | never the strike; a short bloom that vanishes into the fire | in the game |
| 6 | a body burns | `body-burn` 07 at 10-14, 24-30, the soft moments between the snaps, without the rumble of the wind; 02 at 17-20, 23-26 very quietly under it | it breathes quietly and unevenly | in the game |
| 7 | the runners' throat | `runner-throat` 01, the alligator: 6.0-8.4, 9.2-10.6, best 19.2-23.8; not the opening, not 14-18 | every breath whole, nothing switched on and off | in the game |
| 8 | the Hand lets go, its leather | `hand-lets` 03 at 6.1-7.9, 9.0-10.2, 14.6-16.5 | not the crack near 12.5 | in the game |
| 9 | deep snow, run (a trial) | `deepsnow` 03 at 1.2-5.8, 7.1-9.3 | not the later breaks of the crust | in the game |
| 10 | earth | `earth`: run 02 at 7.5-14.8, walk 05 at 10-17 | | in the game, all three gaits |
| 11 | rubble | `rubble` 08 at 0-5.5, 6.5-10.9 (contacts near 2, 3, 4, 8), second 07 at 11.5-15.1 | the deeper contacts | in the game |
| 12 | bone | `bone` 02 at 2.7-5.8, 6.9-11.3 for the fracture, 07 at 2.8-12.6 (walk), 24-32 (run) for the boot | one fracture inside a contact, plain steps between | in the game |
| 13 | glass | `glass` 07 at 7.5-12.7, 22.5-28; 01 at 1.2-6.6 (walk), 10.2-14 (quicker) | | the jars in the game, all three gaits; the heaps too |
| 14 | the glassworks' sand | `kilnsand` 05 at 1-5.5, 7-10.9 (the same recording as rubble 08) | the lighter, finer contacts | in the game |

**No source yet**, to be looked for again and laid out uncut:

| sound | what to look for |
|---|---|
| sand | one person in heavy hiking or leather boots on a dry dune well above the waterline, 10-15 cm of loose sand, the microphone 50-80 cm from the boots and out of the wind; walk, jog and sprint without a break; the weight settling in, the toe leaving. No scraping, no hard heel, no grains thrown by themselves. `sand` 08 and 05 only for character and pace |
| deep snow sprint | heavy boots running in ankle-deep fresh powder, the microphone beside the way, about 60 cm off; no snowshoes, no crust, no microphone on the runner |
| tile | flat leather-soled boots on closely fitted stone or ceramic tiles in a quiet furnished room, 40-60 cm; walk and run apart. The tomb's echo comes from the game. Till then the borrowed stone stays |
| runner feet | a large ground bird walking and running on dry sandy soil, 30-50 cm, no wind, no leaves: one soft landing with two or three tiny claws in it |
| cave drops | single uneven drops into a shallow pool in a small stone recess, about a metre off; no stream, voices or bats |
| the Hand lets go, its wet part | a soaked leather glove opening slowly round a wet forearm or a smooth wooden handle, 20-30 cm, ending in drips |
| earth sprint | heavier boots on a dry, trodden woodland path without leaves or stones |

**How 1 to 5 were cut** (agent 173; `asis` in real.py): every take is one moment of one recording at its own speed, only its beginning, fall and end shaped; only the iron has a second recording under it (the first .055 s), and the pull's third take begins with the short strain of 04. `mjolnir-hit` 0-3, `mjolnir-hide` 0-4, `handbreaks` 0-3 (3 is always the first arm), `dr_warn_pull` 0-2, `tick_fire` 0-4. Two changes in the page: the pull is not played faster when he winds up quicker, it begins up to .12 s later in the recording; the first arm gets the big lift. `hand-lets` is held by itself now, with the old cut in it that failed. Clips, each set alone and as the game plays it: `cuts-mjolnir-{iron,hide}-{takes,in-swings}`, `cuts-hand-emerging-{takes,in-the-cast}` (takes in the order 3 0 1 2), `cuts-door-pull-{takes,with-its-blow}`, `cuts-serpent-ticks-{takes,burning}`.

**How 6 to 9 were cut** (agent 173, 2027-01-02): `more/burn` 0-3, .95 s, from 07 near 10.1, 12.0, 24.1, 29.0, nothing under 320 Hz of it, and 02 9 dB under it, each with another uneven swell, 1.5 dB lower than before. `runner-click` 0-3 (four instead of three once let in), one whole breath each of 1.3 to 1.5 s, from 19.25, 21.0, 6.0, 9.2, 2 dB lower. `handlets` 0-4 (five), leather only, from 6.2, 6.9, 9.1, 14.8, 15.5, 2 dB lower; the thud at 7.6 is left out like the crack at 12.5. Deep snow run a0-a3, b0-b4, real steps of one run: where heel and sole came apart the hole between them is filled from the recording itself (`onego`), and nothing gets louder again after .13 s (`falls`, both in steps.py). Clips: `cuts-body-burn-{takes,biting}`, `cuts-runner-throat-{takes,among-barks}`, `cuts-hand-leather-{takes,at-the-end}`, `steps-deepsnow-run-{takes,new}` (takes in the order a0 b0 a1 b1 a2 b2 a3 b3 b4), `steps-deepsnow-walk-run`.

**The listener on 1 to 9** (Agent 178, 2027-01-02), all in the game since; the old files in `heard/` are gone:

| sound | verdict |
|---|---|
| Mjolnir, bare iron | all four KEEP: "weight without musical ringing" |
| Mjolnir on hide | all five KEEP, nothing to trim |
| the Hand comes up | 3 (stays the opening), 0, 2 KEEP; 1: the bubbling gulp at its end is off, faded from .46 to .56 s |
| the Last Door's pull | 0 and 1 KEEP at recorded speed; 2 is out: its opening rasp is an animal growling |
| the serpent's burn | 0 1 2 4 by 4 dB softer, 3 by 6 dB; the ticks only |
| a body burns | 0 1 2 KEEP; 3 by 2 dB softer, its first rush stood out |
| the runners' throat | all four KEEP |
| the Hand lets go, its leather | 0 1 3 KEEP; 2 fades out from .40 to .46 s (two knocks after it sounded like wood); 4: the knock near .18 s by 6 dB softer, the folding after it stays |
| deep snow, run | a0 a1 a2 b0 b2 b4 KEEP; the first slap of b1 and the first crack of a3 by 3 dB softer, the bright attack of b3 by 4 dB. "The doubled gallop is gone." |

These wishes are applied after the loudness is set: `AFTER` in real.py, `ease` in steps.py, the level in body.py. They survive a rebuild.

**How 10 to 14 were cut** (agent 173, 2027-01-02): one recording for each step, hardly touched; nothing gets louder again after the landing. *Earth*: walk 7 takes, run 12 (two more caught the next foot and are out). No sprint was found: the old one stands, held with the rest. *Rubble*: contacts 2.15, 3.30, 4.24, 6.42, 8.40, 9.40, 3 a foot; 07 is left out, it stands 20 dB lower and its room comes up with it. *The glassworks' sand*: 1.02, 2.15, 6.42, 7.35, 9.40, 10.40, a little more air, 9 dB less floor. Three contacts are shared, the two grounds lie in different regions. The man in that recording only walks: run and sprint are the same contacts cut shorter. *Bone*: the boot is 07 alone; a dry twig of 02 breaks inside 4 of the 14 takes of each gait. *Glass*: `glass`, the tombs' broken jars, is 01; `shards`, the heaps in the glassworks, walks on 07 and runs on 01. There is no true sprint on rubble, sand, bone or glass: it is the quicker passage, shorter, with the sleeve.

**Searched again** (2027-01-02): 51 new passages lie uncut under `sand-2`, `deepsnow-sprint`, `tile-2`, `runner-feet-2`, `cave-drops-2`, `hand-wet` and `earth-sprint` in [SOUND-SOURCES.md](SOUND-SOURCES.md). Nothing was found of boots on a dry dune, of a large running bird, or of wet leather: those lists are the nearest there is. New place to look: bigsoundbank.com, every page says CC0, no account (keys `bsb_`).

**The listener on 10 to 14** (Agent 178, 2027-01-02, on fa2ecc0; the seven small edits to 1 to 9 passed as well):

| ground | verdict | now |
|---|---|---|
| bone | every gait, every take KEEP | in the game, unchanged |
| rubble | every gait KEEP; b1: the loose stones after the landing by 3 dB softer | done (from .045 s on, above 700 Hz), in the game |
| the glassworks' sand | every gait KEEP; a2: the sharp grains of the attack by 3 dB softer | done, in the game. Only ever on the glassworks' floor, never as desert sand |
| earth | walk KEEP; run KEEP, b4 4 dB softer on the first snap, b6 2 dB on the scraping attack; sprint REDO: hard flat slaps | done; the whole ground stays held until the new sprint has passed |
| glass, the tombs' jars | walk KEEP, a2 by 3 dB softer; run and sprint REDO: "hollow short barking" | the walk is in the game by itself, run and sprint are the old sounds there until the new ones pass (`steps-glass-run`, `steps-glass-sprint`) |
| the glassworks' heaps | walk KEEP, b1 and b3 by 3 dB softer on the bright wet attack; run and sprint REDO, the same barking | done; held as a whole (`steps-shards`): the walk was not released by itself |

**Cut next, all held** (agent 173, 2027-01-02). Numbers and seconds are those of the candidates' WAVs. None of this has been heard:

| set | from | how | clips |
|---|---|---|---|
| deep snow, sprint (`steps-deepsnow-sprint`) | `deepsnow-sprint` 05, the contacts between .8 and 6.3, 5 a foot | cut to .25 s at the sprint's pace, falling from .10 s on; the brushing between them is out, and the one contact that brushed. The recording walks: it is a trial | `steps-deepsnow-sprint-{takes,new}`, `steps-deepsnow-walk-run-sprint-new` |
| the same, second | 03 at 5.5-11.5 and 14-18.5, 7 a foot | the same way; not in the game's folders | `steps-deepsnow-sprint-second-{takes,new}` |
| tile, walk (`steps-tile-walk`) | `tile-2` 04 at .2-2.7 and 8.8-14.5, 4 + 7 | three with a scrape in them are out, nothing gets louder again after .08 s | `steps-tile-walk-{takes,new}` |
| tile, run (`steps-tile-run`) | `tile-2` 03 at 2.5-8.2 and 11.8-17.5, 7 + 7 | brought half way towards the tone of the walk, so that they are one pair | `steps-tile-run-{takes,new}`; the two and the passed sprint with the ossuary's own echo and air: `steps-tile-walk-run-sprint-new`, against the borrowed stone: `steps-tombs-on-stone-set-new` |
| earth, sprint (`steps-earth`) | `earth-sprint` 03 at 9.8-17.7, 7 + 7 | cut close, toned towards the passed run | `steps-earth-sprint-{takes,new}`, `steps-earth-run-sprint-by-turns` |
| the same, second | 06 at 3.4-5.8 and 7.2-10.4, 7 + 7 | the same way; not in the game's folders | `steps-earth-sprint-second-{takes,new}` |
| glass, run and sprint | a new recording, steps on the debris of tiles: `glass-fast` 01 and 02, ten single contacts | .28 and .235 s, no more than one crush each | `steps-glass-{run,sprint}-{takes,new}`, `steps-glass-walk-run-sprint-new` |
| the same, second | `glass-fast` 03, trainers on shells and stones over stone, 6 + 6 | run only, not in the game's folders | `steps-glass-run-second-{takes,new}` |
| the heaps, run and sprint | the walk's own recording, twelve more contacts of it, 8 kept for each | the three or four that ring or strike twice are out, 2 dB darker than the walk | `steps-shards-{run,sprint}-{takes,new}`, `steps-shards-walk-run-sprint-new` |
| runner feet (`runner-feet`) | `runner-feet-2` 05 near 2.62, 2.99, 3.37, 3.75, 3.86, 4.07; two claws of 03 in each, 13 and 16 dB under the landing | .12 s instead of .25, so that a pack keeps its landings apart | `cuts-runner-feet-takes`, `cuts-runner-feet-one-then-a-pack` |
| cave drops (`cave-drops`) | `cave-drops-2` 04, ten moments of its small falls, nothing below 900 Hz (the aeroplane); 05, four far drops with their own tail, played 8 dB softer | none of the four big plops of 04; no echo added by us or by the page | `cuts-cave-drops-takes` (ten near, then four far), `cuts-cave-drops-in-the-cave` |
| the Hand lets go, wet (`hand-wet`) | `hand-wet` 01 at 23.95, 25.9, 7.75, 26.35, 15.95, nothing below 700 Hz, 11 dB under the passed leather | 06 was not needed. If it is comic the name stays in `HELD` and the leather stays alone, as it is in the game now | `cuts-hand-wet-takes`, `cuts-hand-wet-beside-leather` (each without, then with), `cuts-hand-wet-at-the-end` |

The "takes" clips go a0 b0 a1 b1 and so on, without the numbers that are out. Second choices: `WAY['other']` in steps.py, made only when asked for (`STEPS_OUT=<folder>`, ground `other`). The tombs' passed sprint has not changed by a byte.

**The listener on these** (Agent 178, 2027-01-02) and what was done at once. What is in the game stands in no list of `js/unheard.js` any more:

| set | verdict | now |
|---|---|---|
| deep snow, sprint | trial 1 KEEP unchanged, a0-a4, b0-b4. Trial 2 REDO | in the game, not a byte changed; deep snow has all three gaits. Trial 2 is dropped |
| earth, sprint | trial 1 KEEP unchanged, a0-a6, b0-b6. Trial 2 dropped | in the game, not a byte changed; earth has all three gaits |
| the heaps | walk KEEP (a1-a4, b1-b3). Run and sprint REDO: b4 and a5 knock like a hollow container, a3 is a low knock and a scrape, too much of the fine trailing fragments was cut away. Keep more of them; if that fails, seek boots on small safety-glass fragments on concrete | the walk is in the game by itself (`steps-shards-run`, `steps-shards-sprint` stay held). The fast gaits are cut a third time, see below |
| the tombs' jars | trial 1 run and sprint KEEP a0-a5, b1, b2; CUT b3 by 3 dB on the sharp first strike, b4 by 3 dB on the broad crunch. The second run REDO | both cuts made in run and sprint, in the game: the jars have all three gaits. The second run is dropped |
| tile | walk REDO: b4 weak, b6 a hollow knock, sliding after the heel. Run REDO: a1 a snap, a4 and a5 wooden claps, two pitches that alternate every 370 ms | borrowed stone stays for both, the sprint stays. Wanted: heavier, flatter leather soles on tightly fitted stone tiles, no sharp heel, no scuff after it. New passages: `tile-3` |
| runner feet | REDO as a set. Try the same landings without the claws, 3 dB lower, far less of the distant ones; the nearest stays readable. The pack decides | made so, held, see below |
| cave drops | KEEP near 0 1 2 4 5 6 7 and far 10-13; CUT near 3 by 4 dB, near 8 and 9 by 3 dB. The uneven spacing stays | done, in the game |
| the Hand lets go, wet | KEEP 0 1 2 4; CUT the wet of 3 by another 4 dB, the leather as it is | done (15 dB under the leather instead of 11), in the game |

**Cut again, held** (agent 173, 2027-01-02; nobody has heard these):

- *The heaps, run and sprint*: the contacts are now the walk's own, which have passed (28.33, 29.66, 12.25, 13.10, 13.63, 11.15), and two of the fast set that were not named (14.48, 35.47); a5, a3 and b4 are out with all the rest. What falls after the boot stays: measured above 2 kHz between .06 and .15 s it lies 10 to 19 dB under the contact (the thrown-out takes 20 to 30, the passed walk 10 to 15). Four a foot, a0-a3 and b0-b3. Clips `steps-shards-{run,sprint}-{takes,new}`, `steps-shards-run-sprint-by-turns`, `steps-shards-walk-run-sprint-new`.
- *Runner feet*: the landing alone, 3 dB lower. `js/runner-snd.js` (`pad`): of a pack the nearest animal is heard whole; the others play at .35 of it, fall off after 4 m instead of 7, two at once at most, and beyond some 10 m not at all. Only on dry ground, and only once the set is let in; till then everything is as it was. Clips `cuts-runner-feet-takes` (the six by themselves) and `cuts-runner-feet-one-then-a-pack`: one walks; one runs 2 m away; from 6.8 s five of them, 2.5 to 10 m; from 11.6 s one comes from 12 m, passes him and goes, three behind it.

**The listener again** (Agent 178, 2027-01-02, later), and what was done:

| set | verdict | now |
|---|---|---|
| the heaps, run and sprint | KEEP a0-a3, b0-b3, both gaits, unchanged | in the game; the heaps have all three gaits |
| runner feet | KEEP 0-5 with the mixing as it is: no claws, 3 dB lower, no more than two of the distant ones at once | in the game; the old files are gone |
| tile | trial cuts from `tile-3`: walk from 01 near .02, .95, 2.07, 3.03, 4.05, the weight of the beginning kept, the loose movement faded after .12 to .18 s; run from 02 near .18, 1.12, 2.07, 3.07, 3.98, less of the second rattling, above all near 2.07; the recording's own speed. In reserve 04 near .04, 1.12, 2.22, 3.46, 4.81, if 02 grows repetitive | cut, held, the borrowed stone stays. See below |

*The tile, third time* (agent 173; nobody has heard it): one pair of boots for both gaits (`fs_530588`), five contacts each, no more exist. Tone and low end are as recorded. Walk: a0 .02, a1 2.07, a2 4.05, b0 3.03, b1 .95; from .12 s on it goes down, 9 dB at .18 s. Run: a0 3.98, a1 .18, a2 2.07, b0 3.07, b1 1.12; nothing gets louder again after .045 s and it is down by 5 dB at .10 s, 13 at .18; a2 has 5 dB less from .035 s on. To be judged: two takes on one foot come strictly in turn. Clips `steps-tile-{walk,run}-{takes,new}`, `steps-tile-run-sprint-by-turns`, `steps-tile-walk-run-sprint-new`, all with the ossuary's echo.

*Her verdict and the revision* (2027-01-02; held until she has heard the run meet the sprint): KEEP walk a0 a1 b0 b1, run a0 b0 a1 b1. Done: walk a2 3 dB less from .10 s on; run a2 the second knock 2 dB further below its landing than it was, measured after the brightening; above 600 Hz the whole walk is 2 dB and the whole run 4 dB brighter, each take as loud as before; the sprint is the same file to the byte. Two contacts in reserve on the b foot of the walk, b2 and b3, from `tile-3` 04 (`fs_813622`) at 1.12 and 3.46 s: brought to the tone of the walk, what follows the landing raised by 4 dB because that slab is drier than the tiles, and in b2 one tap at .09 s taken down by 8 dB above 800 Hz. Clips as before; the order in `steps-tile-walk-takes` is a0 b0 a1 b1 a2 b2 b3, in `steps-tile-run-takes` a0 b0 a1 b1 a2.

**The tile is in the game** (the listener, 2027-01-02): walk a0 b0 a1 b1 a2 b2 b3 and run a0 b0 a1 b1 a2 KEEP, unchanged; the sprint as it was. The tombs' tiles have all three gaits; the borrowed stone is gone from there.

**Sand**: none of `sand-2`; 09 at 0-5.5 and 15.5-19 and 05 at 10-17 are references only. Wanted: substantial leather hiking boots on a sheltered inland dune, 10 to 15 cm of loose dry sand, the microphone 30 to 50 cm beside the track, low, out of the wind; real walk, jog and sprint; a muffled landing that deepens under the weight, then a short push of grains. The owner is asked how to go on; no searching until then.

### The twin blades

Their own sounds are cut and passed, all but the long turn (her verdicts below). **Chosen from** (2027-01-02): 86 uncut passages in ten folders, `twin-pass`, `twin-wheel`, `twin-air`, `twin-start`, `twin-runout` (both blades), `twin-stone-in`, `twin-stone-torn`, `twin-drag` (Ruinwheel), `twin-thrust`, `twin-body` (Vesper Halo), in [SOUND-SOURCES.md](SOUND-SOURCES.md). Names, moments and how they are switched in: [TWINBLADE-SOUNDS.md](TWINBLADE-SOUNDS.md).

### The hogs, the green region, the glade's fall, the twin blades (2027-01-02)

The listener chose from the source folders; these are her picks (seconds in the candidate files) and what was cut from them. It was held until she had heard it; her verdicts stand below. Cutters: `tools/vista/sound/green/`; authors: `CREDITS.md` there. Clips in the media folder: `green1-` hogs, `green2-` region, `green3-` fall, `green4-` twins; `..-takes` alone and in the order of their numbers, the others as the page plays them.

| sound | her picks | made |
|---|---|---|
| hog, feeding | `hog-feeding` 01 40.2-47.5; 09 .4-2.1, 3.2-6.5, 11.4-15.7. More rooting and breathing than grunting | `hog-breath` 9 (4-8 breath alone), `hog-grunt` 9; of what a feeding hog does two thirds are breath |
| hog, THE WARNING | `hog-snort` 07 .02-.40, fading before the throat; 04 .35-.7 very low under it | `hog-snort` 3: the same first .2 s in all, the warthog 15 dB under it |
| hog, squeal | `hog-squeal` 08 .8-1.35, 2.8-3.5, cut off before it climbs; reserve 05 .08-.6 | `hog-squeal` 7 (6 is the reserve), `hog-die` 3 (slowed, breath behind it) |
| hooves | stone: `hog-hooves-stone` 02 4.7-8.1, 10.3-12.8, reserve 01. Mud: `hog-hooves-mud` 02 34-39, 43-47 over 04 7.2-11.5 | `hog-stone` 9, `hog-mud` 8, single contacts. In the gallop they fall unevenly and some are left out, so that no horse is heard |
| scrape, skid | mud 02 40-41.5, one backward movement | `hog-scrape` 3, `hog-skid` 2 (mud), `hog-brake` 2 (stone) |
| collision | `hog-collide` 01 0-.35; 05 2.5-3.2, 8.4-9.2 within 30 ms; reserve 06 | `hog-clash` 3, `hog-crash` 2 (into stone); the low weight under them is the reserve 06, without its loose material, `hog-fall` 3, `hog-dazed` 3 |
| the beds | air 01; insects 03; ferns 02, 01; stream 01; above the sea 03; beach 04; shallows `wet-water` 02 | eight loops of 22 to 38 s, both sides different |
| the works | rope 07; chisel 02, the dullest, iron tail -4 dB, never the recorded rhythm | `rope` 9, 6 to 20 s apart; `chisel` 7, one to five uneven blows, then 10 to 30 s nothing |
| wet ground | `wet-clicking` 01 20-32, never a loop, stops with him | `click` 12, `handful` 12 (.12 to .46 s), `lap` 5 |
| calls (the island only) | `green-calls` 06, 08, very distant | `call` 4, no top, a dull echo |
| wet leaves | `green-litter-steps` 04 | `steps/litter`: walk 6+4, run 5+4, sprint 5+4 |
| mud | `green-mud-steps` 02 | `steps/mud`: walk 7+7, run 6+6, sprint 6+6 |
| the fall | `glade-fall` 06 4-26; about 12 dB less at 30 m, room for warnings; reserve 03 | one loop of 36 s, -4 dB round 2 kHz; 12 dB less at 30 m, darker with every metre, gone at 64 m |
| twins, the spin | `twin-pass` 12, all eight; nothing continuous | `pass` 8, shuffled, every one once before one comes back; `start` 2, `last` 3, `boot` 2; `flesh` 8 wet slides; `fire` 9, with one pass in three to five |
| twins, the cloth | `twin-air` 03, 15-18 dB under, drop it if it fills the gaps | `cloth` 6, 16.5 dB under. `CLOTH=false` in `js/unique/twinblade-snd.js` takes it out |
| twins, in the ground | `twin-stone-in` 06 over 07; `twin-stone-torn` 01 over 02; `twin-drag` 07 stone, 09 earth | `in` 3, `grind` 2, `torn` 3, `drag` 4, `soil` 4 |
| twins, the lance | `twin-thrust` 01; `twin-body` 01, 05 | `thrust` 3, `body` 4 |

Most uncertain by her own word: the sprint on wet leaves, the sprint in mud, the hogs' hooves in mud, the cloth layer. Reserves not cut: `hog-hooves-stone` 01, `green-insects` 01, `green-sea-beach` 01, `green-litter-steps` 07, `green-mud-steps` 03, `glade-fall` 03.

### Her verdicts on the held sets (2027-01-02)

The listener could not run the game (her browser was blocked): she judged from the scene mixes, the held files and playback at the game's timing. So these are verdicts of the ear, not of play. Numbers count from 0, as the files do.

| set | verdict | done |
|---|---|---|
| `hogs` | KEEP after two cuts. Squeal 6 out (a comic nasal answer), dazed 2: the last bubbling pop faded. The warning snort unchanged, at its level. Skull collision "excellent" | released; squeal 6 is gone, dazed 2 ends at .56 s |
| `green-beds`, jungle | KEEP air, insects, ferns, stream, far sea, beach, shallows. The strongest gusts about 3 dB less (sheets of rain). Calls 0, 1 out (a hollow that rises and is held, like a ghost), 2, 3 KEEP | released; a gust plays up to 3 dB quieter the stronger the wind; calls 0, 1 are gone |
| `green-beds`, works | KEEP the quiet, the chisel, the spacing. Rope 5, 6 about 3 dB less (like a ratchet) | both 3 dB less |
| `green-beds`, wet | KEEP water, clicks, handfuls, the silence when he stops. Laps 2-4: 4 dB less, the hollow gulp shorter; 0, 1 KEEP | 4 dB less, and .27, .21 and .21 s long in place of .52, .34 and .50 |
| `glade-fall` | KEEP unchanged. Do not raise it | released |
| `twins` without the long turn | KEEP: cuts, thrusts, point into a body, stone in, grind and tear ("the strongest part"), drag, boot, start, the last three. Wet cuts in the spin 3 dB less. Fire 0-4 KEEP, 5-8 out (coarse pops) | released, the two changes made |
| `twins`, the long turn | REDO: single passes are good, but held long at four a second the short puffs tire and sound like cloth slapped through air, Grace most | held by itself as `twin-spin`; Thorn-iron's passes until then. To be tried: no cloth; 3 dB less after he has come up to speed; 20-25 ms in place of 50 cut off the front; gaps stay; nothing that runs on |
| `steps-litter` | REDO. Walk a2 a4 b1 b2 hollow wet pops, others torn paper; run a0 a1 b1 b5 conspicuous; sprint a0 b3 bright. What moves above the ground is louder than the boot | held. Second trial: the passed steps of `earth`, unchanged, and 8 to 9 dB under each the pressing of wet leaves (`fs_455063`) within the same contact. Clips `green5-steps-litter-*`, `green5-steps-earth-then-litter-*`. New recordings: `green-litter-steps-2` |
| `steps-mud` | REDO, the whole family: a sharp clap, then a small thing dropping into water. Wanted: heavy boots in shallow, cohesive clay, the weight first, a little suction after | held, not cut again yet. New recordings: `green-mud-steps-2` |

### Steps, second round (2027-01-02)

**Wet leaves, second trial: KEEP**, worth having on the Carved Road ("a convincing boot beneath the leaves"). Walk KEEP. Run KEEP after one cut: `run-b4` has a sharp tear, its leaves another 4 dB lower, the earth under them as it is. Sprint KEEP. Do not raise the leaves. More variety, only if wanted: `green-litter-steps-2` 07 at 3.0-7.8 (small movements under the same earth contacts; no twig breaking, above all 8.69 and 13-17), 04 at 1.65-3.45 and 10.35-12.25 (a few heavier damp landings, cut close, no wind, no debris).
*Done:* `run-b4` changed, no other file; `steps-litter` is out of `HELD`, all three gaits are in the game. The extra variety is not cut.

**Mud, `green-mud-steps-2`: "a better direction".** Denser and softer than earth; the sign of mud is a slight resistance as the boot comes free, never a watery pop on every landing.

| gait | picks | not |
|---|---|---|
| walk | 03, contacts centred at .48, .94, 1.66, 3.26, 3.97, 4.67 (the last three best); wetter, 01 at .21, 1.22, 2.76, 4.35, the low landing kept, the release shortened | 03 at 2.53; 01 at 1.97, 3.51 |
| run | 05 at 1.20, 4.69, 5.48, 7.82, 8.60, 9.49, .18-.24 s each, background cleaned, no bird | 05 at 2-4 (the wet sequence) |
| sprint | no recording: the firmest contacts of 03 and 05 under the approved earth sprint, by the way of the leaves, 7-9 dB below the boot, only pressure and short release | 02, 04, 06, 07, 08 |

*Done, held (`steps-mud`):* walk 10 takes (03 and 01), run 6, sprint 14 (earth's own, one of seven contacts 8 dB under each). Two of the walk had no foot in them (03 at .48, 01 at 4.35): the low part of 03 at 3.97 lies under those. Clips `green6-steps-mud-second-trial-*`, `green6-steps-earth-then-mud-walk-run-sprint`.

### The long turn of the twin blades, second trial (2027-01-02, held: `twin-spin`)

As she asked: no cloth; each pass has .022 s cut off its front (was .05); 3 dB less over the first three passes at full speed; every pass is faded out before the next begins. The blade keeps its moment: a pass is loudest some .035 s after the blade has come by, as before, so it now begins up to .03 s earlier (the page knows when from the turn before). Measured in the page: 29 to 43 ms; only the first four passes, while he gathers speed, come 61 to 69 ms after. The blades come unevenly, .20 and .29 s apart by turns; that is how he moves, and it is left. Clips `green6-twins-long-turn-second-trial-grace`, `-chaos`, `-grace-with-hits`.

### Her picks for the Watch (2027-01-02)

Seconds in the candidate files. No take serves both kinds. To be cut next, held.

| Rope men | picks | not |
|---|---|---|
| `rope-sling` | 01: slow .08-3.1, quick 5.0-9.8, each crossing by itself, no floor, no final stop. Letting go, to try: 05 at 0-.35, 2.0-2.35, 4.0-4.4; reserve 06 | 02, 03 (they whistle), 04 |
| `rope-stone-hit` | beside him: 01 at 22.9-23.7, 24.6-25.2; 06 at 20.15-20.95; 03 at 0-.35 for a clean first strike. Body (stand-in, for a trial): 08 at 10.72-10.98, 11.99-12.25, 13.15-13.4, the first 25-40 ms of 03 under the front at -10 dB, no later jumps | 02 (voices), 05 (rings) |
| `rope-hook-drag` | 02: drag .35-1.45, 2.1-3.15, 4.4-5.45; back 5.8-6.25, 6.7-7.15; less of the very low rolling; a small catch from 03 at .1-.35 if needed. The hook stays small | 01 (groans like a heavy door), 05, 07 |
| `rope-cord-tight` | through the hand 03 at 3.5-4.25, 5.2-5.95, 7.4-8.2, hiss out; jerk 02 at 4.30-4.52, 6.77-7.0; creak 04 at .25-.65, .9-1.25 or 06 at .25-.65, well below the jerk | 01, the long creak in 07 |
| `rope-shove` (for a trial) | 01 at 5.52-5.85, 8.23-8.56, 10.5-10.85, 12.48-12.85, the slap of the fingers 4 dB down; 02 at 6.84-7.12 8 dB under it. Two hands at once, no second slap. Effort: 04 near .6, 2.53, 4.70, 6.85, 8.91, 11.09, .3-.45 s, no breath in | 05 |
| `rope-steps` | 03 at 5.0-8.1, 10-13.7, 15.5-20.5; scuffs 01 at .55-1.15, 2.55-3.15, 14.6-15.0. Backward: a very short scuff before a light landing, 8-12 dB below the foot, never reversed | |
| `rope-man-falls` | body 01 at 14.1-14.85, 17.15-17.8, 19.4-20.0, no wooden tail; cord 04 at 0-.32 or 05 at 0-.35, 8 dB under; stones 03 at 21.1-21.7, one cluster after the body; reserve 06 at 37.3-37.85 | 02 |

| Haulers | picks | not |
|---|---|---|
| `hauler-breath` | 03 near .28, 1.55, 2.85, 4.16, 5.45, 6.79, 8.14, 9.58, 11.0, 12.36, singly, no breath in; the two men from different takes, displaced. Struck, shoulder: 07 near .97, 3.62, 5.12, 7.61, 9.20, .3-.45 s | 04-06, 09 |
| `hauler-stamp` | 06 at 2.74-3.05, 4.45-4.75, 6.73-7.05 (heel), 02 at .46-.8, 3.0-3.35, 7.74-8.05 (weight, 5-7 dB below), fronts aligned; one stamp for the pair, the rope's creak right behind it | 01, 03, 04 |
| `hauler-rope-tight` | jerk 01 at 9.30-9.55, 12.28-12.55; under load 07 at 8.55-9.15, 10.25-10.85, 11.5-12.15; idle 04 at 9.9-10.35, 12.55-13.15, very quiet. A whole bundle takes the weight at once | 02, 05, 06 |
| `hauler-cord-on-stone` | 01 at 2.4-3.15, 4.8-5.55, 8.1-8.8, 20.1-20.8, single strokes, low; coil 03 at .45-.78, 1.65-1.95 | 04, 05; 02 is the Rope men's |
| `hauler-steps` | 01 at 2.5-6.9, 9.4-14.5 (rounder, less clap); weight `hauler-stamp` 05 at .15-3.7, 6 dB under on stone | 02, 05 |
| `hauler-rope-cut` | 01 at 0-.20 on the frame; 04 at .15-.62 behind it; 02 at 2.72-3.12, quieter. The blade cuts once | 03, 05, 06 |
| `hauler-shoulder` | 01 at .32-.65, 9.61-9.95, 11.54-11.9; heaviest 03 at 30.24-30.5, 8 dB beneath | 02, 04 |
| `hauler-fall` | 01 at 14.85-15.55, 16.93-17.58, 19.3-20.0, 21.45-22.15; 05 at 1.25-2.2, 12.3-13.6; 06 at 0-.95 heaviest, on earth. Two men, two recordings, no bright taps after | 02, 03, 07 |
| `hauler-leaves` | 02 at 28.8-29.4, 30.15-30.7, 31.1-32.6, short; 01 at 19-22 very quiet under a falling body | |
| `works-rope` | 07 stays the creak of the place; 01 to the Haulers' tension; 03, 05 to the Rope man's cord; 08 at 24.4-25.7 reserve for a great rope at the works | 09, 10 |

**Made of them (2027-01-02, held: `haulers`, `ropemen`):** 146 takes, clips `watch1-*` (Rope men) and `watch2-*` (Haulers), each set by itself and one fight each on stone and in the jungle. Not used: `works-rope` 01 (steady notes at about 820 and 1480 Hz lie under the whole recording), the small catch of `rope-hook-drag` 03 only where a drag begins in the middle of a stroke, and the reserves (`rope-sling` 06, `rope-man-falls` 06, `works-rope` 08). For trial as she asked: `rm-hit`, `rm-shove`, `rm-loose`. Weak by their source: `rm-cord2` and `hl-along` were recorded very quietly and are lifted some 30 dB, cleaned; `hl-cut` has one break in three layerings, `hl-tight` and `rm-jerk` two recordings in three.

Recordings that lie in both: five pulls tight: Rope men 4.36, 6.83, Haulers 9.36, 12.34. Shoulder against a wall: Rope men 6.90, Haulers .39, 9.67, 11.60. Five hard breaths: Haulers. Six breaths out, twelve dull blows, barefoot run, bare sole scuffs, bodies on wood, rope rubbed over a hand: Rope men. The snatched cord with a whistle: nobody.

### Her verdicts on mud, the long turn and the Watch (2027-01-02)

Heard from the clips `green6-*`, `watch1-*`, `watch2-*` and the held files, not in the running game.

**Mud.**

| gait | verdict |
|---|---|
| sprint | KEEP, release it |
| walk | KEEP a1, a2, a3, b2, b3. REDO a0 (a hard knock, a stone into water), a4, b0, b1 (suction with an upward pitch, comic). b4 stays, its wet release 3 dB down. Do it the sprint's way: the earth landing, mud 8-10 dB underneath |
| run | KEEP a0, a1, b1. REDO a2 (brittle crack), b0 (hollow, hard), b2 (a bright rattling release). The approved earth run as the base, quieter mud contacts under it, at least five different landings for each foot, the wet accent not equally strong on every landing |

Walk and run stay held for another listen; earth until then. **Wet leaves, run b4:** KEEP, nothing more to do.

*Done:* the sprint is in the game (`HELD` now names `steps-mud-walk` and `steps-mud-run`). What she kept is untouched. The four of the walk and nine of the run (six for each foot now) stand on landings of the earth, a contact she kept lies under each, 8 to 10 dB down in the walk, 8 to 13 in the run; no contact of a take she sent back is in them. Clips `green7-steps-*`.

**The long turn, second trial:** improved, no motor, no pitch. But held long it is a regular breathy "ff-ff, ff-ff", like something pumped or brushed; the first heave weighs far more than the turning; the .20/.29 s of the two blades is heard as a pair that limps a little; the eight recordings have very similar contours. Cloth stays off; heave, acceleration, ending, boot, fire and the real moments of the blades stay. Wanted: the second of each pair 2-3 dB quieter with another emphasis, so that each turn has one leading blow and one following blade; the brushing of the sustained passes some 3 dB down above 1.5 kHz, the low air kept; 2 dB less after two seconds; no continuous sound underneath.

*Third trial, held (`twin-spin`):* from the fourth pass at full speed on, the blade that comes after the longer gap is a new set, `lead` (eight different passes of a flat wooden board, `twin-board` 01-03, drawn out, the sword 7 dB under it), the one behind it is the sword alone, `turn`, 2.4 dB quieter and 3.5 dB less above 1.5 kHz. 2 dB less after two seconds. Seen in the page: leading and following take turns without a slip, the loudest moment is some 20 to 50 ms behind the blade (60 to 67 for the first four). Clips `green7-twins-*`, 30 s each.

**The Haulers:** KEEP after these cuts, then release. Their warning, the stamp and at once the rope, is "the best warning in this round" and stays exactly as it is.

| set | verdict, and done |
|---|---|
| `hl-stamp`, `hl-tight`, `hl-breath`, `hl-strain` (seldom), `hl-coil`, `hl-shoulder` | KEEP, untouched |
| `hl-driven`, `hl-soft` / `hl-leaf` | 2 dB / 3 dB quieter |
| `hl-along` | 2 is out (a high squeak), the others 3 dB quieter (they are 0, 1, 2 now) |
| `hl-step` | 2, 5, 9: the hard first slap 3 dB down |
| `hl-cut` | the first crack is excellent; the tail ended in a metallic click, like scissors or a latch: 6 dB down and gone after .12 to .19 s |
| `hl-down` | the dry skirt is a set of its own now, `hl-dry`, 4 dB quieter on 0, 1, 2, 4, 5. When two fall within half a second the second one's skirt is at half; the two bodies are never less than .09 s apart |

*Done:* `haulers` is out of `HELD`, the Haulers have their own sounds in the game. Clips `watch4-haulers-*`.

**The Rope men:** they stay held.

| set | verdict | done |
|---|---|---|
| `rm-slow` / `rm-quick` | KEEP, 2 dB more / the last accelerating turns 3 dB more: their rhythm is the warning, and Haulers cover it | so; the 3 dB come in between 2 and 2.6 turns a second |
| `rm-stone`, `rm-jerk`, `rm-fall1` | KEEP | untouched |
| `rm-cord` / `rm-creak` | 0 and 1 / 0 and 2; out: "water being swallowed" / tiny wooden clicks | two each |
| `rm-effort`, `rm-step`, `rm-scuff` | 2, 3, 4 dB quieter | so |
| `rm-fall` 0, 2 | what knocks after the body 4 dB down | so |
| `rm-loose` | REDO: an upward "woop", a cartoon projectile. A longer rush without pitch out of the slow sling, one outgoing sweep | three slow crossings run into one another, twice as long, their low note let down, the top fading as it leaves; measured, nothing in it rises |
| `rm-hit` | REDO: a woody hollow knock, a padded door. A small hard front, much more yielding body | `rope-hit-again`: the end of a pole on a cushion, a sandbag under it |
| `rm-drag`, `rm-back` | REDO: a fast rolling rattle, like a toothed mechanism. One short catch, broad friction, a jerk; home: one harder catch, a much shorter scrape | `rope-drag-again`: a rock on concrete, its quick beats evened out |
| `rm-shove` | REDO: the same hollow knock as `rm-hit`; the two must differ in weight and surface. Two open palms on a thick coat over something heavy that yields, one movement, the cloth shifting | `rope-shove-again`: a pillow pressed in, twice within .01 s, and a thick jumper that shifts after it; no front of its own |
| `rm-soft` | REDO: little hollow pops. Quieter, real soles on compact earth | `rope-soft-again`: light shoes on packed dirt |

Clips `watch3-ropemen-*`, and `watch3-both-kinds-together-*`. The five new source folders are in [SOUND-SOURCES.md](SOUND-SOURCES.md), should she rather choose another recording.

### The listener's third round (2027-01-02)

Clips `green7-*`, `watch3-*`, `watch4-*` and the raw files of the source folders; not the running game. The seconds are hers, in the files of the media folder. Where a sound lies somewhere else than she says, it was taken where it is heard (`rope-drag-again` 05: some .3 s later). What is cut from this stays held until she has heard it. The Foreman's sources wait for her next round.

**The long turn of the twin blades:** KEEP, release, both weapons: "one heavy revolution with two distinct crossings"; not to be lowered further. The recordings of the flat board (`twin-board` 01-03, `ape-air` 01, 02, `foreman-air-and-leaves` 01) are RESERVED FOR THE TWIN BLADES.
**Mud:** run KEEP. Walk: release after two cuts, a1 what is wet in it 4 dB down, a3 its wet release 3 dB down, the boot kept under both. **Haulers:** passed for good.

*Done:* `twin-spin`, `steps-mud-walk`, `steps-mud-run` are out of `HELD`.

**The Rope men:** everything passes but two things: KEEP `rm-slow`, `rm-quick`, `rm-stone`, `rm-hit`, `rm-cord`, `rm-jerk`, `rm-creak`, `rm-shove`, `rm-effort`, `rm-step`, `rm-soft`, `rm-scuff`, `rm-fall`.

| set | verdict | done, held |
|---|---|---|
| `rm-loose` | REDO the envelope: a spray burst, compressed air. Keep the recording, 4 dB less above 2.5 kHz, the first 15 to 25 ms softer, the outgoing sweep falls away over 80 to 120 ms more | so; it lasts some .09 s longer |
| `rm-drag`, `rm-back` | REDO: a wet gargling growl, already in `rope-drag-again` 01-03; 04 squeaks. 05 at 1.65-2.55 and 3.7-4.15, the dry scrape, very quiet, behind one short stone contact; return 05 at 5.15-5.45; not the loose rattle, not the rounded noise near 7 s | so: one contact, the scrape 9 dB under it. If it fails, a new source: a rough flat-bottomed stone pulled once over a broad dry dusty slab, a brief catch, a short return |

Clips `watch5-ropemen-*`.

**The Barn hogs:** the Tusk family at 1.18 times for most, its snort, made faster, stays the warning.

| for | take |
|---|---|
| feeding | `hog-feeding` / `barn-hog` 06 at 1.35-2.3, 3.1-4.35; not the big grunt near the end |
| small grunts, now and then | 01 at .04-.36, .66-.95, 1.65-2.0; never the oink sequence whole |
| another warning, if needed | 08 at .15-.55 |
| pain | 10 at 1.72-2.15, 2.5-2.87, short; the Tusk squeal stays the main one |
| hooves | the Tusk hog's in mud; not 13, 14, 15 |
| out | 04, the piglet, the rising screams: never funny |

*Done, held (`barn-hogs`):* `barn-feed` 4, `barn-grunt` 3, `barn-pain` 3, beside the Tusk family; some of its breaths, grunts and squeals give way to them. The second pain lies at 2.20, .3 s before her seconds. The other snort (08) was not needed: the warning stays one. Clips `barn1-*`.

**The meadow.**

| what | take | not |
|---|---|---|
| grass, the bed, far quieter than the close strokes | 02 at 8.2-15.5, 18.2-23.7 (no taps, no bird) | 01, 04, 05, 07: rain |
| swells, seldom, less on top | 03 at 4.3-7.6, 12.8-17.8, 23.6-27.8 | |
| touch | 02 at 4.6-5.45, 6.05-6.9, 9.15-9.95 | the knock near 11 s |
| he goes through tall grass, behind the boot | 01 at 1.95-2.83, 5.5-6.25, 13.0-13.7; something larger: 04 at .12-.87 | anything at regular intervals |
| insects | 02, single dry ticks at .55-.86, 2.45-2.75, 7.95-8.24, 10.85-11.16, one now and then, the talk behind them taken out; if that cannot be done, none | a bed of insects; flies |
| air, very low, fading toward the gate as the falls take over | 04 at 4-13, 20-29; in reserve 01 at 7-16 | 02, 05, 06 |
| far | 01 at 5-25: a dark distant rush from where the gorge is | the town (05-07): voices, a dog. The falls behind, the quiet field ahead |

*Done, held (`meadow`):* three beds, `meadow_grass`, `meadow_air`, `meadow_far`, and single `meadow_gust` 3, `meadow_touch` 3, `meadow_brush` 3, `meadow_big` 1, `meadow_tick` 4. The ticks could be cleaned: nothing below 4.5 kHz is left; two of them lie .6 and .25 s before her seconds. Clips `meadow1-*`.

**The Bough apes.**

| what | take | not |
|---|---|---|
| hoot, four, not six | 01 at .20-.73 (no answer), 02 at .30-.75, 03 at .10-.56 (the best; cut before the squeak), 05 at .32-.81. Keep the first movement of the throat, or it is a small dog. More wanted: rough short contact calls of baboons or macaques, no bark, no laugh, no sung pitch | 04 laughter; 06, 07 a person; 08 sung |
| cough, tried 8 to 12 % slower, its rough front kept | 02 at .08-.40, 03 at .13-.46, 04 at .36-.75 (the strongest); 01 at .04-.29 in reserve | 05, 07, 08, 09: dogs |
| pain only | 06 at .16-.42, .48-.74, singly | |
| palms | 01 near 2.39, 4.14, 6.23, 8.33, 10.26, 12.31, 14.42, 16.71, 18.80, 20.79, 23.07, 25.60, the room shortened; on stone 03 at 24.2-26.8 quietly over the bag; walking: less of the low bag | 05, 07 |
| climb | 01 at .7-2.2, 3.7-5.9, 7.6-10.1 (hands and feet not the same contacts); 02 at 4.3-6.6 larger catches; 03 at .1-.7 pushing off | |
| leaves | 01 at 3.48-4.27, 5.04-5.95, 8.35-9.1 (the hard blow at 5.18 down); 04 at 2.9-3.55, 5.3-5.95 behind | 02; 06 only very short |
| stone | earth 02 at .25-.67 (reserve 01 at .22-.62); stone 05 at .14-.72, 1.65-2.25, 6.17-6.85; body 06 at .16, 1.41, 2.70, 4.73, .15 to .22 s each; fists into earth 07 at 4.75-5.10, 6.27-6.6, 8.4-8.75, two different ones close together, one quieter | |
| air | push-off 04 at 0-.48; arms: nothing here (03 woops). Wanted: a heavy sleeve of fur swung fast, dry room, 40 cm from a shielded microphone. The drop needs no long rush: branch, departure, landing | the boards |
| lands | 07 near .15, 1.80, 3.40, 5.1, 6.8, a weaker hand before the main landing; dirt 03 at .80-1.12; stone 06 at .9-1.24; dead 09 at .18-1.02, less low weight | 01, 02 |

*Done, held (`apes`):* twenty sets, `ape-*` (`ape-own-snd.js`). The arms through the air and the thrown stone stay borrowed. Looked for again: no macaque and no second baboon is to be had under CC0; one vervet monkey is laid out in `ape-hoot-again`. No sleeve of fur either; heavy cloths swung in a dry room in `ape-arm-again`. Clips `apes1-*`.

**The Quarry King.**

| what | take | not |
|---|---|---|
| breath: slow single movements, silence between, no loop | 02 at .95-1.9; recovery 04 at .20-.47, .70-1.02, 1.55-1.97, 2.28-2.75; rough efforts 05 at 1.95-2.65, 3.75-4.4, 6.1-6.75, 7.35-7.9 (no rolled nostril, no voice) | 01 (an apparatus), 06 |
| cough | 01 near 1.98, 2.75, 4.15, 5.56; 02 at 1.53-1.87, 3.02-3.39; the stronger warning: the start of 03 at .62-.92, quietly | 04, 05 |
| the block drags | no loop, all of them resonate or growl; catches only: 01 at .12-.32, 3.94-4.18, 7.8-8.1. Wanted: a very heavy broad flat stone dragged slowly over rough dusted paving, microphone 1 to 2 m away, 15 to 30 s with small catches, no hollow concrete block. Until then his drag stays borrowed | |
| the rope in the air | no loop; accents: 01 at .04-.53 as the block crosses the player, 04 at .06-.40 as the rope leaves the ground, 05 at 3.5-4.25 as it takes the weight (cut before it rolls). Wanted: rough air without pitch, a large weighted bundle on a thick frayed rope | 02, 03, 06 |
| the block strikes, all the weight at once, fragments after | 01 at 3.15-3.85, 4.25-5.2, 6.25-7.1 (.06-.68 less so); 04 at .07-.7 for the fracture in front; set down: 06 at .09-.42, 2.12-2.46, 3.8-4.15, low weight from 07 at 4-4.5, 7.5-8.1 | the wooden scrape in 07 |
| slab | 03 at 8.16-8.65, 9.74-10.85, 11.48-11.95; burst 05 at 0-1.4; cascade 06 at 28.1-29.25 | 01, 02 |
| fists and chest | 01 at 4.32-4.68, 5.32-5.67, 6.8-7.05, 7.45-7.78, 9.24-9.55, pairs of different ones; body and fists 05 at 1.3-1.58, 2.31-2.62, 4.28-4.63; on paving a little solid stone under it: flesh first, then stone | |
| steps | knuckles 05 near .49, 1.36, 2.20, 2.76, 3.32, 3.84; feet 01 at .06-.32, 1.53-1.83, 2.82-3.16, 4.08-4.40, 6.08-6.43; a planted foot 04 at .44-.73, 7.73-8.06 beneath | |
| the rope breaks | fraying 04 at 11.03-11.58, 12.9-13.3, 13.47-13.88, 14.0-14.48; tension 03 at 5.55-6.48, 8.55-9.7; the break 05 whole 0-.20 with 06 at 2.7-3.08; silence just before he reacts | 01, 02, 07 |
| THE ROAR, one only, as the rope breaks | 01 (the gorilla) at .15-1.42 at two thirds of its speed, some 1.9 s, its own breaks kept, the zoo's room trimmed, not drawn out. Stagger, very quiet: 04 at 6.8-7.65 | |
| fall, in stages, no second roar | 02 at .28-.97, 7.63-8.58; 03 at 5.45-6.1, 9.35-10.05; 01 at .16-1.0; last air 06 at 1.57-2.9; against the guardian 04 at .94-1.56 | |

*Done, held (`quarryking`):* 27 sets, `king-*` (`quarryking-own-snd.js`). Beside her seconds lay: the strikes of 01 (they begin at 2.62, 4.52, 6.64; the second held a line near 500 Hz, let down), the body on tiles (03 at 4.85 and 8.72), the breaths of 04 (.12 s earlier), the third catch (8.08). Both loops stay borrowed. Found for the drag: a big slab of rock dragged about in a park, recorded close: `king-block-drag-again`. Nothing was found for the rope in the air. Clips `king1-*`.

### The listener's fourth round (2027-01-02)

The Rope men a third time, and the Foreman's source folders. All seconds are hers, counted from the start of each WAV and checked by her against the waveform.

**The Rope men:** `ropemen` stays held. The sling that runs faster and faster remains good: its timing is not to be touched. What passed before stays passed.

| clip | take | verdict |
|---|---|---|
| `watch5-ropemen-sling-let-go-takes` | 0 (.30-.76, peak .356) | FAIL: an explosive puff full of bass with a hollow falling tail, like a discharge |
| | 1 (1.40-1.90, peak 1.478) | FAIL, the least objectionable: still a compressed burst with two pulses |
| | 2 (2.50-2.95, peak 2.540) | FAIL, the sharpest front: a little cannon shot |
| `watch5-ropemen-hook-dragged-then-home-takes` | drag 0 (.30-1.00) | FAIL: a sharp clack at .329, then a small splash and a wet grinding gulp near .696 |
| | drag 1 (1.80-2.48) | FAIL, the driest: a promising catch at 1.811, then two little wet movements near 2.226 |
| | drag 2 (3.30-3.99) | FAIL: a snap at 3.341, then liquid scattering, a hollow swallow near 3.773 |
| | back 0 (5.70-5.94, peak 5.716), back 1 (7.20-7.45, peak 7.217) | FAIL: a sharp snap, then a small squeaking wet click; nearly the same twice |

The upward whistle is gone; the new fault is the explosive front. In `watch5-ropemen-five-warnings-and-throws` the releases peak at 1.539, 4.358, 7.176, 9.956, 12.758 and each of them overwhelms the turns before it; the impacts are smaller and clearer. In the fights the hook stands out at 13.1-14.6 and 17.7-19.2 s.

- **The release next:** out of one good crossing of `rm-quick`; the movement of air she knows, 2 to 3 dB over the last turn; it lengthens a little and is gone; no front of its own at all. The stone that lands makes the full stop.
- **The hook next:** the hard catch of drag 1 may stay as an ingredient; all the friction after it is replaced. Wanted: an unpolished iron bar or a large forged hook, its rounded end against a broad stone slab, drawn sideways under load: one sustained irregular rasp of .6 to .9 s, a brief catch, a return of .25 to .4 s; microphone 40 to 60 cm away, the iron damped where it is held, no ring. The small stones were her mistake, she says: in the whole action they are a wet rattle. This needs a new recording.

*Done, held (`ropemen`):* `rm-loose` is one crossing of the quick sling whose going is drawn out to a fifth of a second (time, not pitch), some 2 to 3 dB over the last turn, nothing in front of it. `rm-drag`: the dry catch of before, then a crowbar drawn over concrete, which catches once on its way; `rm-back`: the same iron, a quarter to a third of a second. Found for it, CC0, and laid out for her uncut: `rope-hook-again` (01 the crowbar, 02 a piece of metal scraped over concrete, quietly under it). Clips `watch6-ropemen-*`.

**The Foreman.** The strongest: `foreman-knock` 02 and 04, `foreman-sledge` 02-04 and 08, `foreman-chain` 02 in parts, `foreman-sledge-strikes` 03, 05, 08. Still missing: a loaded chain that goes on (thick towing or anchor chain hauled over coarse concrete, something heavy at its far end, at the ground, 1 to 2 m; friction and links at work, not a chain poured out).

| what | take | not |
|---|---|---|
| chain, drags: the low parts of 02, now and then 01, over the sledge's own grind, with gaps, never regular. One bright note to be heard: that contact goes | 02, the best: 23.25-24.24 (end before the bright collision at 24.41), 9.35-10.05, 17.73-18.50, 25.08-25.43; 01 at 5.10-5.97, 13.65-14.52 without the bright clinks; 04 at 14.2-17.3, 21.8-23.4 only as loose ends | 01 where links arrive ringing (6.66, 15.20, 20.51, 28.76); 03 (a hollow box), 04 for the loaded chain (chimes near 9.38, 10.22), 05, 06 |
| chain, tight and parting. Tight: the first rush of 01, ending in the dull part of 04 at 9.88, one compact clash. Parting: 02's dull 1.060 or 5.269 is the break, a short silence, then two different arrivals out of 04 and a little 03. No long metal explosion | 02, KEEP in parts: 1.02-1.18, 5.22-5.41, a harder front from 3.11-3.23 if needed; 01 at .36-.69, 7.55-7.85, 14.00-14.40, 22.02-22.35, each cut before its bright end; 03 at .05-.57; 04 at 7.15-7.52, 9.78-10.12, 18.55-18.85 | 02 at 2.095, 4.195, 6.346; 01 at 34.35, 40.77 (they ring); the ping of 03 near .85; the squeal before those of 04; 05, 06 |
| THE KNOCK, his warning. Wood in front from 02 over the body from 04: .280/.164, 5.063/1.410, 29.440/2.700, 32.277/5.954. The contacts lie on one another; some 40 ms of approach; the brighter wood is gone 70 to 100 ms after the contact, the body after 150 to 180; the wood a little under the body. A dense dead blow: no ring, no second knock, no chips | 02, the best: .24-.39, 5.02-5.16, 29.37-29.56, 30.83-31.00, 32.20-32.39, its room cut off at once; 04, KEEP: .164, 1.410, 2.700, 5.954; 01 very quietly, if it needs size: .113, .990, 1.958; 03, a small hard detail only: .488, 9.536, 16.014, 18.814 | 05 (a tick near 8.435 at most) |
| eight men breathe in: three or four single ones out of 04, each 20 to 65 ms after the last, the group 7 to 10 dB under them, the sharpest hiss let down, soon over into the ropes that take the weight | 04, KEEP: 1.65-2.30, 8.12-8.76, 15.19-15.85, 22.12-22.83; the group: 01 at 1.14-1.87 (alone it is wind in a room), 02 at 1.20-1.88, 03 at 1.15-1.83 without the click after it; 05 at .13-.83; 06 at 12.48-13.18, 17.04-17.72, 24.42-25.05, 39.96-40.65, only those without a whistle of the nose | 07 |
| ropes: two different contacts of 01, 20 to 30 ms apart, one quieter, the strands right behind | 01, KEEP: .507, 2.068, 3.224; 03 at 5.95-6.13 (first choice), 9.29-9.54, 17.27-17.53; 02, short catches without the hum: 2.06-2.51, 13.20-13.72, 15.35-15.90, 31.65-32.30 | 04; the talking at the start of 03 |
| the sledge moves: mostly 02 to 04 in many irregular overlaps, 01 quietly under them; it catches and lets go unevenly; starts and stops are kept apart from what goes on | 02, KEEP: 18.43-19.40, 23.49-24.26, 24.47-25.23, 30.35-31.14, stops near 25.76-26.16, 34.80-35.16; 03, KEEP: 5.42-6.86, 14.12-15.65, 16.193 perhaps a stop; 04, in parts: .66-2.48, 5.04-5.93; 06 at 21.67-22.37, 24.12-24.78, 32.13-32.74; 08, KEEP: 8.60-9.25, and for the sledge that swings round 11.76-12.59, 15.30-16.18; 01, only low: 12.20-15.90, 21.90-26.00, 32.50-36.80 | the wet rising note of 04 after 6 s; 01 at 28-30; 05 (at most 8.25-8.65 as chips), 07 |
| the staff through the air (the board stays with the twin blades) | on trial: `foreman-sledge` 08 at 5.44-5.95, 6.89-7.52, 16.76-17.51, only its broad middle, .3 to .45 s, the scraping edge out; it turns hollow when it comes again and again. Better: a thick round hardwood pole swung past a shielded microphone, low air, no whistle | |
| the sledge on rock. Straight: 03 with a little 01 in front, then 05, then small movements of 08. Sideways: more of 04 and of the last boulders. Wood and stone both to be heard in one event | 03, KEEP, the body: 3.85-4.24, 7.24-7.66, 8.50-8.91, 11.00-11.36; 05, KEEP: 13.02-14.04, 17.22-18.42, 22.80-23.70, 26.00-26.90; 08, KEEP: .26-1.74, 9.95-11.35, 20.05-21.70, 28.43-30.15; 01, the first 40 to 70 ms, low: 4.521, 12.330, 16.052, 25.000; 04 at 8.43-8.82, 14.48-14.77 | 02, 06, 07 |
| cloak and shells; the shells very restrained, no rustling bed | 02, KEEP: 1.55-1.96, 3.23-3.95, 5.19-5.91, 7.95-8.44; 03, KEEP: .12-.78 (from .45 on for his fall); 04, KEEP, the cloak opens wide: .70-1.96; 05 at 11.70-12.50, 14.85-15.55; 06, KEEP in parts: .12-.42, 2.20-2.55, 3.28-3.59, 6.53-6.90 | 01, RESERVED |
| the staff's foot in the chips: the hardest of 01 over the weight of 02, crumbs after. Never for the bare knock | 01, KEEP: 10.199, 12.031, 13.832, 17.546; 02, KEEP: 2.12-2.38 (in reserve the fronts at .157, 3.879), the rebound cut, the ring let down; 03 at .31-.72; 04 at .40-.86, 2.31-2.77; 05 at .20-.66, 1.39-1.86; 06 at 1.011, 1.509, 2.108, 2.710, 3.326, 3.894 | |
| eight men walk: ONE foot of 01 for all of them, one or two quieter bare ones a little behind it; fewer as men fall; never the march's own beat | 01, the best: 2.813, 3.420, 4.415, 5.532, 6.614, 8.818, 9.927, 11.034, from 40 ms before to 170-220 after, less shoe and hiss; 04 at .94-1.56, 2.44-3.06, chips, when they stop or slip | 02, 03 |

She wants to hear it in its place: clips of the fight, as for the Watch.

*Done, held (`foreman`):* 27 sets, `fm-*` (`foreman-own-snd.js`, cut by `green/foreman.py`). Clips `foreman1-*`: each set alone, and five scenes. What was decided on the way:

- **The knock.** In takes 0, 2 and 3 the log touches twice, about 40 to 75 ms apart; her seconds name the second contact, and that one lies on the body's. The .04 s before it are a quiet sound of their own (`fm-near`), begun ahead, so the blow itself stays on its frame.
- **The chain** is cut at 1.7 kHz and every line that stood out is let down; single pieces with gaps. A longer pull was found and is laid out uncut: `foreman-chain-again` 01.
- **The staff in the air** is a real wooden staff swung, slowed (`foreman-pole-again` 01), since she asked for a pole and one was to be had. Her trial with `foreman-sledge` 08 stands beside it in the clip `foreman1-staff-in-the-air-three-of-a-pole-then-three-of-sledge-08`.
- **When the chain breaks** the fragments of the collision step back 14 dB, or the silence after the crack would not be heard.
- **The eight** on foot, one by one, have the Haulers' passed sounds (`hl-*`). His fall is a Hauler's body slowed, on the gravel of `foreman-foot` 03, with the leaves of `foreman-air-and-leaves` 03. The blade in him stays borrowed.

### The listener's fifth round (2027-01-02)

Seconds are hers, from the beginning of each clip; takes are counted from 0, **as they were numbered when she heard them** (what was taken out has closed up since).

| set | verdict | done |
|---|---|---|
| **Rope men** | RELEASE, without `rm-drag2` (`hook-dragged-then-home-takes` 3.301-4.082: a door slams at 3.372, then a hollow rumble, too large). Drags 0 (0.301) and 1 (1.801), both returns (5.703, 7.202), all three releases (peaks 0.378, 1.481, 2.583) stay: the new iron works | in the game with two drags. The new third, held (`rope-drag-third`): `rope-hook-again` 01 alone, 7.130-7.600, the catch 13.740, the heavier pull 16.920-17.400, nothing under 340 Hz in the last two |
| **Barn hogs** | RELEASE, all ten takes, no changes | in the game |
| **Meadow** | RELEASE, without stir 0 (`swells-stirs-ticks-takes` 17.340-18.043, a squeak, then a pop) and stir 1 (18.846-19.602, a chirp, then a click). Stir 2, all swells, all ticks stay. The four moving grass brushes 2 dB down: the swish draws the ear from the boots. The bed holds 64 s without a seam | in the game. As there is one stir left, it comes every 14 to 30 s and no longer every 5 to 14 |
| **Bough apes** | RELEASE, without `ape-hoot0` (0.341-0.752, two syllables that answer, almost a chuckle), `ape-hoot2` (2.910-3.337, a spoken "wee-oo"), `ape-hand5` (3.302-3.432, a hiss like static). All else stays; never the same cry twice running | in the game, the arms still borrowed |
| apes' arms | `ape-arm-again`: 02 FIRST (2.890-3.160, 4.052-4.375, 5.182-5.447, 6.279-6.527, short fronts, the loose fabric after them away); 03 for harder blows (6.450-6.810, 11.810-12.170, quiet under the fist); 04 in reserve (0.540-0.840, 6.810-7.080); 01 and 05 rejected | cut, held (`ape-arms`): `ape-arm` 4, and `ape-arms` 2 when the whole animal comes down. Not in her next round |
| `ape-hoot-again` | NONE: both bark or yelp and laugh. Wanted: one grown primate by itself, a contact grunt or a short hoarse breath out, close; no alarm, no answering | open; two hoots are in the game |
| **Foreman** | everything passes BUT THE CHAIN. `chain-drags-loose-ends-takes`: drags 0-3 (0.336-4.953) are rolling stone, 4-5 (5.524-7.466) wind on a microphone, loose ends (8.891-11.986) gravel. `chain-tight-then-parts-takes`: the catches at 0.476, 2.193, 3.875 need a short check of iron; the low blows at 6.442 and 8.136 stay, under a new link that breaks free: the break is lost in the crash of the rock. Clearest in the fight at 44.286-51.365 | all but the chain is in the game; until the chain passes its links have the borrowed sounds of before. The chain anew, held (`foreman-chain`) |
| for the chain | `foreman-chain-again` 01 tension and stops (0.750-1.110, 5.760-6.190, 11.000-11.360; not the ring near 18.940), 02 BEST for moving links (2.390-3.540, 9.140-10.950; not the clink at 0.227, not the talk), 03 only the checks (5.050-5.350, 17.520-17.840) | so cut: `fm-chain` 6 and `fm-loose` 3 from 02, `fm-taut` 3 from 01 with the check of 03 over the old clash, `fm-part` 2 with the old low blow. As the link breaks, the crash of the rock steps back at once. Still wanted: a thick logging or anchor chain drawn slowly over rough stone with a load on it, outdoors, one metre away |
| his staff | the wooden pole (peaks 0.381, 1.497, 2.580) stays; the second trio (4.137, 5.198, 6.414) is out. `foreman-pole-again` 01 USE (0.469-0.665, 1.253-1.430, 3.422-3.615, 6.599-6.760, 7.336-7.463), 02 in reserve (2.020-2.180, 8.220-8.390), 03 rejected | the three in the game are three of these five; the other two are free |
| **Quarry King** | REDO two things, then the whole set may go. `king-roar`: only 0.311-0.780 of `roar-alone` is the great animal (peak 0.588), out over 0.720-0.780; what answers at 0.800-1.460 makes a chuckle of it. The silence before it stays. The borrowed `club-scrape` under his block pulses softly and always the same (fight 2.349-6.716, from 10.762): instead `king-block-drag-again` 01, 4.220-5.280, 8.100-8.900, 11.320-12.390, 16.220-17.140, 22.170-23.040, each movement another, their uneven rhythm kept; not the knock at 15.967, the stop at 23.132, the birds. Out: `king-grind1` (an animal growls), `king-effort2` (a rattling croak), `king-pant0` (clipped like a valve) | done, all still held (`quarryking`). The roar is .48 s now. `king-drag` 5: whole pulls, one after the other with uneven pauses, and still the moment the block stands |

### The listener's sixth round (2027-01-02)

Seconds are hers. In the first table from the beginning of each clip, takes counted from 0 **as they were numbered when she heard them** (what was taken out has closed up since). In the others from the beginning of each numbered source file. USE: cut from it. RESERVE: under something else, or now and then. What is not named is rejected.

| set | verdict | done |
|---|---|---|
| **Foreman's chain** | RELEASE without `fm-chain2` (`foreman2-chain-drags-loose-ends-takes` 2.946-3.448, a gulp after the catch) and `fm-loose0` (8.888-9.209, like a splash). The checks at 0.476, 2.180, 3.860 and the break at 6.635 work | in the game: 5 moving links (the last two single ones), 2 loose ends |
| **Quarry King** | RELEASE, all five pulls, the short roar | in the game |
| **Rope men**, third crowbar drag | RELEASE | in the game, three drags |
| **apes' arms** | HOLD for one fight clip: how they stand against the hoots and the blows of the fists | `apes2-a-fight-with-their-arms-hoots-and-fists`; still held (`ape-arms`) |

**Still missing** (no recording she has heard will do):

- froth that goes on: the close, irregular fizz of a crustacean at the waterline, or fine air through a saturated sponge just under the surface
- an unpowered wooden kick wheel spinning down, close by the axle, no workshop machinery
- the whole warning of wet sand that sucks: a broad flat stone lifted slowly out of saturated fine sand under a few centimetres of water (searched a second time on 2027-01-02: nobody has recorded it; the second cut is built of wet sand, see the Ford crabs)
- a rusted iron hook that twists a few degrees in a dry iron eye, close, the load restrained
- a leopard's sawing cough, out and in (searched on 2027-01-02 for the Sun Cat: none is free; a jaguar's, "Jaguar saw" on Wikimedia Commons, is CC BY 4.0 and stays out: the Director keeps to CC0 only, 2027-01-02); claws on stone; a blade in fur
- the Mason's shaft: a heavy wooden haft that gives in its wet lashing under a load, without an accelerating tail (ninth round; grains of a rope stand in)
- the watchman's hook: an iron spike drawn slowly over wet stone, without a squeal and without a ring (ninth round; short pieces of a crowbar stand in)
- drops falling far down a shaft, not heard landing (ninth round: hers sounded like little bird calls; the Crane House has none now)
- the baths draining into the black well on the Caravan Road (ninth round; the well is silent now)
- strips of linen ticking on a taut rope (only flags and large cloths are recorded), wooden net floats knocking together (only a wooden chain, blinds and beads), wind on an upturned keel (only an upturned rowing boat struck, and thumps on hollow wood): searched on 2027-01-02 for the new rows on the Slow Water, the nearest lie in `rows-linen`, `rows-nets`, `rows-keels`

**The town** (cut by `tools/vista/sound/green/town.py`, played by `js/town-snd.js`, held by parts: "Waiting for her ears")

| folder | USE | RESERVE | her words |
|---|---|---|---|
| `town-lift-chain` | 02 7.28-7.77 (deep arrest), 10.35-12.97 (links settle, not the voice at the start); 04 1.72-4.98 (links run and check), 4.15-5.76 (last latch) | 07 0.13-0.87 | the jerk of 02, the three seconds of 04 that die away, then silence |
| `town-gutter` | 01 25.00-36.00 inner ring; 02 4.50-9.60 outer ring, quieter | 03 19.52-22.52 | |
| `town-thin-falls` | 01 28.00-37.00; 03 0.20-2.95 | 02 3.00-6.00 | the five begin independently; their hiss below the gutters |
| `town-potter-wheel` | | 04 1.23-2.43, the last turn only | no whole runout: left out of the game |
| `town-vats` | 01 27.00-31.80 the South vats; 05 15.00-20.73 the North pot, under the embers | 03 10.10-11.81; 04 10.35-11.91 | |
| `town-wet-cloth` | 01 18.36-19.34; 02 17.46-18.19; 04 0.76-2.45 | 03 0.16-1.18, a stronger gust | |
| `town-rope-creak` | 01 9.42-10.22, 11.22-12.87 | 04 12.36-12.98 | |
| `town-scale-creak` | 01 15.70-16.22, 0.82-1.22 (not the long nasal groans) | 02 0.10-0.75, better for the Smithy's hammer beam | |
| `town-chaff` | 02 FIRST 9.90-11.83; 01 11.10-11.83 | 03 11.26-14.26 | |
| `town-door-creak` | 01 7.65-8.40, 13.65-14.01 | 04 4.90-6.20 | stop before the strike |
| `town-shutters` | 03 FIRST 45.62-46.45; 02 1.13-2.40, now and then a strong gust | 01 11.67-12.10; 05 0.65-1.15, sparingly | |
| `town-embers` | 01 59.79-59.99; 02 0.70-1.05; 03 8.59-8.96 | 04 3.72-6.72, quiet | |
| `town-gulls` | 01 FIRST 5.00-9.00; 05 6.57-7.24, far below the parapet | 03 5.99-6.98, never regularly | |
| `town-wings` | 01 0-1.30; 03 0.30-1.45, 3.00-5.85 | 02 17.12-20.12 | |
| `town-nets` | 02 FIRST 3.92-4.88; 03 26.85-27.89 | 01 41.30-42.47 | restrained: a long run of it is typing |
| `town-well-bucket` | 02 13.64-15.25 | 01 1.94-2.51 (not the whistle elsewhere); 04 2.02-2.42 | |
| `town-pitch` | 03 0.54-1.51, 9.00-10.75, 17.10-19.00 | | small low eruptions, no loud glugs |
| `town-creel-drip` | 01 FIRST 3.40-7.60; 02 1.40-2.84 | 04 3.01-3.88 | |
| `town-iron-squeak` | fragments only: 03 9.53-9.79, 04 0.56-0.78 | | very quiet and rare; if they still say "squeaking swing", leave them out |

**The Ford crabs** (cut by `tools/vista/sound/green/crabs.py`, played by `js/fordcrab-own-snd.js`, held: `fordcrabs`)

| folder | USE | RESERVE | her words |
|---|---|---|---|
| `crab-sand-sucks` | 01 21.88-22.64, also 16.84-18.29 | 02 3.93-4.73; 04 21.59-22.74 (not the snap at 21.840) | the warning: .9 s that rise out of low moving sand and the pull under water, the strongest suction right before it comes out. If that is a bucket: see "Still missing" |
| `crab-bursts-up` | 03 FIRST 4.94-6.47; 01 1.12-2.53 (without the knock before it) | 02 0.40-1.20; 04 6.14-6.79 | |
| `crab-shell-on-pebbles` | 01 38.50-39.21; 02 25.23-26.14; 04 2.35-2.80 | 03 15.78-16.36 | |
| `crab-claws-meet` | 01 0.67-1.10, 3.21-4.46, 8.96-9.23 (each contact by itself) | 02 0.69-0.87; 04 7.12-7.23 | a low knock under the shell |
| `crab-shell-hit` | 01 6.84-7.30, 7.58-7.72, 11.40-11.58, 54.74-57.19; 02 4.00-6.80, 9.75-9.92 (no breath, no handling); 04 19.64-19.97 | 03 7.60-8.46 | the heavier ones and the shortest cracks are the Hermit's; never the same combination for both |
| `crab-shell-breaks` | 01 8.39-8.86; 02 19.64-19.97 (here or among the hits, not both); 03 10.90-11.71 | 04 0.65-1.70 | |
| `crab-claws-air` | 01 FIRST 1.93-2.20, 8.15-8.45, 10.43-10.71 (not the buffet at 6.023); 02 for the Hermit 0.21-0.455, 4.08-4.36 | | |
| `crab-feet-in-water` | 01 FIRST 5.38-5.60, 5.89-6.26, 6.70-7.10, 8.00-9.35, 9.60-10.27, 11.41-11.74, 12.02-12.40, 14.10-14.41; 02 0.47-2.57, 2.86-3.35, 5.30-8.23; 05 for the Hermit 4.94-6.47 (another cut than the crab's coming out) | 03 3.21-4.46; 04 for the Hermit 3.77-4.92 | eight feet are not eight equal clicks |
| `crab-falls-on-its-back` | 01 0.20-0.95 with 02 2.70-3.53, one landing | 04 1.70-2.23 (no second bounce) | |
| `shell-joints` | 02 FIRST: warning 2.94-3.44, 4.85-5.35, 7.67-8.17, 10.39-10.89, 12.82-13.32; the Hermit pulls 15.22-16.99. 03 for the Hermit 1.45-4.45, 9.15-10.27 | 04 21.30-21.78 | |
| `shell-froth` | | 01 14.53-17.53, very quietly on a Ford crab | nothing for the Hermit: see "Still missing" |

Her verdict on the first cut (2027-01-02): REDO, and what was done. Times are those of the `crabs1-*` clips.

| take | verdict | her words | now |
|---|---|---|---|
| `fc-burst`, `fc-rush`, `fc-shell`, `fc-air`, `fc-hit`, `fc-break`, `fc-fall` | PASSED, all takes | the splash after the warning is excellent; the fight is clean from the pebbles on (21.60) | untouched |
| `fc-joint` | PASSED | the whole group 2 dB lower | 2 dB lower |
| `fc-froth`, all three | OUT | hollow clicks, pitched bubble pops, playful | gone; a crab that stands there is silent |
| `fc-suck`, all four (0.30, 2.20, 4.10, 6.00) | REDO | first and third gurgle inside a cavity, second and fourth have a rounded "woop" before the splash. The low beginning is promising; the isolated bubble right after gives away the bucket. Keep the .9 s rise and the last instant of suction; in the middle broad, ever coarser wet sand that shifts under pressure | cut anew: of `crab-sand-sucks` 01 only what lies under 300 Hz at the beginning and its last tenth of a second (01 or 04); between them wet sand of `crab-sand-again` 01 and 02 and `crab-sand-sucks` 03 and 04 at half its speed |
| `fc-dig` | 10.20, 12.20 OUT; 14.20 kept | a container tipped under water | one take |
| `fc-close` | 18.50 OUT; 16.90, 20.10 kept | a gulp after the slap | two takes |
| `fc-wade` | OUT: 1.90 (squeak), 5.10 (whistle), 5.90 (yelp), 7.50 (glug), 9.90 (hollow plop) | | nine takes |
| `fc-clap` (10.60-14.10) | REDO | the hollow "pock" contacts are rounded and pitched: the sharper contacts as fronts, a short dry shell knock under them. Near 1.80, 4.30, 6.80 every closure is answered by an "ong-ong-ong" that almost gives the crab a voice, also after strikes on dry ground. One decisive hard closure, then silence | cut anew, 60 ms, one contact. The answer was not in the takes but in the ECHO: see below |

Where the "ong-ong-ong" came from: `court/canyon_ir.wav`, with which the court and the open country answer, gives a hard short knock back as separate knocks (.40, .50, .86 and 1.30 s later, the first 19 dB under it); the clips had the bridge's gorge instead, which does the same at .13, .29, .47 and .80 s. So claws and blows of the Ford crabs send nothing into the echo any more (`w:0`), his breaking shell and his fall next to nothing. The Hermit's single hard blows and the crack of his face likewise. Whoever gives another creature a hard dry knock: `w:0`.

**The Hermit** (cut by `tools/vista/sound/green/hermit.py`, played by `js/hermit-own-snd.js`, held: `hermit`. The blades on his shell: `crab-shell-hit` 01 11.43, 55.61, 56.82 and 02 9.79. The melon at 19.64 is the crab's breaking shell and not in here. No froth: still missing)

| folder | USE | RESERVE | her words |
|---|---|---|---|
| `hermit-drag` | 02 0.48-1.98, 6.10-7.72, 12.50-14.35 (what it is made of) over 03 0.40-2.23 (it begins), 5.15-7.36 (low, and it settles) | | 01 stays the King's. On wet sand less of 02's grit, and shallow water that moves; the knocks of 03 never in turn |
| `hermit-sets-down` | 01 FIRST 2.64-3.33, 4.54-5.38, 6.66-7.63 | 02 11.20-11.41, 12.00-12.19; 04 0.05-0.48 | |
| `hermit-stone-into-water` | 02 FIRST 0-2.65; 04 0.15-2.80 | 01 2.60-3.90; 03 0.10-1.45 | a clear blow of stone right before the water spreads |
| `hermit-claw-strikes` | 03 FIRST 8.81-9.26, 9.62-11.63, 28.06-29.83; 02 22.95-23.51; 05 on sand 0.10-0.40 | 01 0.91-1.11, its front only | |
| `hermit-splits` | 03 FIRST 0.04-0.61 | 02 0.16-0.47; 05 only round 1.032 | one event, then silence |
| `hermit-foot` | 01 FIRST, .15 to .22 s round each of 0.243, 1.629, 2.971, 4.217, 5.420, 10.151, 11.228, 12.022, 12.867, 15.994; 04 on wet ground 8.00-9.35, 9.60-10.27, 12.02-12.40 (other contacts than the crabs') | 02 7.85-8.12 | |
| `hermit-stone-hit` | 02 1.81-2.15, and the fronts 1.08-1.47, 4.06-4.62 cut short | 01 8.55-8.77 (no breath); 03 4.13-4.36 | a blade that checks on hollow stone |
| `hermit-back-hit` | 01 FIRST 0-0.45 (less of the pour); 02 9.68-10.04; 03 0-0.28; 04 0-0.29 | 05 43.80-44.60 | unmistakably softer than the head |
| `hermit-falls` | 01 3.94-4.85; 02 3.42-4.12 | 03 2.84-3.28 | the legs fail (01, 02), stone and water finish it |
| `hermit-water-runs-off` | 02 FIRST 0.26-2.87; 01 2.30-4.12; 04 1.00-3.95, 7.65-9.98 (before the bucket knocks); 06 0.50-3.50 | 05 1.77-4.77 | |
| `hermit-wave` | 03 FIRST 0.35-6.80 | 01 9.03-10.99 | it comes on with its first break and loses force; no six seconds of one roar |
| `hermit-tide` | 01 0.25-8.20; 04 5.00-14.00 (not the slap at 8.886); 05 17.00-26.00 | 02 12.25-15.25; 03 1.51-4.51 | far under the wave |

### Her seventh round: the crabs, the apes' arms, the town, the Hermit

Times are those of the clips she heard (`crabs2-*`, `apes2-*`, `town1-*`, `hermit1-*`). Written down from the Director's summary of her report.

| set | verdict | her words | now |
|---|---|---|---|
| `fordcrabs`, second cut | RELEASED, all groups | the froth stays out | in the game |
| `ape-arms` | RELEASED, all six | | in the game |
| `town-lift` | RELEASED, all three jerks | | in the game |
| `town-squeak` | OUT, both takes | a ratchet, and keys | deleted |
| `town-water` | REDO | the inner gutter (the square, 6.00-9.90) is a rapid mechanical rattle: smoother flowing water, 5 dB lower. Outer gutter and falls pass | the inner one is made of `town-gutter` 02 (other seconds than the outer) and `town-thin-falls` 01; 5 dB lower |
| `town-work` | REDO | vats: a small ceramic clink comes round again (4.00-4.40, 6.80-7.20, 12.00-12.40); 4 dB lower. Lantern pot (27.00-34.00): rounded bubbling nearly as loud as the boots, 5 dB lower. Pitch from 5.90: a comic "bwoip" at its end, 7.05-7.68. Other embers, pitch, drips, bucket pass | what is above 1.3 kHz in the vats is held down, so that nothing clinks; the levels as she says; that pitch ends after 1.1 s |
| `town-wind` | takes OUT | the second scale (18.30, a nasal squeak), the third chaff (27.00, rubbing), the sparing shutter (12.40, a ratchet). The rest passes | gone |
| `town-gulls` | takes OUT | the call at 5.70 (a toy; Shore Arm 13.23-13.85), wings 13.70 and 17.10 (a mechanical clatter). 10.30 and 20.50 stay, the latter 2 dB lower | done |
| `hermit` | REDO of five sets, the rest passes | passed: the face splits; set down, on its side, half a face; settles; short and hard; all of the claw, tug, joints, air, claws meet; feet on stone; the blades; legs, fall; sea drawn up, wave, tide in and out; water off the claw 0.30 and 6.00; water out of the head. The crack at 41.20 and its pause stay exactly | passed takes untouched |
| `hm-drag`, `hm-first` | REDO | on slabs (1.00-5.30; takes 5.40-12.90) a bassy rush like wind on a microphone hides the grain: coarse rock forward, the low rush 4 dB down. Grain: `hermit-drag-again` 06 at 0.45-2.61 and 4.22-5.31, 05 at 12.50-14.35; not 01 (a pitched groan); never the King's slab | the grain is only those seconds; against it the low lies 4 to 6 dB lower. `hm-first` (comes loose) was not named, but it begins every walk, so it was treated alike |
| `hm-wet` | REDO, all four, urgent | hollow repeated glugs, like dunking a vessel (6.00-11.00; takes 15.10-19.60): not one rounded bubble, keep the low resistance and the broad displacement | water from `hermit-stone-into-water` 01 and 02 as it falls back, every bubble held down |
| `hm-wade` | REDO | 8.00-12.00 five hollow glugs; 13.00, 14.00, 15.00 stay; the broad splash at 13.00 is the direction. They are why the whole fight is held (51-55, 59-62 s) | the three she kept, and three broad ones from `crab-feet-in-water` 05 |
| `hm-lifts` | two of four REDO | 2.20-5.40 a rounded pouring: finer separate falling streams | two new ones of thin threads, nothing below 600 Hz |

### Her eighth round (2 January 2027)

Seconds count from the start of each supplied WAV of a folder. USE and RESERVE are hers, word for word where it matters.

**Released:** `town-water` (the new inner gutter passes), `town-wind` (all remaining takes), `town-gulls` (both calls, both departures, levels as they are), `town-work` after one correction: the pitch take that began at 5.10 of its clip ended in a comic "bap" near 6.60; it now ends before that.

**The Hermit stays held, wet movement only.** PASS: walking over slabs, all six slab pulls, both `hm-first` takes, feet 0.30, water off the claw 7.00 and 12.70. REMOVE: feet 1.30 and 2.30 (hollow upward liquid chirps). REDO: feet 3.30, 4.30, 5.30 (three bursts like static: real short wading contacts, the hard foot heard first); wet-sand drags 10.00, 11.50, 13.00, 14.50 (the glug is gone, but the broad rush is microphone wind: low granular resistance under quieter wet scraping); water off the claw 8.90 and 10.80 4 dB less with softer fronts; walking through wet sand 1.00-6.00 (hollow glugs alternating with harsh spray). In the whole fight 51-55 and 58.80-62 were still the failure; 41.20, the silence after it and 62.90 stay exactly. Done since: the clips `hermit3-*` wait for her.

Passed for a wet foot: `slow-mud-wade` 01 25.03-25.43, 26.35-26.79, 27.00-28.50, 02 0.10-2.40, 5.10-6.20, 11.86-12.55, 13.20-15.60 (the boot arrives before the water moves); `west-creek-wade` 04 7.04-8.78, 9.10-11.04. The Hermit's own recordings must differ from the hero's.

| Slow Water | USE | RESERVE and warnings |
|---|---|---|
| `slow-reeds-wind` | 04 7.86-10.92, 22.00-25.00 | 02 8.58-11.67, 16.03-18.83. 01 and 03 are rain. Reeds stay INTERMITTENT: a continuous layer sounds rainy |
| `slow-reeds-touch` | 01 1.70-3.40, 4.20-5.90, 6.09-7.70 (not the snap at 0.518); 03 3.46-7.46 | 02 9.30-10.65, 12.00-13.30; 04 5.15-6.30; 05 10.30-11.45 |
| insects | `green-insects` 03 thinner, 6 dB under its jungle level, with distance between sounds; `slow-insects` 04 6.80-9.41 only as a rare single near insect | none of the new ones as a bed |
| `slow-lapping` | 02 FIRST 0.25-1.20, 2.70-4.15, 9.30-11.50, 30.00-34.30, 39.10-42.80; 04 1.10-3.30, 6.00-10.50 | |
| `slow-under-floor` | 01 4.40-6.37, 11.00-15.50, 26.80-29.10, low | |
| `slow-planks` | 01 FIRST 0.40-6.10, 8.20-13.40, 14.64-18.76, 21.30-26.80; 04 16.00-18.10, 18.55-19.29 | |
| `slow-plank-creak` | 04 29.62-30.23 | 02 4.00-4.20, 13.20-13.65; 03 16.90-17.29 |
| `slow-cord-knock` | 02 15.69-16.31, 17.03-17.25, 19.16-19.88, 20.27-20.84 | one quiet tap, sometimes a much softer second, never a pattern |

| West, the City Road | USE |
|---|---|
| `west-ark-timbers` | 03 34.15-35.52 first for the old ribs, also 11.30-13.70, 26.90-29.58, 38.15-39.49; 01 21.28-22.60 and 2.73-3.92 for the newer trestles |
| `west-ark-cloth` | 04 5.31-7.35 |
| `west-boat-knocks` | 02 1.53-2.62 |
| `west-creek-wade` | 04 (above) for the hero; 01 for nobody |
| `west-reeds-wind` | 02 6.20-10.00, 26.19-28.73 |
| `west-trickle` | 02 40.15-42.43 |
| `west-turf-steps` | 01 6.00-15.90; 03 0.75-1.24, 2.10-3.80 |

| South, the Caravan Road | USE |
|---|---|
| `south-dry-mud-steps` | 02 0.10-3.15, 5.15-6.61, 8.25-11.90, with 05 3.53-4.70, 8.94-10.34, 13.20-15.80 as the crumbling edge about 8 dB under |
| `south-clay-steps` | 01 1.10-4.95; 02 11.98-12.56 |
| `south-cloth-lines` | 03 16.20-18.80, 19.50-20.62, 22.00-24.45 (not the spoken count at 12.880); 04 0.40-1.60 |
| `south-dye-drips` | 01 35.27-35.57, 37.19-37.65 |
| `south-kiln-fire` | 01 7.50-12.60, 56.01-60.01 |
| `south-pit-drip` | 03 25.65-26.40, 28.71-29.18, leading contacts only |
| `south-well-drains` | 01 15.31-16.41, very low |
| `south-dust-wind` | none; still wanted: light air moving dry soil and low scrub, microphone sheltered |

**Still missing by her ear:** the diver's short blade air (a broad unsharpened wedge past the microphone, no whip tip), clean wet bare feet stepping out of water onto rough stone, a broad mill sail pass, a bellows stroke without the returning buzz, a large isolated unpitched drop, a narrow thread of water on wet stone, the dry wind over red earth.

### Her choices for the third hand-over (round seven; they reached us with the eighth)

x: rejected.

| Smithy | USE | RESERVE | x and warnings |
|---|---|---|---|
| `smithy-bellows` | 01 2.01-3.19, 6.65-7.94 (intake), 02 3.19-4.11 (outward) | 04 2.33-3.10 | 03. 01 has a thin line 4.52-5.49 and a buzz from about 10 s. Each breath short, much silence between: a wheeze every 5.6 s would become the square's soundtrack |
| `smithy-coals` | 01 0.53-1.59, 02 2.53-3.50, 04 31.36-35.36 | | 03; not the passes at 01 1.902 and 02 3.929 |
| `smithy-beam` | 03 15.62-16.22, 01 2.08-2.31 | 04 6.85-7.20 | 02, and 03 at 22.673 |
| `smithy-quench` | 01 0.05-3.90, 4.35-5.85 | 04 1.55-3.50, 05 30.34-34.34 | 02, 03 |
| `smithy-links` | 02 5.71-6.19, 7.34-7.74, 8.93-9.44 | 01 7.15-7.50 | 03 |

| Crane House | USE | RESERVE | x and warnings |
|---|---|---|---|
| `crane-wheel` | 03 12.52-13.36, 13.94-15.21 | 04 0.15-1.40 | 01, 02 |
| `crane-rope` | 01 4.09-4.50, 02 12.54-13.37, 14.76-15.84 | | 03; no ratchet of catches |
| `crane-drips` | 01 18.84-19.32, 20.83-21.60 | 04 7.21-8.06 | 02, 03 |
| `crane-falls` | 02 5.79-9.79, 03 11.55-15.55 | 01 3.86-7.86, low | |
| `crane-planks` | 01 2.70-7.20, 9.00-15.20, 19.80-26.80, 02 6.02-9.51 | 03 7.70-9.95 | 04; keep the small sole movements with their steps; not the same contacts as the North road |

| Palm thieves | USE | RESERVE | x and warnings |
|---|---|---|---|
| `thief-claw-air` | 01 0.85-1.25, 3.90-4.35, 5.85-6.30, 11.13-11.45 | 03 1.93-2.20, 8.15-8.45 | 02; not the twin blades' passes |
| `thief-claw-creaks` | 02 0-0.412 | | 01, 03 |
| `thief-claw-shuts` | 01 7.49-7.78, 02 16.78-17.08 | 03 0.78-0.93, 04 7.12-7.23 | |
| `thief-feet-in-water` | 01 4.08-8.08, 03 11.00-14.80 | | 02 |
| `thief-shell-cracks` | 03 0.44-1.42, 04 8.39-8.86 | 01 3.02-3.28 | 02, 05 |
| `thief-shell-falls` | 01 0.10-0.62, 3.10-3.65 | 03 2.70-3.30 | 02 |
| `thief-shell-hit` | 03 11.36-11.57 with 01 5.42-5.68 quietly over it | 02 11.70-11.95 | |
| `thief-shell-rocks` | 02 38.75-39.06 | 03 3.55-3.90 | 01 |
| `thief-tapping` | 02 7.39-10.90, 03 10.22-10.59 | | 04. The warning: one stronger contact from `thief-claw-shuts` 03 0.78-0.93 with the low part of `thief-shell-hit` 03. The run is never ten equal castanets |

| Shell divers | USE | RESERVE | x and warnings |
|---|---|---|---|
| `diver-blade-air` | none whole; 02 0.15-0.32, 1.42-1.63, 2.68-2.92 for the short air only | | 01, 03 |
| `diver-body-falls` | 02 0.10-0.55, 03 0.15-2.60 | 01 0.30-0.95 | 04, 05 |
| `diver-breath` | 04 4.31-5.52, 8.11-9.21 | 01 5.35-6.51 | 02, 03 |
| `diver-bubbles` | 03 5.75-6.60, 8.35-9.20, 10.80-11.65 brought together over .85 s for the rise | | 01, 02, 05 (they sing) |
| `diver-pieces-fall` | 01 3.72-4.27 (stone), 02 2.70-3.30 (sand), 03 0.10-1.45 (water) | | 04 |
| `diver-rim-grinds` | 03 37.92-38.62, 04 1.07-1.77 | | 01, 02 |
| `diver-shell-hit` | 03 0.70-3.90, 4.65-6.85 (single dull knocks), 01 2.35-2.62 | 04 5.42-5.68 | 02 |
| `diver-shell-breaks` | 01 3.02-3.28, then 02 0.75-1.70 | 04 0.14-0.32 | 03, 05 |
| `diver-shell-into-man` | 01 0.30-0.65, 2.95-3.36, 02 11.90-12.30 | | |
| `diver-shell-runs-out` | 02 0.65-3.90, 01 0.25-1.60 | 03 1.20-2.25 | no rounded last bubble |
| `diver-surfaces` | 01 0.10-1.15, 1.72-2.85, 02 0.15-1.55 | 03 1.60-3.10 | 04 |
| `diver-wades` | 02 51.00-54.90, 01 3.61-6.45 | 05 6.30-7.15 | 03, 04 |
| `diver-wet-feet` | 06 8.21-12.21, textures only | 05 9.00-15.80 | 01-04 |

| East, the Long Gold | USE | RESERVE | x and warnings |
|---|---|---|---|
| `gold-mill-sails` | 03 11.29-11.94, 05 13.44-14.58 | 01 0-0.99 | 02, 04; a broad sail pass is still missing |
| `gold-corn-wind` | 01 23.00-29.00, 55.35-60.20, 03 16.00-21.00 | 05 23.87-25.80 | 02, 04 |
| `gold-chalk-steps` | 04 0.13-4.91, 5.25-10.25, with a little 02 12.01-15.12 under it | | 03; 01 does not pass alone |
| `gold-straw-steps` | 01 25.96-30.96, 02 29.60-34.60 | 03 3.87-8.87 | 04 |

| North, the Lantern Road | USE | RESERVE | x and warnings |
|---|---|---|---|
| `north-fir-wind` | 01 19.92-24.92 | 02 10.82-15.82 | 03, 04 |
| `north-gravel-steps` | 02 0.10-4.80, 03 6.47-11.47 | 01 19.76-24.76 | 04, 05 |
| `north-bark-steps` | 02 0-5.00 (walk), 03 11.07-16.07 (run), 01 7.43-12.43 | 06 9.68-14.68 | 04, 05 |
| `north-log-steps` | 02 10.85-11.55, 03 0.30-4.60 | 01 3.00-3.59 | 05; keep a real sole on the low wooden contacts |
| `north-log-slides` | 03 6.30-8.20, 01 12.40-13.35 | 02 0-1.20, 04 2.90-3.35 | 05 |
| `north-stack-wind` | 03 6.00-10.00, 13.66-18.66 | 01 18.90-23.90, outside the stack | 02 |
| `north-wood-ticks` | 03 8.15-13.15, single splinters; 02 32.95-33.20, rarely | | 01 |
| `north-rope-pegs` | 01 0.10-1.03, 02 0-0.412 | | 03 |
| `north-lamp-flame` | 01 45.50-50.50, very quiet | 03 5.54-10.54 | 02 |

### Her ninth round (2 January 2027)

Her words. Times are seconds in each clip or source file; the levels of places are judged against the boots, allowing for the 8 dB by which the clips are louder. She did not hear the running game.

**The finished sets she heard.**

| Held set | Verdict | Clip, seconds, findings and instructions |
|---|---|---|
| `hermit` | REDO feet only | `he-walks-through-wet-sand` 0.70–6.20. The bucket and microphone wind are gone. The drag now has grain. The new foot is an explosive, almost gunshot-like slap, repeated identically. Particularly clear in `the-whole-fight` 51.00–55.00 and 58.80–62.00. `feet-in-water-then-water-off-the-claw-takes` keep 0.30, replace 1.30–8.30. Keep the four claw runoffs and all four `wet-sand-drag-takes`. Use `crab-feet-in-water/01` 8.00–9.35, 9.60–10.27, 12.02–12.40, 15.16–15.92 and 24.04–24.72. Keep the initial hard foot, soften its front about 4 dB and let real uneven water carry the tail. Lose the clipped explosive layer. |
| `slow-reeds` | KEEP | `through-the-lanes-between-the-reeds` 13–26, 34–56. The gusts have enough individual dry stalks. The lone insect around 43 is recognisable and brief. No continuous musical line. Keep its current rarity and level. |
| `slow-water` | REDO | `the-watchers-house` 23.80–28.80 and `through-the-lanes` 41.80–46.00. An isolated rounded "gloop" keeps identifying the recording. Particularly obvious in `takes-water-creak-cord` 1.80–3.20 and 3.80–5.00. Replace the conspicuous raised bubbles with `slow-lapping/02` 0.25–1.20, 2.70–4.15, 30.00–34.30 and `04` 1.10–3.30. Keep the quieter running texture. |
| `slow-house` | KEEP | `the-watchers-house` 10.50, 29.00, 49.50. The small dull knock works as a weighted cord. The softer second contact is particularly good. The boards and sheltered water establish the house. Keep the creak occasional. |
| `slow-steps` | REDO wading | `takes-steps-on-planks-then-wading` keep 0.30–11.21. Wading at 12.62, 13.25, 14.17, 16.86 and 18.37 has a round liquid pop instead of weight. In `through-the-lanes` 2–13 and 26–34 the hero sounds like he is making little mouth clicks in water. Use `slow-mud-wade/01` 25.03–25.43, 26.35–26.79, 27.00–28.50 and `02` 0.10–2.40, 5.10–6.20, 11.86–12.55 beneath the approved earth boot. Start water around −8 dB relative to the landing. |
| `west-road` | REDO | `city-road` 16–27. The Ark's longer wood strains roll like a motor starting. `takes-ark-cloth-boat-reeds-trickle` 2.20–3.90 and 5.00–7.30 are the worst. Use short irregular checks from `west-ark-timbers/03` 34.15–35.52 and 38.15–39.49, leave silence between them. Creek 40–46 in the road mix and 11.58 onward in `takes-steps` sounds like splashing by hand. The boot is lost. Keep the smaller spray from `west-creek-wade/02` 3.60–4.30 and `04` 7.04–8.78 beneath the present turf landing. The boat and cloth pass. |
| `south-road` | REDO | `caravan-road` 33–43. The dry mud breaks with an identical large, papery crack each time. In `takes-steps` the hardest are 0.41, 1.10, 4.07 and 6.85. Reduce the loose edge another 4 dB and leave some contacts without it. Use `south-dry-mud-steps/02` 5.15–6.61 and 8.25–11.90 for weight. Clay at 9.76, 10.55, 13.65 and 15.24 sounds like spraying water. Use `south-clay-steps/01` 1.10–4.95 with a little `03` 2.49–2.98. In `takes-kiln-cloth-drips-well-pit` 18–21 the same pitched double glug occurs twice. Drop that pair. Keep the kiln and cloth. |
| `long-gold` | REDO | `harvest-road` 40–50. The straw becomes a prominent repeating wet crunch. `takes-steps` remove 7.53, 9.99, 12.08 and 13.58, and the isolated hiss at 10.61. Use `gold-straw-steps/01` 25.96–30.96 as a quiet break over a dry landing with `02` 29.60–34.60 for brushing. `takes-sails-corn` 9–16 sounds like falling rain. The squeaky brush around 19–20 and again near 23 stands out. Use the more separated stalk movement from `gold-corn-wind/01` 23.00–29.00, leaving gaps. Keep chalk and the low mill movement. |
| `north-road` | REDO | `lantern-road` 4–9 has an especially hollow pitched gravel contact, audible twice. `takes-steps` remove the raised rounded contact around 4.54 and inspect 7.48. Bark 9.65–29.66 is generally good. Logs 29.68–33.92 and in the road 38–52 expose the same hollow knock at different speeds. Use separate physical contacts from `north-log-steps/03` 0.30–4.60 and `02` 10.85–11.55 under several quieter sole recordings. No recurring common knock. In `takes-firs-slides-ticks-rope-stack-lamp` 0–8 the wind repeatedly swells identically. Use a longer uninterrupted passage from `north-fir-wind/01`, centred on 19.92–24.92. |
| `smithy` | KEEP | `a-minute-in-the-court` 6–16 and the later cycles. The bellows are sufficiently sparse. The low movement of the beam, restrained coals and occasional metal contact establish the workplace. No persistent whistle. Do not increase the bellows frequency or level. |
| `crane-house` | REDO rope and drips | `onto-the-boards` 6–12. The rope creak resembles a ratchet or insect call. In `takes-wheel-rope-drips-falls` approximately 5.00–9.50, the second and third strains accelerate into a buzz. Use short separated catches from `crane-rope/01` 4.09–4.50 and `02` 12.54–13.37. The drips at approximately 10.60–13.70 sound like little bird calls followed by someone pouring water. Drop them until a quieter falling drop is cut from `crane-drips/01` 18.84–19.32 or 20.83–21.60. Keep the boards, wheel and falls. The falls opening over the shaft works. |
| `palm-thieves` | REDO | `a-pack-comes-pinches-runs-and-goes` 0.70–8.00, 10–12, 23–26 and 31–38. The feet are continuous castanets. The three warning knocks at 22.50 sound like identical bouncing balls. In `takes-tapping-knock-feet-in-water-creak-air-shut`, remove or thin the doubled clicks at 0.31–5.88. Replace the three knocks at 7.04, 7.64, 8.24 with one hard, irregular shell contact from `thief-claw-shuts/03` 0.78–0.93 over `thief-shell-hit/03` 11.36–11.57. Make the ordinary feet about 5 dB quieter and only the nearest animals prominent. Keep the three pinch gestures at 8.90, 12.70 and 27.00. Remove the plainly ceramic breaking takes around 8.60 and 10.90 in `takes-rocks-blade-on-shell-cracks-falls`, retain the middle dense break. |
| `shell-divers` | REDO | `rises-blocks-pushes-his-shell-breaks-he-falls` 2 and 37. The bubble warning thickens without singing, KEEP. At 7–11 the wading produces distinct bucket glugs. Replace with `diver-wades/02` 51.00–54.90 and `01` 3.61–6.45, taking the short turbulent sections. `takes-blade-air…` 0.40–2.80 has five electronic-sounding sweeps, particularly 1.60. Drop this entire air set and borrow the short unpitched pass from `hunter-shaft-leaves/03` 3.98–4.09 or 7.33–7.46. At 14.98–18.59 the bare feet sound like fingers snapping. Suppress that layer and retain a softer landing. In `takes-rim-block-break-pieces` 10–15 the three identical pottery crashes are conspicuous. Use the leading fracture of `diver-shell-breaks/01` 3.02–3.28 and separate the fragments from 02 0.75–1.70. Keep the rise, breath, rim warning at 21 and body fall. |
| `fern-falls`, `stones-wet` | KEEP | `falls1-fern-steps`. The four wet stones at 20–26 are clear. At 33–42 the water changes into a muffled enclosing wall, convincingly inside the hollow. The exit around 43 is particularly good. Keep the wet stone steps. |
| `white-falls` | REDO | `falls1-white-falls` 43–52. The current water becomes louder and broader, but the deep distant mass is missing. `the-five-loops-alone` 27–35 contains a particularly steady engine-like bass. Replace the base with `falls-great/01` 20–32, add 02 5–18 approaching the edge. Preserve the existing close spray quietly. |

**Her choices for the fifth hand-over** (folders under `media\sources\`; USE = cut from it; RESERVE = optional layer; NONE = nothing convincing).

| Source folder / cue | USE | RESERVE / exclusions / cutting instructions |
|---|---|---|
| `falls-great` White Falls | 01 20.00–32.00 distant mass. 02 5.00–18.00 at the lip. | Reserve 03 38.27–42.27 and 07 40–52. Reject 04 and 05 (continuous whine). 06 8.59–12.59 distant air only. |
| `falls-behind` Fern Steps | 02 2.00–12.00 if more reflected water is needed. | 01 25.88–29.88 is very bright spray. The current hollow already works; keep it unless this adds useful irregularity. |
| `mason-maul` work, ground, third blow | 01 work peaks 0.26, 1.82, 3.26, 4.48, 5.67. Ground peaks 6.72, 7.73, 8.68, 9.64. Third blow peaks 12.75, 13.85, 15.02. | Keep the short shower of chips after each strike. Reserve 03 6.65–7.62 heavier ground blow, 04 0.95–1.20 and 06 3.97–4.20 hard fronts. Reject 02 (pitched drum) and 05 (small dry knock). |
| `mason-splits` fracture, chips | 03 0.15–0.55 first fracture, 0.55–3.80 separated falling grains. 01 4.05–7.90 large material giving way. | 04 20.45–20.85 single sharp chip. Reject 02 (glassy ring) and 05 (explosive reverb). Do not make every ordinary work strike collapse a wall. |
| `mason-drag` dragging, lifting, stuck | 02 1.70–2.88, 3.60–4.95, 5.50–7.50. | Cut separate starts and stops around its catches. 01 0.80–2.30 and 11.20–12.80 sounds like an animal growling. 03 belongs to the Quarry King. No clean continuous loop among these. |
| `mason-shaft` maul lashing | 02 0.20–0.68, 0.78–1.12 and 03 0.15–0.48, 0.85–1.22. | Reject 01 (0–4, 18–20, 26–31, 45–49: squeaking door, mechanical clicks, human background). Use the rope grains quietly, without their accelerating tails. Still not a convincing complete recording. |
| `hunter-leaf` unseen warning, turn | 05 0.02–0.24, 0.35–0.70, 0.95–1.30. 02 17.50–18.45 slow brushing approach. 03 2.00–2.75, 3.12–3.85 heavier turn. | 01 is a whole bush; its catch 5.75–6.40 reserve for the turn only. Reject 04 (broad wind). 06 belongs with breaking through. The warning must be close and individually legible. |
| `hunter-through` movement, chaff, felling | 02 contacts at 0.35, 2.21, 2.95, 3.57, 4.41, 4.93, 5.58, 6.47. 03 0.10–0.65, 1.60–2.20, 3.15–3.90. 05 12.11–14.55 forceful cut. | 01 3.50–4.10 branches bending. 04 2.38–6.38 small falling leaves. 06 7.90–8.40 broken stalk. Exclude the metallic contact at the end of 05. |
| `hunter-shaft-leaves` throw and thrust | 03 throws 0.47–0.67, 1.25–1.43, 3.02–3.18, 3.42–3.62. Thrusts 3.98–4.09, 4.34–4.46, 6.60–6.76, 7.33–7.46. | 01 5.20–5.42 very short leading air only. Reject 02 completely (cartoon whistles). Keep the passes free of feet and breath. Allocate different contacts if borrowing any for the divers. |
| `hunter-sticks` lodging and pulling free | 01 0.30–0.72 lodging, 1.75–2.24 withdrawal. 02 5.76–6.15, 7.35–7.72. 07 0.21–0.75 loose earth. | 04 31.35–31.68 sharper root catch. 05 1.35–2.10 resistance. Reject 03 (indoor resonance) and 06 (liquid gulp). |
| `watchman-runs-off` sleeves and coat | 03 0.05–2.10, 2.75–4.70. 02 1.15–3.15, 7.00–9.05. | Preserve thinning threads after the initial release. 05 0.15–0.75 isolated heavier first splash. Reject 01 (large rounded bubbles) and 04 (room and handling noise). |
| `watchman-hook` thrust warning | 02 6.25–6.95, 7.50–8.20, 13.70–14.40, 14.58–15.28 as starting points. | The crowbar is the only credible source; still not convincing as a whole. Avoid the ringing checks at 8.90 and 16.30. Shorten any sustained squeal. Reject 01 (mechanical shriek) and 03 (vocal metallic growl). A small wet surface sound underneath. |
| `wing-rattle` dart warning | 01 0.20–0.75, 3.10–3.66, 8.10–8.65, 11.75–12.31, 29.90–30.47. | Use the short broken beginnings; long stretches become a motor. 04 0.40–0.85 supporting tremor. Reject sustained use of 02, 03, 05, 06 (highly regular). |
| `wing-stroke` jump and beat | 03 0.10–2.80, 4.10–6.05, 7.72–10.20, isolate the firmer strokes for jumping. 04 small passes around 1.46, 5.40, 6.25, 7.05, 7.85. | 02 14.55–16.60 broken edges. 01 29.30–29.65 occasional stronger launch. Avoid 05 (clattering paper chain). Never the entire bat sequence continuously. |
| `wing-dart` passing the hero | 02 0.12–0.56 the brief crossing. 01 0.05–0.25, 1.18–1.37, 2.25–2.50 leading displacement if necessary. | One crossing only, with separation. Reject 03 (microphone blast) and 04 (buffeting). |
| `wing-breaks` fracture and pane | 01 peaks 0.82, 1.90, 2.89, 3.94, 5.18, 6.06. 03 2.55–3.15 and 05 13.00–14.40 fine pieces. | For the pane only add a very little 04 10.16–10.29 at about −14 dB, avoiding its trailing glass note. Reserve 02 9.60–10.05 fragments. Reject 07 (ceramic jingle). |
| `wing-crawls` empty wing dragged | 01 14.90–16.25, 16.70–18.10. 02 0.15–0.75, 1.25–1.90, 2.35–2.95, 3.20–3.80. | Remove the large knock at 16.478 in 01. Reject 03 22.68–26.68 (little metal links). A quiet wet surface under the brittle drag. |
| `mantis-reeds` rustle stopping before cut | 01 0.06–0.47, 2.07–2.42, 3.89–4.25, 6.24–6.67, 7.30–7.85, 8.95–9.26. | Stop just before the loud stalk snaps at 0.518, 2.46, 4.30, 6.72, 9.31; ends faded 10–15 ms. Reserve 02 3.46–5.10. Reject 03 (rumble). The silence is essential. |
| `mantis-click` joint locks | 02 0.43–0.66, 03 0.50–0.70, 04 0.46–0.62, 05 0.16–0.32 and 1.67–1.87. 01 0.28–0.43 hardest variant. | One locking contact each time. Avoid the second answering snap in 04 and the falling pieces in 01. No metallic tail. |
| `mantis-arm` cut arm, green stalk hits | 01 15.90–16.65, 03 3.12–3.56, 02 1.70–2.45 for severing. 05 3.83–4.18, 5.05–5.60, 07 0.34–0.56 and smaller separated snaps from 02 for ordinary hits. | 04 4.10–4.50 final fibres. Reject 06 (hollow rubber pop). Follow the severed arm by a separate water impact from `mantis-stilts/05`. |
| `mantis-leaves-beat` leaf fall warning | 02 3.45–4.30, 4.75–5.57, 9.45–10.40, 13.40–14.40. | 03 0.20–1.10 dry leading edge. Reject 01 (hollow mechanical knocking). The warning accelerates through unequal individual leaf movements and ceases cleanly. |
| `mantis-stilts` steps, landing, stamp | 03 0–0.28 sharp wet point. 04 15.55–15.95, 16.65–17.00, 17.60–17.91 low ground contact. 05 3.61–4.55, 5.05–6.25, 6.65–7.50 landing water. | 02 0.50–0.76 sticky withdrawal only. Reject 01 (pitched plops). Ordinary feet: smaller water contacts from the quiet tails of 05; hard point leading; largest displacement reserved for the stamp. |

Still without a convincing recording by her ear: the Mason's shaft, the watchman's hook.

**What was done with it (2027-01-02).** Released: `slow-reeds`, `slow-house`, `smithy`, `fern-falls`, `stones-wet`, untouched. Every REDO was cut again and stays held; every row of the second table is cut, and held as `mason`, `night-hunter`, `watchmen`, `glass-wings`, `mantis` (`tools/vista/sound/green/lostfolk.py`). The clips are in "Waiting for her ears". Where it went another way than her words, or needed a choice:

- Crane House: she found no drops that do, so there are none. Caravan Road: the draining well likewise.
- `hunter-shaft-leaves` 03 at 3.98 and 7.33 went to the Shell divers, as she allowed; the Night Hunter has the others, so nobody shares a contact.
- White Falls: 02 is a loop of its own, heard only from some 70 m before the lip, 3 dB under the distant mass there; the old near spray is 4 dB softer than it was.
- The Palm thieves' feet are also fewer and softer in the page (at most two at once, and they fade faster with distance); the knock falls once for three taps.
- The mantis's stamp now has a sound of its own (`mt-stamp`) where nothing was heard before.
- The lashing of the Mason and the watchman's hook are only stand-ins: see "Still missing".

### The first field outside the Shore Gate

**To choose from** (2027-01-02, nobody has heard them): 34 uncut passages in five folders, `meadow-grass`, `meadow-touch`, `meadow-insects`, `meadow-air`, `meadow-far`, in [SOUND-SOURCES.md](SOUND-SOURCES.md); how each would be used: [GREEN-SOUNDS.md](GREEN-SOUNDS.md). Questions: does any grass hiss like rain; are flies wanted at all (they hum a note as long as they last); is the town wanted, or only the falls.

### The Haulers and the Barn hogs

**To choose from** (2027-01-02, nobody has heard them): 61 uncut passages in ten folders, `hauler-breath`, `hauler-rope-tight`, `hauler-cord-on-stone`, `hauler-stamp`, `hauler-steps`, `hauler-rope-cut`, `hauler-fall`, `hauler-shoulder`, `hauler-leaves` and `barn-hog`, in [SOUND-SOURCES.md](SOUND-SOURCES.md); which goes where: [GREEN-SOUNDS.md](GREEN-SOUNDS.md). The Haulers keep their borrowed sounds until then. The Barn hog uses the Tusk hog's own sounds 1.18 times as fast, held with them (`hogs`): clip `barn-hogs-from-the-tusk-hogs`; the question is whether that is enough.

### The Rope men

**To choose from** (2027-01-02, nobody has heard them): 44 uncut passages in seven folders, `rope-sling`, `rope-stone-hit`, `rope-hook-drag`, `rope-cord-tight`, `rope-shove`, `rope-steps`, `rope-man-falls`, in [SOUND-SOURCES.md](SOUND-SOURCES.md); which goes where: [GREEN-SOUNDS.md](GREEN-SOUNDS.md). Her picks and verdicts stand above. Some recordings lie in a Hauler's folder as well: what one of them gets, the other does not.

### The Quarry King, and more for the Barn hogs

**To choose from** (2027-01-02, nobody has heard them): 67 uncut passages in eleven folders, `king-breath`, `king-cough`, `king-block-drag`, `king-rope-air`, `king-block-strikes`, `king-slab`, `king-fists-and-chest`, `king-steps`, `king-rope-breaks`, `king-roar`, `king-fall`, in [SOUND-SOURCES.md](SOUND-SOURCES.md); which goes where: [GREEN-SOUNDS.md](GREEN-SOUNDS.md). `barn-hog` has six more (10-15): short squeals, lighter hooves, pigs in straw; 01-09 are as they were. Questions: is the gorilla of `king-roar` 01 enough, slowed; does anything in `king-rope-air` sing.

### The Bough apes

**To choose from** (2027-01-02, nobody has heard them): 58 uncut passages in eight folders, `ape-hoot`, `ape-cough`, `ape-palms`, `ape-climb`, `ape-leaves`, `ape-stone`, `ape-air`, `ape-lands`, in [SOUND-SOURCES.md](SOUND-SOURCES.md); which goes where: [GREEN-SOUNDS.md](GREEN-SOUNDS.md). Questions: are the baboons of `ape-hoot` 01-05 right for a lean ape of 1.6 m, or only dogs; does any of them laugh or sing; are 06 and 07 an animal or a person; is `ape-cough` 01-04 deep enough; may the board of `ape-air` 01 go to the apes, or do the twin blades need it.

### The Foreman

**To choose from** (2027-01-02, nobody has heard them): 60 uncut passages in ten folders, `foreman-knock`, `foreman-foot`, `foreman-men-breathe`, `foreman-sledge`, `foreman-sledge-strikes`, `foreman-chain`, `foreman-chain-breaks`, `foreman-ropes`, `foreman-air-and-leaves`, `foreman-steps`, in [SOUND-SOURCES.md](SOUND-SOURCES.md); which goes where: [GREEN-SOUNDS.md](GREEN-SOUNDS.md). Questions, the chain first: does anything in `foreman-chain` 01-04 or `foreman-chain-breaks` 01, 02 ring or chime; does the group of `foreman-men-breathe` 01 read as men who breathe in, or as wind; is the crunching of `foreman-steps` 03 (a box of fries) any good.

### The held-back sets

The `things-*` clips, by their numbers; what is not named is kept:

| set | redo | why |
|---|---|---|
| Mjolnir's blows | hide 0-4; wood 1, 2, 4; glass 2; plain iron 0-3 | a padded ball; a hollow toy; a pitched clink; lost its iron |
| the Hanged Hand | `handbreaks` 0-5, `handlets` 0-5 | cartoon bubbles; comic suction and pops |
| the Door | pull 0-2 | a motor revving |
| serpent | `tick_fire` 0-4 | little gunshots, wet pops |
| cave drops | 0-9 | mouth clicks |
| stalker, Beast, flyer | rattle 3; death 1; scream 5 | hollow knocks; explosive and oversized; a small bird |

**In the game since** (the kept takes are enough, the bad ones are deleted): stalker rattles 0-2, the Beast's deaths (two: the third is now `die1`), flyer screams 0-4, the serpent's ice ticks, the Door's clap and brace. Mjolnir's blows, the Hand, the Door's pull and the fire ticks were made anew and passed later (above). The cave drops followed on 2 January 2027.

## Group 1: pitched glass, the critical hit, the Hand's palm

The Lady's ENTIRE pitched glass family, not only turn, drag and pour: `ladywaltz0` (worst: a recognisable sequence of pitched bubbles and swoops), `ladyfall0`, `ladypour0`, `ladyshat*` (electronic musical cascades), `ladycrack0/1/3` (chimes ~668–691 Hz, heard often in ordinary sword combat), `ladyshed*`, `ladyrush*` (chirps), `ladyturn0-1`, `ladydrag0-2`.
Wanted: a large window breaking, fragments slipping against each other, single shards landing on wet flagstones, water pouring through broken glass.

- old `fight/crit0-2`: a notification ding on physical blows. Wanted: dry bone fracture or hardwood splitting with a short weighted impact, keeping each enemy's material.
- `fight/hand/handshut0`: "a cartoon water bubble popping". Wanted: wet leather folding sharply, a damp palm slap, a tiny joint click.

## Group 2: voices of living things

- Tyrant `fight/shore/tyrant-roar*`, `tyrant-growl*`: "a gust becoming thunder, no throat"; sword hits overpower it. Wanted: close lion or tiger growls, elephant exhalation, crocodilian bellow; keep irregular breath and break-up.
- Club-tail `club-groan*`, `club-grunt*`, `club-die0`: heavy bovine breathing, rhinoceros grunt, closed-mouth moan, nostril exhalation; and not at every stride.
- Serpent `fight/serpent/scream_*`, `die_*`, `last0`: large reptile exhalation, distressed throat, a failing last breath, with the ice fracture and coal layers kept underneath and the two heads different.

## Group 3: chest and Bellwraith

- `fight/chest/gear0`, `strain0`, `hands0` SOUND LIKE SOMEBODY SPEAKING. `tools/vista/sound/chest/build_hero.py` cuts them, and the knee, from `mg_saddle` ~0.55–1.35 s: discard those cuts. Wanted: leather harness bending, glove gripping iron, loaded strap creaking, wooden hinge resisting.
- Bellwraith `fight/haul0-2`: a comic squeaky hinge whistle. Wanted: heavy iron chain tightening, links settling under load, rusty iron dragged over iron. Metal only.

To throw a take out: in `tools/vista/sound/real/real.py` put the takes that stay into `LIST` in place of the count (`[0, 2, 3]`), run it for that sound (kept takes come out byte for byte the same, files are renumbered, `sounds.json` is written), and lower the count (`LIST` in `js/tyrant-snd.js`, `js/clubtail-snd.js`; `snd/fight/serpent/sounds.json` for the serpent, any number of takes, in any order; `js/fight-bellwraith.js`, `js/fight-lady.js`, `js/hero-open.js`).

## Group 4: weapons, roll, hook

- `fight/shore/*-flesh*`: still a fist on a bag. Wanted: knife, broad blade, cleaver into melon or soaked leather, the withdrawal separately.
- (Built, sixth batch.) `fight/weapon/*glass*`, `fight/more/*glass*`.
- (Built, seventh batch.) `fight/swing0-5`: one air cut re-pitched for every weapon. Wanted: separate knife, long blade and heavy sword passes with sleeve movement, several speeds.
- (Built, seventh batch.) `fight/roll0-2`: the same scrape and bright jingle every time.
- (Built, seventh batch.) Widow's Hook `chain_clink_*`, `chain_creak_02/03/05`: sing when slowed. Wanted: one whole gesture, chain thrown over stone, whipped taut, dragged back.
- (Built, sixth batch.) `fight/weapon/*wood*`, `fight/wheel/oak*`, `fight/crow/crowhit*`: blunt little knocks. The straw effigy must differ from a wheel.

## Group 5: flyers, runners, scorpion, stalker, the rest

- (Built, eighth batch.) Flyers `flyer-scream*`, `flyer-beat*`, `flyer-snap*`: a loose wooden board. Wanted: goose or swan take-off, single heavy wingbeats, leather snap. All four `flyer-beat` files reach their impact ~170 ms after the start: check against the downstroke.
  - From the animator (merged 2027-01-01): the flyer's `beat` event fires at the TOP of the stroke and hands over `press` and `down`, in seconds. Hardest push (`press`): .31 s after the event gliding, .23 s climbing; wings fully down (`down`): .52 / .375 s. A beat takes .94 s (was .7). So the sound starts `press - .17` s after the event (.14 s gliding, .06 s climbing) as long as the files reach their impact ~170 ms in; new files: put in their own measured impact, divided by the playback rate. Look also at the fixed times and gaps of `beat` in `js/flyer-snd.js`: they were set for a beat of .7 s. `js/roam-flyer.js` hands `beat` on as `flaps` with the place only: `press` has to be passed along there first.
- (Built, eighth batch.) Runners `runner-yelp*`, `runner-bark*`: squeaky, repetition obvious in packs.
- (Built, eighth batch.) Scorpion `scorpion/hurt*`, `die0`, `growl*`: a gunshot and falling debris. Wanted: big-cat pain, snarls, wet impact, shell fracture on the tail.
- (Built, eighth batch.) Stalker `surf-rattle*`, `surf-choke*`: a small motor under water. Wanted: crocodile throat, water through nostrils.
- (Built, eighth batch.) Serpent `warnbite_*`, `warnloop_*`, `warnsweep_*`: interchangeable rattles. Wanted: bite = violent intake of breath, loop = scales tightening on earth, sweep = heavy sideways scrape.
- (Built, the things.) Hanged Man's Hand, activation: no emergence or grip sound. Wanted: forearm through shallow water, wet leather tightening, suction releasing.
- (Built.) `place/shore/cave_drip_*`: pitched hollow knocks. Wanted: real drops into shallow pools.
- (Built.) `mjolnir/mjolnir-spin*`; `fight/door/dr_warn_pull*`, `clap*`, `brace*`; `fight/wheel/dig0`.
- (Built.) The serpent's burn and frost ticks made in `js/serpent-elements.js`: an identical digital click.

## A bug she found (fixed with group 1)

The Stomp's slam never played: it was registered as `tread`, the name of his footsteps, and `bring()` leaves a name that exists alone. It is now `stompslam` (`fight/stomp/slam0-2`). Wanted: heavy timber dropped flat on packed soil, a slab cracking, stones moving outward, grit settling late.

Timing (both done): `ui_close` clicked ~150 ms after its start; `card_turn` peaked at 200–220 ms, where the landing is.

## js/tell-mix.js

Heard: the Hand, the Scythecrow and the stalker stay as they are, not deeper. The Bellwraith dipped too deep, his bronze was gone under later warnings: halved, and kept so: do not deepen it again. If his pull must be clearer, bring the first metallic movement of the chain itself forward.

The first round: Clips `mix-<bellwraith|hand|crow|stalker>-off.wav` and `-on.wav`. Juno's worries: the Hand fight may pump, the Bellwraith's own bells may dip too plainly, the Scythecrow's warning may be too loud (+10 dB).

## Second verdict on the voices (batch 2, 2027-01-01)

Numbers are the file numbers of that batch, from 0. Files were renumbered after the cull.

| sound | kept | out, and why |
|---|---|---|
| `crit4`, `card_turn0-2`, `ladystep0-5`, `ladyglint0-2`, `haul0-5`, chest `gear` `hands` `strain` `knee`, the halved ducking | all | no speech left in the chest; the chain "excellent" |
| `tyrant-roar` ("there is a throat now", the biggest gain) | 0, 2, **3**, **7**, 9 | 1, 6 a recognisable big cat, then a separate breath; 4 a high chirp at the end; 5, 8 a second vocal attack, sounds assembled |
| `tyrant-growl` | 0, 3, 4, **6**, **8** | 1, 5, 7, 9 a hollow reverberant moan, a closed room; 2 a steady low drone |
| `club-groan` | 4, with the old 0-2 until redone | WORSE than the old wind: 0, 5 a buzzing horn; 1, 6, 8, 9 smooth descending sustained tones; 2, 7 two disconnected gestures; 3 an electronic resonating tail. In the mix "an engine starting and stopping between footsteps" |
| `club-grunt` | 0, 1, 3, 5, 6, 8, 9 | 2, 7 a squeak; 4 a small dog |
| `club-die` | none, the old one until redone | pitched, drone, horn, distant answering calls. To salvage: the growling part of 2, the exhausted air at the end of 3 |
| `scream_ice` | 0, 1, **3**, 6 | a small identifiable animal call at the end |
| `scream_fire` | 1, 3, 7 (a rough interrupted gargle) | 0, 2, 4, 5, 6 rev like an engine, worse than the old rumble |
| `die_ice` | 0, 3, 6, 7, their glass a little lower | a familiar bark or cough, or split into little cries |
| `die_fire` | none, the old one until redone | all eight "rocks falling into a hole" |
| `last` | 0, 3 | an isolated hollow "woo" or bark after the main event |

Bold: her references.

**For every voice: one continuous gesture from one animal per take. No second attack, no tail from another recording, no room, nothing that settles on a pitch.**

### Verdict on the third batch

"The new direction works." No sustained tone in any kept take. Numbers are those of the third batch (table below); files were renumbered after the cull.

| sound | kept (bold: the best) | out, and why |
|---|---|---|
| `club-groan` | 0, **1**, 2, 4, 5, 7, **8** | 3 a horse blowing its lips, comic; 6 wet gobbling, a small animal; 9 a small domestic cough |
| `club-grunt` | 0-6, 8 | 7 the same cough; 9 a pig's snort |
| `club-die` | 0, 1, **2**, **4**, 5, 7, **8** | 3 little repeated vocalisations; 6 a sputter, almost a chuckle |
| `scream_fire` | 0-4, 6-8 | 5 chattering, mechanical |
| `die_fire` | 0, 1, 2, 3, **6** | 4 bubbling liquid; 5 gobbling; 7 no throat before the collapse. The second of dying before the weight lands is right: preserve it |
| `die_ice` | all four | the glass 4 dB lower was right |
| `last` | 5 (its faint end trimmed), **7** | 0, 1 a detached second breath; 2 water down a drain; 3 lips fluttering regularly; 4 gobbling; 6 a hollow gurgle |

**Lips fluttering, gobbling, bubbling and small coughs read as comic or small. Deep pressed breath and rough broken throat read as large.**

Done with the fourth batch:

- `last`: 3 or 4 more in the manner of 7, a deep, weakening exhalation.
- `club-pain` 0-2 (explosive gusts): involuntary throat and breath. `club-heave` 0-1 (air past a microphone): a strained exhalation through the nose. `club-dazed` 0-1 (hollow sweeping wind): uneven recovery breaths. `club-breath` stays, a quiet layer.

### Third batch: what is new, by the numbers it was heard under

One recording of one animal per take, slowed; no layer from another animal but where said.

| sound | kept from before | new |
|---|---|---|
| `club-groan` | 0 (was 4) | 1, 2, 5, 6, 7 hard wet snorts; 3 lips that flutter; 4 a short puff; 8 a long pressed breath; 9 a cough |
| `club-grunt` | 0-6 (were 0, 1, 3, 5, 6, 8, 9) | 7 a cough; 8, 9 one puff through the nose |
| `club-die` | none | 0-8 one breath that fails; 4 the exhausted air she liked, 6 the breath of the bull whose growl she liked (the growl itself holds a note, so it is not in) |
| `scream_fire` | 0-2 (were 1, 3, 7) | 3-8 alligators alone, breaking off and catching unevenly |
| `die_fire` | none | 0-7 gargle and escaping air by themselves for 1 s, then the weight, dulled |
| `die_ice` | 0-3 (were 0, 3, 6, 7) | the same throats, the glass 4 dB lower |
| `last` | 0, 1 (were 0, 3) | 2-7 one breath that only gets weaker, a gargle under its first half, nothing after it |

Seen on the real page: ice death, fire death, landing 1.15 s later, last breath 1.95 s after the blow; the chest's `gear`, `knee`, `hands`, `strain`.

### Verdict on the fourth batch

"The Tyrant and serpent now have convincing deaths." Numbers are those of the fourth batch (table below); files were renumbered after the cull, in the same order.

| sound | kept (bold: the best) | out, and why |
|---|---|---|
| `tyrant-pain` | 0, 1, 3, 5, 6, 7 | 2 the same as 0; 4 feline; 8 a mechanical rattle; 9 a comic buzz |
| `tyrant-grunt` | 0, 1, 2, 5, 6 | 3, 4 small barks |
| `tyrant-lunge` | 0-3 | 4 exposes the tiger; 5 a coughing bark |
| `tyrant-breath` | 0-4 | 5 a hollow howl |
| `tyrant-inhale` | 0-2 | 3 a small motor |
| `tyrant-stagger` | 0-3 | 4 a comic pant |
| `tyrant-dazed` | 0, 1, 3 | 2 a sneeze; 4 a purr and a cough |
| `tyrant-die` | 0, **2** (now `tyrant-die1`: it carries the ending of the fight, keep it and its timing), 3, 4, 5 | 1 separate tiger growls; 6 a low drone |
| `club-pain` | 0-4, 6 | 5 a goat bleating, the worst |
| `club-heave` | 0, 1, 2, 5, 6 | 3 a cow calling; 4 lips and gobble |
| `club-dazed` | 0-2 | 3 clatter and a room; 4 too many knocks; 5 a knock, and a bird whistling behind it |
| `last` | 0, 1, **2** | 3 a small vocal comes back at the end; 4 a recognisable big cat; 5 too like the Tyrant's death |

- **The serpent's ending is exactly right** (`mix-serpent-new.wav`: the fire death at 14.95 s, `last2` at 16.75 s, then quiet). Keep that timing, add nothing after it.
- The tiger dominates the Tyrant slightly: the same hollow, reverberating rasp in effort, stagger, breath and death. For later variations: dry, close breathing, less voiced growling; he should sometimes strain without a full roar. No wholesale rebuild.
- The Club-tail's best are the least theatrical.
- **Check every chosen cut for its background (birds, knocks, a room) before it is used.**

### Fourth batch: what is new, by its numbers

One recording of one animal per take, slowed, one gesture, nothing from another recording. T: an angry tiger (`fs_439280`), L: lions close by, H: a horse's nose, C: a cow, B: a boar. The loudness of each is that of the sound it replaced. Nothing old is left in them; only under `last` lies, as before, a little of what she was first.

| sound | takes |
|---|---|
| `tyrant-pain` | T 1, 3, 6, 7, 8; L 0, 2, 4, 5, 9 |
| `tyrant-grunt`, `tyrant-lunge` | T, 0-6 and 0-5 |
| `tyrant-breath` | L 0; T 1, 2, 3, 4, 5 |
| `tyrant-inhale` | L 0, 1, 2; T 3 |
| `tyrant-stagger` | T 0, 1, 2, 3, 4 |
| `tyrant-dazed` | L 0, 1, 3; T 2, 4 |
| `tyrant-die` | T 0, 1, 2, 3, 4, 5, 6 |
| `club-pain` | C 0, 1, 2, 3; H 4, 6; B 5 |
| `club-heave` | H 0, 1, 2, 4; B 3, 5; C 6 |
| `club-dazed` | H 0, 1, 2, 4; C 3, 5 |
| `last` | 0, 1 she has kept (were 5, 7); new: 2, 3 B, 4, 5 T |

Behind every blow of the fight the same words fall at the same moment as before: only files and the number of takes have changed.

### Verdict on the fifth batch

"The sword finally cuts." 103 of 120 kept. Numbers are those of the fifth batch (below); files were renumbered after the cull, in the same order.

| sound | dagger, out | sword, out | Thorn-iron, out |
|---|---|---|---|
| `flesh` | 4 a flat slap | 5 a hollow punch | 1 striking a door; 9 a comic bubbling tail |
| `hide` | 7 a finger snap | 2 a padded knock | 6 bubbling |
| `horn` | 2 a plastic switch | 6 a wet springy click | 3 plastic clatter; 5 a cupboard shutting |
| `out` | 2 a detached pop | 2 a late pop; 5 ends in another impact | 2 too far from the cut; 5, 9 a second heavy blow |

- The withdrawal is right in kind but was a second beat in fast chains: all `out` 4 dB lower, after `hide` 2 dB more, same entry, and left out inside a fast chain (`js/blade-snd.js`).
- (Built, sixth batch.) `horn`: a short scraping deflection against dense bone or horn, not wood. `thorn-hide`: it should catch and tear more, the difference to `thorn-flesh` weakens there and in chains.
- Take 2 of `out` (`fs_411742`) failed on all three weapons, take 5 (`fs_637641`) on sword and Thorn-iron: take no more pulls from these two.

### Fifth batch: blades going in and coming out

Her word on the old ones: "a fist striking a bag; the sword lacks penetration and resistance". Ten takes of each, no synthesis, no metal that rings, as loud as what they replace. Wired: `js/blade-snd.js`, [shore/SOUNDS.md](shore/SOUNDS.md) "Blades". The letters are what lies in every take; the number of the take picks which cut.

| sound | dagger | sword | Thorn-iron |
|---|---|---|---|
| all | quick, wet, .05-.09 s | a cut that is held against, .08-.18 s | the lowest and slowest, .14-.28 s |
| `flesh` | knife through a rind; melon; wet cloth late | the same rind lower, then a melon, cabbage or pepper the knife is PUSHED through, grown to .075 s; broad blade in melon | the cleaver in melon at half speed; pushed through for .11 s; a bone; wet cloth |
| `hide` | rind lower, a rip, no water | rip of thick cloth from .012 s, pushed through until .09 s | cleaver, a slow rip, pushed until .13 s, a bone |
| `horn` | a nut shell, a tick on hard wood, a skid | a blade on hard wood, a shell, a splinter, slides off | the same at half speed, an axe in wood, a piece falls off |
| `out` | a short wet pull | the same, longer | torn free, and a dull close behind it |

The pushed cut of `sword-flesh`, by take (the other sets begin further on in the same row): 0, 5 `fs_752214`; 1, 4, 8 `fs_760374`; 2, 7 `fs_594781`; 3 `fs_737310`; 6, 9 `fs_737308`. The pull of `out`: 2 `fs_411742`; 4 `fs_635049`; 5 `fs_637641`; the others `fs_635045`. The rip of `hide`: 0-7 `fs_411683`, 8, 9 `fs_704771` (Thorn-iron: 5, 6). What made what, file by file: `tools/vista/sound/real/used.json`.

### The things (built 2027-01-01)

**Held back:** the sets named in `HELD` in `js/unheard.js`; the sounds from before play in their place (beside the new ones, in `heard/`). When Astra has approved a set, take its name out. To hear them in the page: `&unheard=1`. Her verdicts: "Footsteps, guns and the held-back sets" above.

Clips: `things-*` in the media folder. Before/after where there was a sound before. Every take is CC0, recipes in `tools/vista/sound/real/real.py`, sources in the README of each folder, the sounds they replaced in `old/`.

| what | files | what it is |
|---|---|---|
| Mjolnir's plain blow, by what it meets | `mjolnir/mjolnir-{flesh,hide,horn,wood,straw,glass,bone}0-4` | a sledge's dull weight, then what the thing itself does: breaks, sinks in, splits. Chosen like the blades' sets; the bare iron (`mjolnir-hit0-3`, made anew) is only heard where none of them is, and on the Bellwraith beside his bronze. The full charge from the sky, the slam's wave and the leaping lightning are as they were |
| its spin, its catch | `mjolnir-spin0-4`, `mjolnir-catch0-3` | a heavy thing passing at different distances (the old one beat eight times a second, evenly); iron into a glove, and the arm gives |
| the Hanged Man's Hand | `fight/relic/hand{flood,breaks,shuts,lets,sinks}` | `js/relic-hand-snd.js`: water lifts and runs off, a finger comes through, leather draws tight, suction lets go, it sinks. It was the fire flare of every relic, and silence |
| Giant's Bone, growing | `fight/relic/bonegrow0-2` | leather straining, wood under load, joints |
| Ember Step, Stagger Ring | `fight/relic/emberstep0-2`, `ring0-2` | hot air shoved aside at once; the ring's own low shock. The fire flare no longer opens either, nor the Hand, the Bone or the Still Heart |
| Still Heart, the cast | `frost/breath0-2` | a man's breath pressed out under the frost rush |
| cave | `place/shore/cave_drop0-9` | real drops into shallow pools, none holds a note; still the group `cave_drip` |
| the Last Door's warnings | `fight/door/dr_warn_{pull,clap,brace}0-2` | pull: oak bending, low, nearer and nearer. clap: the hinge pin torn through the post in jerks. brace: iron grinding on iron and stone. As long as before; three takes each instead of two |
| `fight/wheel/dig0` | 1 | a rim grinding into packed earth |
| the serpent's burn and frost on him | `fight/serpent/tick_fire0-4`, `tick_ice0-4` | ember spits, ice fractures, in turn, on the same beat as the harm (`js/serpent-elements.js`) |
| stalker | `surf-rattle2`, `3` | two more throats beside the two kept |
| the Beast's deaths | `scorpion/die0-2` | the same dying out, each from a cry of its own: none begins where a pain take begins |
| flyers | `flyer-scream3-5` | the parrots are out: all six are one barn owl, three high and torn, three low and hoarse |

Reeling footsteps, counted in the page: the Bellwraith 2 to 2.3 a second (walking 2.5), the Beast 3 to 6 on four legs, quiet (walking about 4). Not too many. The Bellwraith's two feet came down 70 to 100 ms apart as he began to reel: that is one sound now (`js/fight-bellwraith.js`).

### Verdict on the ninth batch, first part

20 of 31 kept. "The Beast is the biggest improvement: the explosion has gone... lean, breathless and furious", and clearly not the Tyrant. Numbers are those of the ninth batch (below); files were renumbered after the cull, in the same order.

| sound | out |
|---|---|
| `scorpion/hurt` | 3 a comic raspberry at the front; 5 mostly air, no throat |
| `surf-rattle` | 1, 3 hollow knocks where the throat opens again, somebody tapping a pipe |
| `surf-choke` | 4 hollow wooden clacks |
| `runner-bark` | 6, 8 recognisably birds |
| `runner-yelp` | 7 a nasal squawk, almost a duck |
| `flyer-scream` | 3, 5 a parrot; 6 a deep bellow from a creature of another size |

Kept whole: `scorpion/die` (1 the strongest), `growl`, `flyer-beat`, `flyer-snap`. Changed as she asked: in the stalker's kept rattles and chokes the spittle is 6 dB lower and the throat narrows by 11 dB where it shut by 17; the breath under it is as loud as it was.

Later: the Beast's deaths each with an opening of its own (all three begin like a pain take); the flyers' voices as one species (the calls round 3 and 13 s of the flyers mix are the ones to match).

### Ninth batch, first part: what she sent back of the eighth

Not heard by the one who made them. Files that were kept are byte for byte the same and come first.

| Files | New ones | What it is |
|---|---|---|
| `scorpion/hurt` | all, 0 to 5 | one tiger close to the microphone: a snarl pressed out through a throat that shuts on it, and the same animal's breath going on through its teeth. The pressure rises and gives, never evenly. No blow in it |
| `scorpion/die` | all, 0 to 2, 2.1 s | the same throat: it begins, falters at .6 to .8 s, each time there is less voice and more air, and nobody pushes any more |
| `shore/surf-rattle` | all, 0 to 3 | an alligator's sigh with its chest under it, out of a throat that shuts at uneven moments; a little spittle where it opens again. Lower and wetter than wind |
| `shore/surf-choke` | 1 to 5 (0 is hers) | the same throat shut by the blow, and the air that gets past it in two or three uneven pieces. No blow, no lips, no nostrils |
| `shore/runner-bark` | 5 to 8 | two herons, hoarse, slowed by a third to a half |
| `shore/runner-yelp` | 4 to 7 | 4, 5, 6 breath knocked out (the cat of the kept ones, other moments), 7 a heron cut off |
| `shore/flyer-scream` | 3 to 7 | 3, 5 a macaw, 4, 7 cockatoos in flight, 6 a cockatoo close: big parrots, whose throat is all gravel, slowed to half |

Does it keep time like an engine? The strongest even beat in the loudness, 0 none to 1 a machine: the rattles she sent back .26 and .32 (one third of a take .57), the new ones 0 to .1. An alligator's bellow beats by itself (`fs_675513` at 13.2 s, twenty even strokes a second) and so does an egret's croak (.78): neither is used. How much throat there is in a voice, 0 wind to 1 a held note: the Tyrant's pain .42 to .54, the Beast's now .39 to .52, before .31 to .45.

### Verdict on the eighth batch

58 kept. The serpent's three warnings: all 18, "the strongest improvement in the batch"; she named 12 of 12 blind. All of `hit_tail` kept. Numbers are those of the eighth batch (below); files were renumbered after the cull, in the same order.

| sound | out |
|---|---|
| `flyer-scream` | 0, 4 a small bird's squeal, almost comic |
| `flyer-beat` | 1 a wooden knock after the push |
| `flyer-snap` | 2 a crate breaking; 4, 6 a hollow pop |
| `runner-bark` | 2, 4, 6 dogs |
| `runner-yelp` | 0, 2, 4, 7 puppies; the knocked-out breath is what works |
| `runner-wade` | 4 a hollow plop |
| `scorpion/growl` | 1 a raspberry when played faster. The snarl between two blows now takes 2 and 3 (files 1 and 2) |
| `surf-choke` | 0, 2, 3, 4 an explosive contact, then a comic cough or spit |
| `scorpion/hurt` | all six: an explosion with the throat behind it. The old three are back until it is made anew |
| `scorpion/die` | all three: thunder dying away, 2 with an electronic wobble. The old one is back: its exhausted breaths convinced more |
| `surf-rattle` | all four: 0, 2 wind on a microphone, 1, 3 a small engine that accelerates. The old two are back |

Wanted next. The Beast's pain and death: a close, dry, strained snarl with air escaping through the teeth; the death begins in the throat, falters and empties, 2.1 s; chest, throat and changing breath pressure, as the Tyrant has. No blow in front of the voice. The stalker's rattle and choke: a less regular alligator exhalation with saliva, interrupted pressure, escaping air; nothing that accelerates. More runner cries and rough flyer screams: no dogs, no small birds.

### Eighth batch: the smaller creatures and three warnings of the serpent

Not heard by the one who made them; chosen by pictures and numbers. One animal to a voice, one gesture to a take. Every recording is CC0; who and where: README.md beside the files. What they replaced is in `old/`. Every set is as loud as the one before it, so the mix stands.

| Files | Takes | What it is | By number |
|---|---|---|---|
| `shore/flyer-scream` | 5 (was 3) | a barn owl's shriek, slowed to the size of it, torn; goes up, over and drops. Still the tell of the dive | 0 and 4 the same cry in other places (it cracks twice), 1, 2, 3 each another cry |
| `shore/flyer-beat` | 8 (was 4) | single strokes of a large wing of skin: it fills, and the air is pressed down | 0, 2, 4, 5, 7 one pair of wings, with the upstroke before it; 1, 3, 6 another, broader |
| `shore/flyer-snap` | 7 (was 3) | leather pulled tight in one jerk | 0, 2, 3, 5 leather jackets, 1, 4, 6 a large heavy flag |
| `shore/runner-bark` | 8 (was 3) | the barks of two wild foxes, hoarse. How it stops is another thing every time | 0 and 4 stop hard, 1 and 5 fall, 2 and 6 break in two, 3 and 7 swell |
| `shore/runner-yelp` | 8 (was 4) | 0, 2, 4, 5, 7 a fox's cry cut short; 1, 3, 6 only the air knocked out of it (a cat's rough breath) | |
| `shore/runner-wade` | 8, new | the same quick foot in the shallows | |
| `scorpion/hurt` | 6 (was 3) | a lion's throat torn open, a short wet blow behind it | 0, 2, 4 snarls with weight, 1, 3, 5 drier and higher |
| `scorpion/die` | 3 (was 1) | one cry that gives way, sinks, catches twice and is only air. 2.1 s (was 4.6) | |
| `scorpion/growl` | 4 (was 3) | the same lion with its jaws shut | 1 the dry one |
| `scorpion/hit_tail` | 6 (was 3) | crab shell and a nut shell crack through, splinters after it, wet under it | |
| `shore/surf-rattle` | 4 (was 2) | an alligator lets its air out through a shut throat, stroke by stroke | |
| `shore/surf-choke` | 5 (was 3) | the alligator's throat catches, then breath through a horse's nostrils and the water it throws | |
| `serpent/warnbite_ice`, `_fire` | 3 | her LUNGS: air torn in, faster and faster, and stopped | |
| `serpent/warnloop_ice`, `_fire` | 3 (was 2) | her SKIN: scales that catch on each other, stroke on stroke, closer and closer | |
| `serpent/warnsweep_ice`, `_fire` | 3 (was 2) | her WEIGHT: one broad unbroken scrape over gritty ground and stone | |

The three warnings in numbers (rise from start to blow; how far single strokes stand out of it). Before, all of them lay between 2 and 6 dB in both. Now the bite rises 7 to 11 dB and is smooth (1.5 to 3), the coil stands in strokes (5 to 8), the sweep is even (rises 1 to 5, strokes 2.5). All are there from the first tenth of a second; lengths and wind-ups are as they were; ice still lies above 1.5 kHz and fire below 1.2.

In the code: `flyer-beat` is loudest .17 s after its start in every file, and `js/flyer-snd.js` (`flap`) lays that on `press`, the moment the body's wing pushes hardest; measured in the page: within 1 ms. Every beat heard is now a beat seen: the chance flaps of `calm()` and the made-up row of strokes at the take-off and the flight home are gone, the body's own beats are played harder there instead. `js/roam-runner.js` says whether a foot is in the water. A runner's bark leaves .1 s before the next (was .25). The scorpion's snarl between two blows starts .18 s into two growls that are at full strength there (which: see the verdict).

### Verdict on the seventh batch

"The hero finally sounds like one clothed, equipped man." 110 of 121 kept, the roll is the biggest gain. Numbers are those of the seventh batch (below); files were renumbered after the cull, in the same order.

| sound | out |
|---|---|
| `swing/knife` | 0, 1 mechanical clicks in fast succession |
| `swing/club` | 3 a rounded vocal hum |
| `roll/dirt` | 2 a wet gulp at the end |
| `gear/lay` | 3 a hollow bubbling pop |
| `hook/drag` | 0 a hollow clunk at the end |
| `step/boot` | 9 a rubbery croak |
| `hook/taut` | all: "a door slamming or a wooden block struck" |

- `hook/taut0-3` made anew: eight links run into each other within .05 s, each another size, and stand still; over at .1 s (was .25). No thump under it: that was the door. Same moment in the game.
- The weight under `step_stone` is 2 dB lower (`HEFT` 1.2 to .95). All other grounds stay.
- `crowhit4`, `5`: the snaps of the stalks 3 dB lower, the rest the same. `6`, `7` kept.
- With two takes left from the wrist (`swing/knife0`, `1`), a quick cut draws from all six; the slower strokes from `2-5` as before.
- For later: quick sword and long knife passes overlap by ear. If the knife is touched again: shorter and tighter.

### Seventh batch: what the hero's own body, arms and chain do

All from CC0 recordings (`real.py`, from `PASS` on); file number = take. What it replaced lies in `fight/old/` and `fight/more/old/`.

**Passes through the air.** Every file is loudest exactly .10 s after it begins (`PEAK` in `js/fight-snd.js`), and the player lays that moment .012 s before the blow, where the edge is fastest (measured on the hero: .01 to .03 s before it). Sleeve before the blade, a turn of the wrist behind it. Callers still say `play('swing', {r})`; weapon and `r` choose the set, which then runs within 16 % of its own speed.

| set | takes | made of | centre, Hz | before |
|---|---|---|---|---|
| `swing/knife` | 0-3 from the wrist (.20 s), 4-7 with the arm (.26 s) | a short blade, a thin switch | 2,400-3,300 | the longsword's at 1.42 times its speed |
| `swing0-5` | 6, .32 s | steel of a sword's length | 1,600-2,200 | one cut, six filters |
| `swing/quick` | 4, .24 s, for combinations and light cuts | the same, turned over faster | 2,500-3,000 | the same cut, faster |
| `swing/heavy` | 6, .45 s, for both-button and finishing strokes | a broad heavy thing | 960-1,090 | the same cut at .62 to .78 |
| `swing/club` | 6, .36 s, the torch (and its flare, as it was) | a round stick | 580-810 | the same cut at .86 |

The Thorn-iron keeps its own.

**The roll**, `roll/<dirt|stone|wood|sand|snow>0-5`, .6 s, one recording for the whole of it: the coat goes (0 s), the shoulder (.10), cloth and belt over the ground, the hip (.30), two boots (.40, .445). In takes 1 and 4 the buckle touches once, dull, held by the belt. What he rolls on comes from the same place as his steps (`ground()` in `js/sound.js`). Water stays as it was.

**Equipment**, `gear/take` `heavy` `lay` `stow`, 4 each: a glove on a wrapped handle, the weight, iron touched once through leather. No chain any more when he takes up, lays down or stows a thing (`fight-arms.js`, `inventory-fight.js`, the relic out of a shrine's chest). The Thorn-iron's chain as it is held (`thorn-cleave.js`) is its own sound and was left.

**The Widow's Hook**, `hook/`: `gather` (slack in the glove) `throw` `taut` (link on link within .04 s, dead at once) `drag` `fall` `home` (the fist shuts on it .12 s in) `no`, 4 each, `no` 3. One sound for each thing the chain does instead of four clinks in a row; the creaks are gone from it. The page test (`weapons/widowhook/sounds.mjs`) finds no held line in any of them.

**Dry steps** (`step/weight0-7`, `step/boot0-9`): under each dry step, in the same moment, a boot with a man on it, nothing above 500 Hz; one step in six has a bend of leather .07 to .15 s after. The steps themselves are untouched. How much on which ground: `HEFT` in `js/sound.js`. It matters most where there was nothing under 220 Hz: dry stone, snow.

What she is asked: whether the passes of knife, longsword and heavy strokes are told apart with closed eyes; whether the roll is one gesture on every ground, and sand and snow differ enough; whether `swing/club` hums (round sticks do: 7-10 dB near 215-430 Hz were left); whether the boot's leather comes too often; whether `hook/taut` is a chain or a door.

### Verdict on the sixth batch

84 kept, 38 out or made anew. Numbers are those of the sixth batch (below); files were renumbered after the cull, in the same order.

| sound | out |
|---|---|
| dagger | `glass` 5 a plastic button; `wood` 7 a rubber pop; `straw` 4 a lip smack; `horn` 10, 12 plastic taps |
| torch | `straw` 3 a comic sputter; `glass` and `wood` all: the same puff of fire hid the material, "the same gesture sixteen times" |
| sword | `wood` 1, 6 a toy-like plonk; `straw` 2 a raspberry; `horn` 9-12 a rounded hollow bonk, 11 squeaks |
| Thorn-iron | `wood` 2, 7 a springy bounce after it; `straw` 1, 6 sucking; `horn` 8, 11 a gargling resonance |
| others | `crowhit` 0, 5 air from a cushion; `oak` 1 a ping-pong ball |

Kept whole: `swordglass`, `thornglass`, `thorn-hide9-12` ("excellent", 10 is one gesture), the weapon's glass on the Lady at .8.

Made anew, to be heard (clips `sound-*-v2.wav`):

- `torchglass0-7`: the fire 5.7 dB lower, shorter, never at the same moment; the pane cracks across and five or six small pieces fall one by one.
- `torchwood0-7`: the fire as above; a broad dry knock, and under it the timber of a struck door shudders (under 900 Hz, no even beat).
- `sword-horn`, takes 10-13 of `real.py` (`sword_scrape`): the hard contact stays; after it only bones rubbed on each other and metal over a skull, above 700 Hz, in catches that never come evenly. Her second verdict: squeak and bonk are gone, but sharper than the kept nine. Above 2 kHz takes 10, 11 are now 3 dB lower, 12, 13 5 dB, and they are in the game as `sword-horn9-12`.
- Her smaller wishes: `crowhit4-7`, four more in which dry stalks snap one after the other and sacking swings after; `thornglass` 6 dB duller above 1.3 kHz in its first .03 s, else the same takes.

### Sixth batch: glass, oak and straw, per weapon

Eight takes of each weapon on each material (`fight/weapon/<weapon><glass|wood|straw>0-7`), file number = take. Before, straw and oak shared one set, and every weapon sounded alike on Our Lady. No tail from elsewhere, no room, nothing that rings: what held a line in the recording is taken out.

| on | dagger | torch | sword | Thorn-iron |
|---|---|---|---|---|
| glass (Lady, Hand) | a hard tick on a thick pane, one grain falls | bounces off, dull, the pane shivers, sparks | cracks away from the blow, slips, one piece lands | the whole thickness goes, low, and lies down in three lumps |
| oak (Wheels, Last Door) | a finger deep, short and tight | broad knock, no edge, sparks | bites across the grain, the plank answers, a splinter | an axe in a door at half speed, the beam splits after it |
| straw (Scythecrow) | a dry crisp rip | a bale gives, nothing knocks, sparks | a rope parts, straw shears, a pole far inside | soft weight, everything tears, a rod breaks |

Where they lie (centre of the sound, Hz; it was one take each before, Thorn-iron on wood 1,859, as high as the torch):

| on | dagger | torch | sword | Thorn-iron |
|---|---|---|---|---|
| glass | 1,650-2,530 | 690-790 | 1,000-2,560 | 500-1,400 |
| oak | 1,200-2,000 | 650-1,170 | 1,000-1,800 | 320-480 |
| straw | 2,160-3,050 | 600-960 | 1,110-1,880 | 630-980 |

With it:

- `crow/crowhit0-5` (he is shaken on his pole: straw, sacking) and `wheel/oak0-3` (a relic or a stone on a wooden foe), all new.
- `dagger-horn9-12`, `sword-horn9-12`, `thorn-horn8-11`: the blade runs along dense bone (metal drawn over a real skull) instead of knocking. `thorn-hide9-12`: the iron catches, drags, and the hide tears twice within a tenth of a second.
- The old wood sets were good on bone: the Frozen Dead keep them, unchanged, as `<weapon>bone0-5`. The old glass lies in `fight/weapon/old/`.

What she was asked: whether torch on glass and torch on oak are far enough apart (they lie closest to each other); whether the second tear of `thorn-hide` is one gesture (take `thorn-hide10` peaks on the second); whether `sword-horn11` squeaks (a band near 1 kHz); whether the weapon on the Lady is right beside her own crack, or too much.

To redo (done, but for "After that"):

- Club-tail: NO moans. A large animal snorting, forcing air through its nostrils, chewing, coughing, expelling breath under effort; rough, irregular, without tone. The footfalls and plates carry the size, the voice only has to be alive. Its death: failing breath.
- Fire head: a rough interrupted gargle, never a sustained buzz. Its death: the dying throat APART from the collapse, air escaping first, then the weight lands. In the mix the death at 16-20 s is all impact and crackle: the throat must carry the moment.
- Last breath: progressively weaker, wetter, less controlled, ending in escaping air. No answering call.

After that:

- (Done, fourth batch.) The Tyrant's old pain, effort, breath and death sound like compressed air and explosions beside the new throat (pain worst; the death "collapsing ground"). From the same throat recordings: short involuntary grunts, strained inhalations, failing breaths.
- Her next three: (1) blade penetration and withdrawal, sword, dagger and Thorn-iron into flesh, hide and armour (done, fifth batch); (2) window glass, oak and straw impacts, different per weapon (done, sixth batch; the torch to be heard again); (3) the hero's roll and equipment: no recurring bright jingle, ground contact by place, heavy cloth, leather, restrained hardware (done, seventh batch).

## Waiting for her ears (2027-01-02)

Clips in the media folder. A set goes into the game when its name is taken out of `HELD` in `js/unheard.js`; nothing else is needed (the five last rows also need the line of Agent 190 that is named under the table).

Cut again after her ninth round:

| clips | what is new in them | `HELD` name |
|---|---|---|
| `hermit4-feet-in-water-takes` (0.30 is the one she kept; 1.30 to 8.30 are new), `hermit4-he-walks-through-wet-sand`, `hermit4-the-whole-fight-in-three-phases` (51-55, 58.80-62) | eight different feet out of `crab-feet-in-water` 01: is the slap gone, and is none a repeat? Drag and claw are untouched | `hermit` |
| `slow2-takes-water` (edge 0.30-8.33, under the boards 11.58-19.30), `slow2-the-watchers-house-water-under-it-masks-on-cords` | no gloop that gives the recording away | `slow-water` |
| `slow2-takes-wading`, `slow2-through-the-lanes-between-the-reeds` (wading 2-13, 26-34) | the approved earth boot with the water 8 dB under it: a boot, no mouth clicks? | `slow-steps` |
| `west2-city-road-turf-the-ark-the-creek-the-boat` (Ark 16-27, creek 40-46), `west2-takes-ark-cloth-boat-reeds-trickle` (the six checks 0.30-3.49), `west2-takes-steps-turf-then-creek` | single short checks of timber with silence between; the turf boot lands first, the spray after it | `west-road` |
| `south2-caravan-road-kiln-dyers-cloth-clay-pit` (mud 33-42, clay 44-49), `south2-takes-cloth-drips-pit`, `south2-takes-steps-dry-mud-then-clay` | weight under the mud, the loose edge 4 dB less and often none; the clay a press, not a spray | `south-road` |
| `gold2-harvest-road-chalk-sun-floor-mill-corn` (straw 9-16 and 42-48, corn from 18), `gold2-takes-sails-corn` (corn 4.83-11.43), `gold2-takes-steps-chalk-then-straw` (straw from 7.48) | separate waves of corn with quiet between them: still rain? Straw: a dry landing and a soft brush | `long-gold` |
| `north2-lantern-road-gravel-wood-ring-lamp-logs-firs` (gravel 1-9, logs 38-52), `north2-takes-firs-slides-ticks-rope-stack-lamp` (firs 0.30-16), `north2-takes-steps-gravel-bark-bark-run-logs` | every log its own contact; one long quiet passage of firs | `north-road` |
| `crane2-onto-the-boards-over-the-shaft-and-off-again`, `crane2-takes-rope` (0.30, 0.85, 1.71, 2.60) | four single catches of the rope, 20 s and more apart; no drops | `crane-house` |
| `thief2-a-pack-comes-pinches-runs-and-goes` (feet 0.50-8, the one knock 22.5), `thief2-takes-tapping-knock-feet-in-water-creak-air-shut`, `thief2-takes-rocks-blade-on-shell-cracks-falls` | fewer and softer feet: still castanets? One hard shell contact for the warning, one crack | `palm-thieves` |
| `diver2-rises-blocks-pushes-his-shell-breaks-he-falls` (wading 7-11, push 21, break 26.3), `diver2-takes-rise-surfaces-water-runs-out-breath`, `diver2-takes-rim-block-break-pieces` (break 10.84, 11.94, 13.21), `diver2-takes-blade-air-runs-into-man-wades-falls` | new air, new wading, a break that is a fracture and then pieces; the slimy film is gone and his foot is softer and lower | `shell-divers` |
| `falls2-white-falls-from-the-path-to-the-edge-and-away` (edge 27-40), `falls2-white-falls-the-three-loops-alone` (far, at the lip, near; 12 s apart) | real great falls: is the mass there, and has the engine gone? | `white-falls` |

The fifth set, heard by nobody:

| clips | what to listen for | `HELD` name |
|---|---|---|
| `mason1-takes-work-ground-third-blow`, `mason1-takes-crack-carve-break`, `mason1-takes-drag-stuck-lashing` (the lashing 10.48-12.67 is the weakest), `mason1-at-work-the-blows-the-guardian-breaks-he-falls` (work 0.8-7, blows 13.3 and 14.8, the third 16.7, the guardian breaks 38.5) | do three blows at work differ? Is the third the heaviest? | `mason` |
| `hunter1-takes-leaf-slow-leaf-turned-fern`, `hunter1-takes-through-fern-cut-chaff`, `hunter1-takes-throw-thrust-sticks-pulled-out`, `hunter1-one-leaf-the-spear-the-thrusts-his-fern-cut` (the leaf 2 and 30, spears 6, 32.5, 34.2, thrusts 14.4-16.2) | is ONE leaf heard? It is his only warning | `night-hunter` |
| `watch1-takes-he-gets-up-water-runs-the-hook` (hook from 17.75), `watch1-three-get-up-the-hook-over-stone-they-lie-down-again` (rise 1.5-3, hook 12.5 and 16) | does the crowbar pass for the spike, or shall it stay out? | `watchmen` |
| `wings1-takes-the-rattle`, `wings1-takes-jump-beat-pass`, `wings1-takes-breaks-pane-crawls`, `wings1-jumps-over-still-water-the-rattle-the-dart-wings-break` (darts 11, 14.5, 23.5, 30) | the rattle grows quicker without a motor and without climbing | `glass-wings` |
| `mantis1-takes-reeds-joint-clicks`, `mantis1-takes-the-beating-leaves`, `mantis1-takes-arm-cut-stalk-hits`, `mantis1-takes-steps-landing-stamp-arm-in-water`, `mantis1-she-sways-it-stops-one-click-the-cut-the-leaf-fall` (the rustle stops at 10.5, 18.5, 35, 42) | does the silence warn? Are her feet water and not plops? | `mantis` |

Cut from sources she has NOT heard yet (2 January 2027). They are the sound engineer's first choices, measured and looked at, not heard: if she picks other files or seconds from the folders, they are cut again.

| clips | what to listen for | `HELD` name |
|---|---|---|
| `rows1-takes-linen-tick-flutter-net-floats-keel` (linen 0.30-3.05, moving cloth 4.30-7.12, net 9.07-11.56, floats 13.03-16.36, keel 17.64-21.28), `rows1-past-the-hung-nets-then-the-keels` (nets to 20, keels from 22) | linen, or a flag? Floats: wood, or a tinkle? Does a keel hold a note like a drum? | `slow-rows` |
| `rows1-takes-steps-plank-way`, `rows1-linen-on-the-poles-then-the-plank-way-over-the-lake` (linen to 20, plank way 22-34 and 38-48) | boards over shallow water, and another floor than the Watcher's House? | `slow-rows` |
| `house1-takes-plumb-line-mask-seat` (plumb line 0.30-3.60, masks 4.85-7.70, seat 9.05-13.54), `house1-the-watchers-house-plumb-line-masks-seat` (plumb line 9, 27, 41.5, 55.6; masks 14.5, 34, 46; seat 20.5, 52) | does the first creak of the seat (takes, 9.05) roll like a ratchet? Does a click or a mask hold a note? | `house-small` |

The five of the fifth set are not hooked up: one path each in files of Agent 190. `fight-mason.js`: `./mason-own-snd.js`; `fight-hunter.js`: `./hunter-own-snd.js`; `roam-watchman.js`: `./watchman-own-snd.js`; `roam-glasswing.js`: `./glasswing-own-snd.js`; `fight-mantis.js`: `./mantis-own-snd.js`, each in the place of the same name without `own-`. While held they play exactly the borrowed sounds of today.

In the `*-takes` clips every take is equally loud; how loud it is in the town the others say. Those of the town have his boots on stone in them to measure by and are 8 dB louder than the page. Released since: `slow-reeds`, `slow-house`, `smithy`, `fern-falls`, `stones-wet` (ninth round), `town-water`, `town-work`, `town-wind`, `town-gulls` (eighth round), `fordcrabs`, `ape-arms`, `town-lift`, `foreman-chain`, `quarryking`, `rope-drag-third`.

Second hand-over of sources: the 19 folders `town-*`, 9 `crab-*`, 2 `shell-*`, 12 `hermit-*` have been heard (sixth round). Not heard yet: at the end of `foreman-chain-again` files 04 to 06 and at the end of `rope-hook-again` files 04 and 05. Asked of her first: is `foreman-chain-again` 04 a chain to the ear.

New and uncut (third hand-over, 2 January 2027): 48 folders, 196 clips, 64 minutes: 5 `smithy-*`, 5 `crane-*`, 4 `gold-*` (East road), 9 `north-*` (North road), 9 `thief-*`, 13 `diver-*`, `hermit-drag-again`, `foreman-chain-third`, `ape-grunt`. Seconds in the notes of a LIST.md count from the start of the whole recording, not of the file (the column "of the recording" says where the file begins). Asked of her first:

Fourth hand-over, nobody has heard them: nine folders `slow-*`, 38 clips, for the Slow Water. Asked of her first: does any of `slow-reeds-wind` hiss like rain, and does any insect of `slow-insects` hold a note she minds? If all do, `green-insects` 03, which she passed, could be taken thinner.

- `ape-grunt`: no free recording of a grown primate was found, for the third time. 01 and 02 are a cow and a porcupine, 03 to 06 are men. Is any of them good enough, or do the apes stay at two hoots?
- `foreman-chain-third`: no free recording of a chain under load was found in the fourth search. 01 is the nearest. `foreman-chain-again` 04 to 06 still wait for her too. If none will do: may 03 (a weight over gritty concrete) lie under the links she chose in `foreman-chain-again` 02?
- `hermit-drag-again`: is 01 clearly another thing than the Quarry King's slab (`king-block-drag-again` 01)?
- `diver-bubbles` 01: does any burst sing? `smithy-bellows` 01: is there a note in the strokes (a faint line near 775 Hz)?
- `gold-chalk-steps`: no recording names chalk. Does 01 (hard dry earth) pass for it?

## Waiting for the listener's choice of a source (2 January 2027, second half)

The third and fourth hand-over (`smithy-*`, `crane-*`, `gold-*`, `north-*`, `thief-*`, `diver-*`, `slow-*`, `west-*`, `south-*`) have been chosen from and cut: her tables stand under "Her eighth round". The questions below about them are answered there. The fifth (`falls-*`, `mason-*`, `hunter-*`, `watchman-*`, `wing-*`, `mantis-*`) was chosen in her ninth round and is cut. Open: what she still misses, the Sun Cat, the sixth hand-over and the four folders of the rows, next. Nothing of the cat or the sloth is cut before her verdict.

**The rows on the Slow Water (Agent 189, 2 January 2027): 4 folders, 21 clips, nobody has heard them. A first cut out of my first choices is held (`slow-rows`, clips `rows1-*`); hers goes before it.** What we ask of her there:

- `rows-linen`: nobody has recorded strips of linen on a rope; these are flags and cloths. Is there a dry small tick in any of them, without the whip of a flag?
- `rows-nets`: a dry net that shifts, and something wooden and small for the floats. Do the beads or the blinds say "wood", or do they tinkle?
- `rows-boards`: hollow boards over shallow water. Are they another floor than `slow_planks` and `crane-planks`, or may those serve?
- `rows-keels`: a faint hollow knock. Does any hold a note like a drum?

**The Sun Cat (2 January 2027): 11 folders `suncat-*`, 64 clips, nobody has heard them, nothing is cut.** What we ask of her there:

- `suncat-cough` FIRST: do two grunts of the lion in 01 (4.12 and 4.74 s), brought closer together, say "a cat coughs over there", or "a lion ends its roar"? Is the donkey in 02 a donkey, or only a rough throat? May the saw of 03, far slowed down, lie under it as the rasp?
- `suncat-cough` 05 and 06: does one of these strokes from afar do by itself? (The real jaguar under CC BY stays out: CC0 only. So the cough is built from 01 if she says yes.)
- `suncat-breath`: 01 is a house cat. Slowed down by a third, a large animal asleep, or a man?
- `suncat-leap` 01, a lynx, and `suncat-hiss` 01, a tiger, are real wild cats. Is there any roar in the tiger?
- `suncat-foot`: paws or pillow? How little of it is enough?
- `suncat-claws`: for the climb on the stone, is 04 (stone on rock) a claw, or a tool?

**The sixth hand-over (2 January 2027): 22 folders, 106 clips, nobody has heard them, nothing is cut but a held first choice out of the three `watcher-*` (`house-small`, clips `house1-*`).** `sloth-*` (ten: the Moss Sloth), `watcher-*` (three: the Watcher's House), `wing-rattle-2`, `under-*` (eight: the Black Breath under the ground). What each is for: [GREEN-SOUNDS.md](GREEN-SOUNDS.md). What we ask of her there:

- `sloth-breath`: 01, 03 are dogs and 05 is a man. Slowed down by a third, is it an animal of tons, or still a dog, a man? Is 04, a dying cow, the better one although insects are in it?
- `sloth-groan`: an old slow thing that is made to get up. Is 01 (a bison) that, or is it a roar?
- `sloth-hit`: would she lay the brush of `sloth-hair` 01 before the blow of 01, or is the blow enough?
- `wing-rattle-2` 01 is a real insect that snaps its wings. Does it take the place of everything in `wing-rattle`?
- `watcher-masks` 01 and `watcher-plumb` 01: which single knocks hold a note?
- `under-breath` 01: the blow of air at 3.3 s. Is a train heard in it, or in `under-far` 02? Does it need the cloth of 02 before it as a front?
- `under-draught`: does any of it whistle or hum on a note? It is the sound that has to be missed when it stops.
- `under-drips`: nearly every drop climbs, and that is the note she heard. Is 01 free of it?
- `under-glass-steps` 01: does the wet sole squeak?

New and uncut (fourth hand-over, 2 January 2027): 16 folders, 61 clips: 7 `west-*` (the City Road) and 9 `south-*` (the Caravan Road). What we ask of her there:

- `south-dry-mud-steps`: no recording names cracked mud. Does dirt with grit (01, 02) pass for plates that break, with a little of 05 on top?
- `south-clay-steps`: is the slip in 01 (8.0 to 10.5 s) clay, or only wet earth?
- `west-ark-timbers`: which strains of 01 and 03 are heavy timber on land, without the sea under it?
- `south-well-drains` and `south-pit-drip`: where does a drop begin to sing?
- `west-creek-wade` 01 lies in `diver-wades` too: who gets it, the hero or the Shell divers?
- `hermit-drag-again` is only wanted if the Hermit's drag (`hermit1-he-walks-over-slabs-then-through-wet-sand`) is still the Quarry King's stone to her.

Nothing of this is in the game. Folders in the media folder under `sources/`, one table each in [SOUND-SOURCES.md](SOUND-SOURCES.md): `glade-fall` (the waterfall in the fern glade); `green-air`, `green-insects`, `green-ferns`, `green-calls`, `green-stream`, `green-sea-above`, `green-sea-beach`, `green-litter-steps`, `green-mud-steps` (the open country, plan: [GREEN-SOUNDS.md](GREEN-SOUNDS.md)); `twin-pass`, `twin-start`, `twin-runout`, `twin-flesh`, `twin-fire` and the five of Ruinwheel's haul and Vesper Halo's point (the twin blades, plan: [TWINBLADE-SOUNDS.md](TWINBLADE-SOUNDS.md)). Asked for each: which file, and which seconds.

## Do not touch (she says these are good)

Cinder Maw and Severance shots; all the Bellwraith's bronze (strike, clapper, decay, dents, fallen bell); Thorn-iron; Frozen Dead; the Last Door's body impacts; serpent body landing, sliding, steam; the Wheels' skid, breakup, `crash0`, `hit1` (the held line there is real material: do not remove everything that briefly holds a frequency, only what Astra named); Scythecrow cloth and scythe pass; Hand finger taps and main smash; stalker water sounds; Tyrant and Club-tail footfalls and plates; every place's ambience bed (shrine, choir, burning field, ossuary, glassworks, Court, the new Lost Shore surf); chest latch, lid, coins; all of Juno's additions; the town's rain level.
