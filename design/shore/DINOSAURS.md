# The five dinosaurs of the Lost Shore: fight design

For the animators and the rules builder (js/roam*.js). **Every number here is a proposal for the owner.** Nothing has been played yet. Numbers marked *code* already exist in the game and are only quoted.

Pictures: `design/approved/shore/`. The names Carrion runner, Surf stalker, Cliff flyer, the Tyrant and the Club-tail are working names.

## 1. What everything is measured against

| The hero (*code*) | |
|---|---|
| Size, health | 1.98 m, 100 health |
| Run, sprint, most while attacking | 4.6 / 7.5 / 4.6 m/s |
| Roll | 3.1 m in 0.44 s, unhurt for the first 0.42 s, again after 0.75 s |
| After a wound | nothing else hurts him for 1.15 s |
| Longsword | 31–42, a blow about every 0.43 s, reach 2.15 m to the enemy's surface |
| Critical | 12% of blows, 34% on an enemy that lies `open`; 1.8 times the damage |
| Cinder Maw | 84–98 up to 2 m, falling to 27–31 at 6 m, a fan of 72°, costs him 5 health, reloads in 1.35 s |
| Mjolnir | 38–48 a swing, 70–86 the third, 52–62 thrown; at full charge double, and lightning leaps to 5 more for 26–34 |
| Two daggers | 14–19 a cut; the chain grows from 1.2 to 1.55 times; every fourth link goes all round and cuts twice, later three times |

**What the picture shows.** With the shrine's camera and a 16:9 screen he sees about 10 m to each side, 11.5 m up the screen and only 5.4 m down it. So:
- Animals notice him at 7–10 m. He should see them living before they see him.
- Nothing begins a blow from outside the picture. An animal below the lower edge first comes to within 5 m.

**Rules for all five**
1. Every blow has a tell of at least 0.60 s (0.80 s for everything that hurts badly). In the last part of it, `lock`, the place no longer changes.
2. Two blows of one pack reach him together (within 0.30 s, one roll answers all) or at least 0.80 s apart. Never in between.
3. No grabs in packs: being held while others bite is not fair.
4. The animals always know where he is, also on the Tyrant's blind side.
5. A fight he stays in never heals them. If he leaves, they give up, go home and are whole again when they rest.
6. Nothing stays on the ground longer than 1.5 s except footprints. Blood is dark and little.

**How to read the move tables.** *Times* are wind (the whole tell, lock included) / lock / strike / rest, in seconds. In the rest the animal is `open`. *Shapes* are metres from the animal's middle on the ground at the moment of the hit, its own lunge included; a lane ends where its nose ends. Angles are radians to either side of straight ahead. `push` is the `big` of `F.wound`. "Parry" means the cross-parry turns it; all else is `guard:false`.

## 2. The one table

Creature-level numbers stand only here, so that they can be tuned in one place.

| | Carrion runner | Surf stalker | Cliff flyer | The Tyrant | The Club-tail |
|---|---|---|---|---|---|
| id | `runner` | `stalker` | `flyer` | `tyrant` | `clubtail` |
| Length, height (m) | 2.85, back 1.03, head up 1.65 | 6.4, back 1.5, sail 2.2 walking, 1.35 pressed flat with the sail down | 3.2 beak to trailing toes, crest 1.8 on all fours, 2.0 perched, 2.3 rearing, wings 6.35 across | 11, back 4.6 | 8, back 2.6, spikes 3.0, club 1.0 thick |
| Next to the hero | head near his shoulder | back at his chest, sail over his head | eye to eye | he reaches its knee | back above his head |
| Body for blows: r, h (m) | 0.42, 1.43 | 0.80, 1.55, two of them (`one`): 1.1 ahead and 0.4 behind its middle | 0.55, 1.75 | see its zones | see its zones |
| Health | 28 | 170 | 62 | 2800 | 1800 |
| Walk, chase (m/s) | 1.6, 7.0 | 2.2, 3.4 on sand, 5.5 in water | 2.6 on foot, 8 in the air | 3.4, charge 11 | 1.6, shove 7 |
| Turn (rad/s) | 7 | 2.4, on dry sand 1.6 | 4 | 1.7 left, 0.9 right | 1.1 |
| Notices him at (m) | 9 | 8 | 10 | 8 asleep, 11 awake | 7 (warns only) |
| Leash from home (m) | 24 | 12 from the waterline | 26 | 26 | 16 |
| Gives up after (s beyond it) | 3.5 | 2 | 3 | 5 | 2.5 |
| In a pack | 4–12 | 3–5 | 4–6 | alone | alone |
| Blows at once | 3 (2 if the pack is 4 or fewer) | 1, 2 from five alive | 1 from the air and 1 on foot | – | – |
| Between two attacks of the pack (s) | 1.1–1.6 | 1.4–2.0 | 1.2–1.8 | 1.3, below half 0.9 | 1.6, below 40% 1.1 |
| Kind for the code | `light:true` | `small:true` | `light:true` | boss (neither) | boss (neither) |

**Size and reach.** The first three columns are the real bodies, measured. How big an animal stands is set in one place, `SIZE` in `game/vista/assets/shore/foes/body.js`: runner 1.3, flyer 1.25, stalker 1.1. The shapes in sections 3 to 5 are **already in the metres of these bodies**: do not multiply them again. If `SIZE` changes, multiply lengths by new / present; for the surge and the dive only the part up to the nose changes, not the way they run. Damage, health, times and speeds never follow the size.

| Follows `SIZE` | First written | For the body as it is |
|---|---|---|
| Runner, nip | from 2.2; 0.4–1.9 | from 2.9; 0.5–2.5 |
| Runner, leap | spot r 0.8 | spot r 1.0; still begins at 3–5, for the jump takes as long as before |
| Stalker, side snap | from 3.8; 1.2–3.8 | from 4.4; 1.4–4.4 |
| Stalker, surge | from 4–7; lane 7.5, half 0.7 | from 4.6–7.6; lane 8.1 (4.8 run + 3.3 to the nose), half 0.8 |
| Stalker, tail slap | from 3.4; 1.0–3.4 | from 3.9; 1.2–3.9 |
| Flyer, dive | lane 11, half 0.9 | lane 11.6 (10.1 flown + 1.5 to the beak), half 1.1 |
| Flyer, beak stab | from 2.6; 0.5–2.7, half 0.3 | from 3.2; 0.6–3.4, half 0.4 |
| Flyer, wing blow | within 2; 0–2.6 | within 2.5; 0–3.3 |

All angles stay. These are worked out from the bodies and have not been played.

**Why these healths** (worked out from the real damage, criticals included)

| Blows until dead | Runner 28 | Flyer 62 | Stalker 170 |
|---|---|---|---|
| Longsword | always 1 | 2 (8% of them 1) | 4 or 5 |
| Cinder Maw | 1, everybody in the fan up to 5 m; at 6 m about one in eight lives | 1 up to 3 m, 1 or 2 at 4 m, 2 or 3 at 6 m | 2 up to 2 m, 3 at 4 m, 5 or 6 at 6 m |
| Mjolnir, uncharged | 1; thrown, a whole line of them | 2; thrown, mostly 2 | 3 or 4 |
| Mjolnir, full charge | 1, and the lightning kills most of those it leaps to | 1 | 2 or 3 |
| Two daggers | 2 cuts; the first all-round flourish clears those beside him | the 3rd or 4th link | the 6th or 7th link |
| Thorn-iron | 1 | 1 | 3, sometimes 2 |

Expected time for a swarm of twelve with the longsword: 15–20 s. Four flyers: about 40 s. Three stalkers: about 50 s. These are estimates to be measured in the game.

**Hit force.** `light:true` puts runner and flyer on the skeletons' table. By the ordinary table a runner killed by one blow flies 18–20 m and leaves the picture; on the light one the longsword throws it about 7 m, the Maw 9–10 m.
- A thrown runner that hits another runner takes 14 from it (half its health). The skeletons have 20.
- A stalker struck by the longsword is driven back 0.7–1.7 m. A critical, the thorn-iron or the Maw close by throws it 3–10 m; it lies 1.2 s, belly up and open.
- The two lone beasts are never moved.

**Freezing, Fate, relics**

| | Runner, flyer | Stalker | Tyrant, Club-tail |
|---|---|---|---|
| The Still Heart | 3 s; any blow shatters it | 3 s; shatters if the blow kills it | 1 s, thaws, what it was about to do is off |
| Fate's 12% | consumed by pale fire | the same | **counts as a boss: no execution, that blow does double** |
| The Stomp | dead | dead | takes the damage, reels 1.1–1.6 s |
| Hanged Man's Hand | held; dies of a blow | held | head held down 4 s, open |

A flyer frozen in the air falls straight down and breaks on the sand: the fall is a blow.

## 3. Carrion runner

**Size.** Its reaches scale with `SIZE.runner` (1.3; section 2).

**Role.** The crowd to mow through. The only one where the joy is numbers: one blow, one body in the air. The danger is standing still.

**Before it notices him.** They feed on a rib cage. Four to six tear at it with their feet braced, two squabble over a strip, one always stands with its head up. That one swings round every 3–5 s. Small packs drink, scratch or sleep curled up.

**Noticing.** The one on guard freezes and stares (0.5 s), gives one hoarse bark, and all heads come up red. Then they run, 0.1–0.4 s apart. If one is struck, all know.

| Move, begins when he is | Tell | Times | Shape | Damage, push | Answer |
|---|---|---|---|---|---|
| **Nip**, up to 2.9 m | belly to the sand, neck drawn back in an S, jaws open | 0.60 / 0.18 / 0.10 / 0.70 | sector 0.5–2.5, ±0.35 | 5, 0.25 | step aside, roll, parry, or simply strike first |
| **Leap**, 3–5 m | sits back on its haunches, tail straight up, hind claws kick sand backwards | 0.75 / 0.25 / 0.40 / 0.80 | spot r 1.0, where he stood at the lock | 8, 0.5 | walk out of it: it lands, stumbles and slides on 1 m |

A nip works like the skeletons' claws (`grazes`, *code*): in the middle of his own blow it costs blood and does not stop him; nothing else grazes him for 0.7 s. Standing still among them without doing anything kills him in about 25 s.

**The pack.**
- Up to 3 attack in one wave, from different sides, all within 0.30 s. At most one of a wave leaps.
- Up to 4 more stand at 2.2–3.2 m, bobbing, and take the next wave. The rest run round at 4.5–6 m, change direction, and jump over the bones.
- A gap of at least 1.1 rad always stays open somewhere. He can push through them; a roll goes through all.
- When one dies, those within 2.5 m flinch back a step (0.4 s). That is the moment for the next blow. They never flee.
- One blow at any point of the tell ends the attack, because it ends the runner.

**Death.** Thrown limp along the swing, tail whipping after, tumbles, slides, lies 8–12 s, then sinks into the sand. Three landing poses.

**Clips** (name, L = loop or 1 = one-shot, seconds; the same in all five lists)

| Clip | Clip | Clip |
|---|---|---|
| `idle` L 3.0 | `walk` L 0.8 | `leap_wind` 1 0.75 |
| `feed` L 4.0 | `run` L 0.42 | `leap` 1 0.40 |
| `feed_tug` L 2.4 | `circle` L 0.5 (sideways, bobbing) | `leap_rest` 1 0.80 |
| `squabble` 1 2.0 | `hop_back` 1 0.35 | `flinch` 1 0.40 |
| `guard` L 4.0 | `nip_wind` 1 0.60 | `reel` 1 0.60 (daggers) |
| `sleep` L 4.0 | `nip` 1 0.10 | `thrown` L 0.6 |
| `notice` 1 0.5 | `nip_rest` 1 0.70 | `land_a` `land_b` `land_c` 1 0.7 |
| `call` 1 0.8 | `turn_l` `turn_r` 1 0.25 | `held` L 1.2 |

**Sounds** (`runner-…`): wet tearing and gristle, bone knocked on bone, throat clicks (3), hoarse bark (3), hiss of the nip, claws on sand, claws scraping before a leap, yelp cut short (4), body on sand (3). One bark at a time, however many they are.

## 4. Surf stalker

**Size.** Its reaches scale with `SIZE.stalker` (1.1; section 2).

**Role.** The fight about ground. In the water they are fast and strike from cover; on dry sand they are slow and clumsy. He decides where it happens.

**Before it notices him.** Two lie in the shallows with only eyes, nostrils and sail above water. One wades, one lies on the wet sand with its jaws open. Now and then a sail sinks without a ring.

**Noticing.** The sails turn toward him, all together, and go under. A V of water runs at the shore. They rise at the waterline with water pouring off (0.9 s) and hiss.

| Move, begins when he is | Tell | Times | Shape | Damage, push | Answer |
|---|---|---|---|---|---|
| **Side snap**, up to 4.4 m, front | the whole neck swings away to one side, jaws open to the hinge, water flung off | 0.85 / 0.30 / 0.14 / 1.00 | sector 1.4–4.4, ±0.60 | 16, 0.9 | go round toward its hip, roll through; parry |
| **Surge**, 4.6–7.6 m, only with its body in water or on wet sand | presses flat, sail folds down, tail beats twice, the water before it humps up | 0.95 / 0.35 / 0.48 / 1.20 | lane 8.1 long, half 0.8, 10 m/s, turns no more | 20, 1.3 | step out of the lane; it lies stranded on dry sand |
| **Tail slap**, behind it, up to 3.9 m | the tail lifts out of the water and bends away from him, dripping | 0.80 / 0.30 / 0.22 / 0.90 | sector behind 1.2–3.9, ±1.20 | 12, 1.2 | get out of reach, or roll through toward its head |

**The pack.**
- One attacks. The others cross in the shallows 5–7 m off, half under, and change sides behind it. From five alive a second one may come, from at least 1 rad to the side.
- After a surge it turns and goes back to the water. That is when it is caught: 1.2 s open, then slow.
- Farther than 8 m from the waterline there is no surge and it turns more slowly. At 12 m it stops, hisses and walks back.
- If he stands dry and far away, they wait at the edge. They never hide longer than 6 s while he is within 10 m.
- A blow that only drives it back does not stop a snap already locked. One that throws it stops everything.

**Death.** The forelegs give way, the jaw ploughs the sand, the sail sinks to the side last. In water it rolls over and the next wave turns it. Gone after 10 s.

**Clips**

| Clip | Clip | Clip |
|---|---|---|
| `bask` L 5.0 | `turn_l` `turn_r` 1 0.7 | `slap_wind` 1 0.80 |
| `float` L 4.0 | `rise` 1 0.9 (out of the water) | `slap` 1 0.22 |
| `wade` L 1.6 | `hiss` 1 1.2 | `slap_rest` 1 0.90 |
| `swim` L 1.2 | `snap_wind_l` `_r` 1 0.85 | `shoved` 1 0.45 |
| `sink` 1 0.8 | `snap_l` `_r` 1 0.14 | `toppled` 1 1.2, `get_up` 1 0.7 |
| `walk` L 1.3 | `snap_rest` 1 1.00 | `die` 1 1.8, `die_water` 1 2.2 |
| `rush_sand` L 0.9 | `surge_wind` 1 0.95 | `held` L 1.6 |
| `notice` 1 0.8 | `surge` L 0.35, `surge_rest` 1 1.20 |  |

**Sounds** (`surf-…`): water parting (3), water running off hide, low rattle deep in the chest, long hiss, jaws meeting like a heavy door on wet wood (3), belly sliding on sand, tail on water (3), choking growl, the fall in sand and in water.

**Needs from the place.** 6–8 m of shallows no deeper than 0.4 m where the hero can walk and fight, and a wet strip about 3 m wide. In 0.4 m of water this body cannot hide: for `sink` and `float` it also needs a trough about 1 m deep, some 7 m long, farther out or beside the ford.

## 5. Cliff flyer

**Size.** Its reaches scale with `SIZE.flyer` (1.25; section 2).

**Role.** The fight about timing. The shadow on the sand is the warning. Struck once in the right moment, it never flies again.

**Before it notices him.** Two perch on the edge with wings folded like torn tents, one preens, one glides a slow circle at 3 m. Their shadows cross the sand before he sees them.

**Noticing.** A long dry scream from the one in the air. The perched ones drop off the edge, open their wings and land on all fours around him, or join the circle.

| Move, begins when he is | Tell | Times | Shape | Damage, push | Answer |
|---|---|---|---|---|---|
| **Dive**, 3.5–10 m, from the air | hangs still, screams, folds its wings; its shadow grows sharp and dark and runs up to him | 1.00 / 0.40 / 0.72 / 0.90 | lane 11.6 long, half 1.1, 14 m/s, lowest at 0.6 m above the sand | 14, 1.2 | step out of the lane, or strike as it passes: **any blow brings it down** |
| **Beak stab**, up to 3.2 m, on foot | head drawn back over the shoulders, beak closed, one forefoot lifted | 0.70 / 0.25 / 0.10 / 0.90 | lane 0.6–3.4, half 0.4 | 12, 0.5 | step aside; the beak sticks in the sand 0.6 s of the rest; parry |
| **Wing blow**, he has stood within 2.5 m for 1.2 s | rears up, both wings open wide, light shines red through the skin | 0.80 / 0.28 / 0.16 / 0.60 | sector 0–3.3, ±1.30 | 6, 2.0 | get behind it; it uses the blow to take off |

**The pack.**
- Never more than half of them (rounded up) in the air, circling him at 6.5 m, 3 m up, so that the picture shows them. One stays up 6 s at most, then dives or lands. He never has to wait for a target.
- On foot they go round him at 4–5 m, low, one forefoot after the other. One stabs at a time.
- A dive and a stab never land less than 0.80 s apart.
- A blow drives a flyer back 1–2 m and tips it over: 0.9 s on the ground, open. Struck out of the air it tumbles 4 m and lies 1.6 s.
- **At half health or less it cannot fly again.** One longsword blow is always enough for that. From then on it drags a wing and only stabs.
- In a dive it can be struck from 1.8 m height down. While circling at 3 m nothing reaches it, and it hurts nobody.

**Death.** On foot it is thrown about 5–6 m in a tangle of wings. In the air the wings go slack and it comes down spinning in at most 0.8 s. The skin settles last. Gone after 10 s.

**Clips**

| Clip | Clip | Clip |
|---|---|---|
| `perch` L 5.0 | `land` 1 0.7 | `stab_wind` 1 0.70 |
| `preen` 1 3.0 | `take_off` 1 0.6 | `stab` 1 0.10 |
| `notice` 1 0.5 | `stalk` L 1.4 (all fours) | `stab_rest` 1 0.90 |
| `scream` 1 1.0 | `stalk_side` L 1.4 | `wing_wind` 1 0.80 |
| `drop_off` 1 0.8 | `stalk_lame` L 1.5 | `wing` 1 0.16, `wing_rest` 1 0.60 |
| `glide` L 2.0 | `dive_wind` 1 1.00 | `tipped` 1 0.9 |
| `flap` L 0.7 | `dive` L 0.4 | `shot_down` 1 1.6, `get_up` 1 0.6 |
| `bank_l` `bank_r` L 1.2 | `dive_rest` 1 0.90 | `die` 1 1.4, `fall` L 0.5, `fall_land` 1 0.8, `held` L 1.2 |

**Sounds** (`flyer-…`): leather snapping open (3), slow wingbeat, wind through torn skin, long dry scream (3, it is the tell of the dive), beak clack (3), beak into sand, knuckles on sand, tearing skin, rattle of a dying breath.

## 6. The Tyrant

**Size.** Its reaches are written for a body 11 m long and scale with `SIZE.tyrant` from there.

**Role.** The great fight of the shore. It has one bad side. He wins by staying there, and by knowing when to leave it.

**Its body.** The picture shows its right side: **the right eye is the blind one.** (The owner: no spears and no chain, a regular tyrannosaur.) Standing in front of it, that is on the hero's left.
- `blind`: bearings from 0.60 to 2.40 rad to its right, up to 9 m.
- It hears and smells him there, so it never looks lost. It turns that way at 0.9 rad/s instead of 1.7. The hero running round it at 4 m makes 1.15 rad/s: closer than 5 m he can stay there, and it only catches up when he stops.
- Every blow from there counts as on an `open` enemy (34% critical).

| Zone (`one:'tyrant'`) | Middle: ahead, side (+ left) | r, h (m) | Counts |
|---|---|---|---|
| legs | 0, +1.1 and 0, −1.1 | 0.75, 2.4 | 1.0 |
| right flank | 0.8, −1.3 | 0.8, 2.4 | 1.2 |
| head, only while it is down (bite, plough, reeling) | 4.6, 0 | 0.9, 1.8 | 1.3 |
| tail root | −2.6, 0 | 0.7, 2.4 | 0.8 |

About 70 longsword blows from anywhere, about 50 on the blind flank.

**Before it notices him.** It sleeps on its left side in the clearing with the blind eye up. The eye is open and white, which looks as if it were awake. The breath moves the ferns. At 8 m, or at the first blow, it wakes: nostrils, then the good eye, then it stands up (2.4 s, no damage).

| Move, begins when he is | Tell | Times | Shape | Damage, push | Answer |
|---|---|---|---|---|---|
| **Bite**, front, up to 6.2 m | head rises and tilts so that the good eye is on him; jaw drops | 1.00 / 0.35 / 0.16 / 1.20 | sector 2.6–6.4, ±0.35 | 30, 1.2 | go to the blind side; strike the head in the rest |
| **Plough**, front, 2.2–9 m; or out from under him, 0.8 s on the blind flank | lower jaw goes down to the sand, neck stretches out, hind claws dig in | 1.20 / 0.42 / 0.45 / 1.30 | lane 9.5 long, half 1.2, a wave of sand before it | 26, 1.6 | leave the lane; it lifts its head late |
| **Stamp**, he is under it or 2.5 s on the blind flank | that leg lifts high and hangs there, sand trickles from the claws | 0.95 / 0.40 / 0.12 / 0.90 | spot r 1.5 under the foot; then a ring of sand out to 3.6 at 8 m/s, 10 damage | 28, 1.0 | leave; roll through the ring |
| **Tail**, half a second behind it or at its hips, 1.5–6.2 m | hips swing the other way, tail bends into a bow | 1.10 / 0.40 / 0.38 / 1.20 | sector behind 1.5–6.2, ±1.40 | 26, 1.7 | roll through against the swing, or be farther out |
| **Run**, front, 2.6 m and more; or now and then instead of the plough, out from under him | scrapes the ground twice, head low, snorts sand | 1.30 / 0.45 / 1.00 / 1.50 | lane 16 long, half 1.4, 11 m/s; bends after him 0.35 rad/s, **only to its left** | 34, 2.0 | leave toward its blind side |
| **Flank slam** (below half), 2 s on the blind flank | weight shifts onto the left leg, the right foot lifts and drags, the body coils to the left and leans away; then hip and shoulder are thrown to the right and the tail follows | 1.15 / 0.40 / 0.34 / 1.30 | ground marked 1.2–5.6, from 0.20 to 2.70 on its right; hurt is who is really met: chest and head from the front (0.1–0.3 s), the hip out to 2.2, the tail from behind (0.3 s) | 24, 1.5 | get in front or behind, or roll through toward the tail |
| **Roar** (once, at half) | stops whatever it does, head up | 0.70 / – / 1.50 / 0.40 | nothing hurts; sand and ferns blow away from it | 0 | free time to strike |

**Phases.**
- *Whole to half:* one move at a time.
- **What it chooses** (`choice` in `tyrant-rules.js`; the owner: "Make both moves happen"). Of the moves that reach him where he stands it takes one by weight, and one that has just been weighs little: it comes back to its full weight over 5 s (bite), 7 s (plough, slam), 9 s (stamp), 11 s (tail), 18 s (run). So the blind flank is answered by tail, plough and stamp in turn, below half by the slam as well.
- *The tail from the flank:* in the tell, until the lock, it brings its hips round to him (never more than 0.9 rad, no faster than it turns), so that he stands inside the mark; the tail swings from the other side and comes to him last. Once it has ploughed or run by him and he is behind it, the tail follows at once, if the last one is 10 s ago.
- *The plough from the flank:* it goes out from under him, turning to him by 0.5 rad at most, and only with 6 m of free ground before it (the run: 12), at most every 6 s.
- *At half:* the roar.
- *Below half:* tells 10% shorter (none under 0.85 s). It links two: bite then bite the other way (0.85 s tell), or plough then stamp. After the second it is open 0.55 s longer. The flank slam joins the answers to the blind flank; it uses it at most every 6 s.
- It never does the same move three times running, and it never waits for him because of it: once it has stood ready for 2.5 s, what came before no longer counts. After 4 blows into one rest it ends the rest early, as the Sting-Tailed Beast does.
- 20 blows without a pause of 2.5 s: it drops on one knee for 1.2 s, head down and open. Then not again for 18 s.

If a run ends in a tree or a rock it is dazed 2.0 s. The place should offer two or three such things in the lair clearing.

**Leaving.** At 26 m it stops, roars after him (the sound only) and walks home.

**Death.** 4.5 s. It takes two more steps after him, the leg does not hold, it falls on its left side, away from him. The ground shakes once. The good eye stays on him until it closes. The body stays until he leaves the place.

**Clips**

| Clip | Clip | Clip |
|---|---|---|
| `sleep` L 6.0 | `plough_wind` 1 1.20 | `slam_wind` 1 1.15 |
| `wake` 1 2.4 | `plough` 1 0.45, `plough_rest` 1 1.30 | `slam` 1 0.34, `slam_rest` 1 1.30 |
| `idle` L 4.0 | `stamp_wind_l` `_r` 1 0.95 | `roar` 1 2.6 |
| `sniff` 1 1.6 (toward the blind side) | `stamp_l` `_r` 1 0.12, `stamp_rest` 1 0.90 | `flinch` 1 0.3 (laid over) |
| `walk` L 1.8 | `tail_wind_l` `_r` 1 1.10 | `kneel` 1 1.2 |
| `turn_l` L 1.2, `turn_r` L 1.8 | `tail_l` `_r` 1 0.38, `tail_rest` 1 1.20 | `dazed` L 2.0 |
| `bite_wind` 1 1.00, `bite_again` 1 0.85 | `run_wind` 1 1.30 | `held` L 2.0 |
| `bite` 1 0.16, `bite_rest` 1 1.20 | `run` L 0.62, `run_rest` 1 1.50 | `die` 1 4.5 |

Weight: at each step the head dips and comes back 0.1 s later; the belly swings after the hips.

**Sounds** (`tyrant-…`): breath in sleep (loop), nostrils, step (4, felt more than heard), jaw hinge creaking, jaws meeting (3), claws scraping before a run, roar (2), low growl (loop) when he is on the blind side, the fall.

## 7. The Club-tail

**Size.** Its reaches are written for a body 8 m long and scale with `SIZE.clubtail` from there.

**Role.** The fortress. It does not hunt. It lets him pass, and punishes whoever strikes the wrong end. The fight is about reading the tail and getting it to miss.

**Its armour.** What counts is where the hero stands, by its bearing.

| He stands | Counts | Seen and heard |
|---|---|---|
| in front, within 1.00 rad | 0.35 | sparks and chips of horn, the blade glances off, a dull knock |
| at its side, 1.00–2.10 rad | 0.70 | chips, a little blood between the plates |
| behind, beyond 2.10 rad | 1.20 | flesh |
| anywhere, while it lies on its side | 1.50, on the belly | flesh, much blood |

Bodies for blows (`one:'clubtail'`): middle r 1.3, h 2.6; head 2.9 ahead, r 0.6, h 1.4; haunch 1.4 behind, r 1.1, h 2.4; and the club while it is stuck (r 0.6, counts 1.0). About 130 longsword blows from the front, about 38 from behind. The counts replace each other and are never multiplied.

**Before it notices him.** It grazes along the edge of the jungle or drinks at the surf, tail swinging slowly. Runners keep away from it.

**Noticing.** At 7 m it lifts its head, turns its *tail* toward him and beats the club on the sand twice (1.6 s). That is a warning. If he goes, it grazes on. It fights when he comes within 4.5 m for 2 s, or strikes it.

| Move, begins when he is | Tell | Times | Shape | Damage, push | Answer |
|---|---|---|---|---|---|
| **Low sweep**, side or behind, up to 5.5 m | the tail draws a slow bow to one side, the club ploughs a furrow | 1.00 / 0.38 / 0.36 / 1.10 | sector behind 1.8–5.6, ±2.00 | 26, 1.6 | roll through against the swing; then its rear is free |
| **Hammer**, behind it, 3.5–6 m | the tail stands up steeply, the club trembles above its back | 1.15 / 0.42 / 0.12 / 1.60 | spot r 1.1 where he stood; ring of sand out to 3.0 at 8 m/s, 10 damage | 34, 1.4 | step aside: **the club sticks in the sand**, the best opening |
| **Full circle**, he has struck 4 times from behind, or after hunkering | forefeet dig in, whole body winds up against the turn, a deep breath | 1.30 / 0.45 / 0.60 / 1.50 | ring 2.6–5.3 (so far the club reaches; less in its first fifth), once round | 30, 1.8 | out of reach, or roll through the club; afterwards it is dizzy |
| **Shove**, front, up to 6 m | head tucks down, shoulder plates rise, one forefoot scrapes | 1.00 / 0.40 / 0.52 / 1.00 | lane 7 long, half 1.3, 7 m/s | 22, 1.8 | step aside; into a rock or tree: dazed 1.8 s |
| **Drop**, close at its side, up to 2.8 m, for 1 s | leans away from him, the near legs lift, the flank spikes point at him | 0.95 / 0.35 / 0.18 / 2.00 | sector on that side 0.8–3.0, ±0.80 | 24, 1.0 | get out; it lies on its side 1.5 s, **belly free** |
| **Hunker** (below 40%) | drops flat, eyes shut, tail coiled round | 0.60 / – / 2.50 / 0 | hurts nobody; every blow counts 0.20 | 0 | let it be, breathe. 3 blows into it bring the full circle at once |

**Below 40%** the club is cracked. The low sweep comes twice, back again after 0.85 s. Hunker at most every 14 s. No other phases.

**Why the answers fit together.** Behind is where the damage is and where the tail is. The hammer and the drop are its two mistakes, and both can be asked for: by standing 4–5 m behind it, or close at its side.

15 blows from behind without a pause of 2.5 s: the hind legs give way for 1.0 s, open.

**Leaving.** It follows 16 m at a walk, beats the sand once and goes back to grazing.

**Death.** 3.6 s. The tail sinks first, then the hind legs, then it settles like a hut falling in. The club rolls half a turn. The body stays until he leaves the place.

**Clips**

| Clip | Clip | Clip |
|---|---|---|
| `graze` L 5.0 | `hammer_wind` 1 1.15 | `drop_wind_l` `_r` 1 0.95 |
| `drink` L 4.0 | `hammer` 1 0.12 | `drop_l` `_r` 1 0.18 |
| `idle` L 4.0 | `hammer_stuck` L 0.8, `hammer_free` 1 0.5 | `drop_lie` L 0.75, `drop_up` 1 0.5 |
| `warn` 1 1.6 | `circle_wind` 1 1.30 | `hunker_in` 1 0.60, `hunker` L 2.5, `hunker_out` 1 0.5 |
| `walk` L 1.7 | `circle` 1 0.60, `circle_rest` 1 1.50 | `glance` 1 0.25 (laid over) |
| `turn_l` `turn_r` L 1.4 | `shove_wind` 1 1.00 | `sag` 1 1.0, `dazed` L 1.8 |
| `sweep_wind_l` `_r` 1 1.00 | `shove` L 0.6, `shove_rest` 1 1.00 | `held` L 2.0 |
| `sweep_l` `_r` 1 0.36, `sweep_rest` 1 1.10 |  | `die` 1 3.6 |

**Sounds** (`club-…`): chewing, deep belly groan, club on sand (3, heavy and short), club dragged, air torn by the sweep (3), horn struck by steel (4, dull like wet wood, never a ringing note), plates grinding, breath held and let go, the fall.

## 8. Where they live

The hero walks from the arrival cove along the beach. The side ways are his choice. The layout is Marlow's; these are areas, no coordinates. Seven packs and three lone beasts fit the `pack`, `lone` and `chest` spots of `anchors.json`.

| Order | Area | Who | Why there | Chest |
|---|---|---|---|---|
| 1 | Arrival cove | **4 runners** on a dead fish at the far end | first blood, cannot go wrong | **1**, behind the rocks; those 4 |
| 2 | Long beach, near half | **12 runners** on the great rib cage | the owner's wish in its purest form, on open sand | |
| 3 | Temple forecourt | **4 flyers** on the gate and the statue; none on the stairs | the shadows arrive first; a wide floor to learn the dive | **2**, in the shade beside the gate; the flyers |
| 4 | Long beach, far half | **Club-tail**, grazing by the surf | seen from the stairs; can be left alone | |
| 5 | River mouth | **3 stalkers** | he has to cross the shallows | |
| 6 | Jungle pocket | **8 runners**, asleep | close quarters, trees at his back | **3**, behind a fallen trunk; those 8 |
| 7 | Headland, top | **6 flyers** | their home; little room, but no drop that kills | |
| 8 | Sea cave, at its mouth | **5 stalkers** | wet ground everywhere, the hardest pack | **4**, at the back of the cave, dry; the stalkers |
| 9 | Nesting ground | **second Club-tail** before its clutch | the great nest takes away the room behind it; here it warns at 9 m | **5**, in the arms of an old mother's bones, across the open ground behind the nests; the Club-tail |
| 10 | Lair clearing | **the Tyrant** | the end of the way | **6**, behind its bed; the Tyrant |

Together: 24 runners, 10 flyers, 8 stalkers, 2 Club-tails, 1 Tyrant.

**Rules for placing**
- Packs lie at least 24 m apart, so that no two circles of sight meet. Only the pack he wakes comes, also when leashes overlap.
- 8 m of clear sand round the big rib cage, 12 m round each lone beast.
- Chests 1 to 5 can be reached without killing everybody, but opening needs calm: not while the guards hunt him.
- Better things in 4, 5 and 6.

**Time, reckoned and not measured:** walking and looking 7 min, seven packs 5–6 min, two Club-tails 5–6 min, the Tyrant 5–7 min with a second try, chests and rests 3–4 min. Together 25–30 min; without the Club-tails about 20.

## 9. To decide or to build with care

1. **The hero has no way to get health back** (I found none in the code but starting anew). Ten fights in a row on 100 health cannot be won by most players. Proposal: when nobody has hunted him for 5 s, the blood orb slowly refills, 5 health a second. All counts above assume this. **The owner has to decide it.**
2. **Twelve runners** are more than the 4–8 the roaming rules were planned for. The bodies are no reason against them: 12 cost about 0.3 ms of a picture, 24 about 0.6 ms (1440p, Medium and High, `MODELS.md`). If the fight itself is too much, make it 8, and 4 more come running out of the jungle when half are dead.
3. **Camera.** Everything fits the shrine's view. For the Tyrant (11 m) the slightly farther view of the other giants (20 m, `BIG`) would show its head and its tail together. The owner's call; he asked for one view everywhere.
4. `light` and `small` are today the words for "no boss" in `js/frost-bind.js`. The stalker is not small, but needs that word. Lone beasts must carry neither.
5. For `light` animals the rules must do what `js/bone-hits.js` does for skeletons: a blow they live through only drives them back.
6. The Tyrant's body hides the hero when he stands under it: it needs the shared opening (`see:'foe'`).

## 10. For the owner, in ten lines

1. Five dinosaurs, five different fights. All numbers are suggestions until you have played them.
2. **Carrion runners** come in crowds of up to twelve. One sword blow kills one and throws it about seven metres.
3. **Surf stalkers** are strong in the water and clumsy on dry sand. Lure them out. Four or five blows each.
4. **Cliff flyers** dive at you; their shadow warns you. One hit with the sword and it can never fly again. The second kills.
5. **The Tyrant** is blind on its right side. Stay there and you do more damage, until it stamps or throws its flank at you.
6. **The Club-tail** leaves you alone if you leave it alone. From the front your sword hardly hurts it; from behind it does.
7. Two of its attacks go wrong if you dodge them: the club gets stuck, or it lies there with its belly free.
8. The beach starts easy with four runners and ends at the Tyrant's lair, about 25 minutes. Six chests, each with its own guards.
9. The big ones count as bosses: Fate cannot erase them, and ice holds them for only one second.
10. **We need your word on one thing:** should your health slowly come back when nothing is chasing you? Without it the beach is too long for one life.
