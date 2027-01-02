# The creatures of the mainland

One card for each, for the modeller and the fight designer. Who stands where: `BUILD.md` and `stretches.json`. Pictures: `design/approved/first-green-roster-animals.png`, `-carvers.png`, `-shells.png`; where a picture and a card differ in looks, the picture counts.

**Every health and damage number is a proposal and the owner's to decide.** They are measured against what is in the game: the hero has 100 health, the longsword does 31 to 42, a Carrion runner has 28, a Surf stalker 170, the Club-tail 1800, the Tyrant 2800. Nothing here has been played.

## Rules for all

1. **Readable from above.** The eye looks down 50 degrees from 13 m. Head, shoulders, back and shadow carry the animal. Two kinds that fight together never share an outline.
2. **Every blow is warned on the ground,** in the game's own way (`mark()`, torn earth, on water foam): it shows exactly what is hit. Shapes: lane, sector, spot, ring. Metres from the middle of the animal, angles in radians to either side.
3. **Times** are whole tell / locked part of it / strike / rest, in seconds. No tell under 0.60, none under 0.80 for 14 damage and more. In the rest the animal is open.
4. **Packs are easy and fun.** At most three blows of a pack at once, and those within 0.30 s or at least 0.80 s apart. One side always stays open. Nobody is held. One pack hunts at a time.
5. **Lone beasts are the danger,** and each can be left alone. They warn, they give up at a distance, and a fight he stays in never heals them.
6. **The three great fights have phases** and count as bosses: no execution by Fate, frozen for 1 s only, never moved by a blow.
7. **Never musical.** No tone, no beat that could be one, no voice with words.
8. Real animals with weight and breath; real recordings (CC0 or public domain).

### When they fight each other

At four borders two kinds are at war (`borders` in the data). They wake only when he is within 30 m, so nothing is decided before he comes. Their blows on each other do half damage, with the same marks on the ground. At 12 m the nearer side turns to him; the other goes on fighting. Never more than three blows of all sides together reach him at once. He gets the reward for whatever falls while he is there. Lone beasts and bosses take no part.

### The Watch

They are an order under a vow: nobody walks toward the island. Grown men and women in plain white masks made after the faces of the stone guardians. They do not speak, plead, cry or flee. They strike first, always, at whoever goes toward the water. The mask stays on, also in death. Nothing in any place shows how they live: no village, no beds, no food, no children, no graves of their own. What one sees of them is work: ropes, stone, swept floors. Their dress comes from this world's stone, shell and leaf; it copies no real people.

## Order of making

20 kinds, but only 13 bodies to sculpt and rig; the others are coats and gear on them. "Needed first" are those without which a piece cannot be played. The rest fill it up.

| | Kind | Work | Needed first for piece | Also fills |
|---|---|---|---|---|
| 1 | **Tusk hogs** (being made) | its own body | 1 | 4, 9 |
| 2 | **Barn hogs** | a coat, on Tusk hogs | 2 | – |
| 3 | **Haulers** | its own body | 3 | 1, 5 |
| 4 | **Rope men** | mask and gear, on Haulers | 3 | – |
| 5 | **The Quarry King** | its own body | 3 | – |
| 6 | **The Foreman** | its own body | 5 | – |
| 7 | **Bough apes** | its own body, on the bones of the Quarry King | 6 | 3 |
| 8 | **Shell divers** | mask and gear, on Haulers | 7 | – |
| 9 | **The Hermit** | its own body | 7 | – |
| 10 | **Ford crabs** | its own body | 10 | 1, 7 |
| 11 | **Palm thieves** | a coat, on Ford crabs | – | 1 |
| 12 | **The Mason** | mask and gear, on The Foreman | 9 | – |
| 13 | **Drowned watchmen** | a coat, on `assets/skeleton/skeleton.glb` | 10 | – |
| 14 | **The Night Hunter** | mask and gear, on Haulers | – | 5 |
| 15 | **River otters** | its own body | – | 4 |
| 16 | **Glass wings** | its own body | – | 7, 10 |
| 17 | **The Moss Sloth** | its own body | – | 4 |
| 18 | **The Sun Cat** | its own body | – | 9 |
| 19 | **The Green Mantis** | its own body | – | 10 |
| 20 | **The Plated One** | its own body | – | 10 |

After number: piece 1 can be played after 1; piece 2 can be played after 2; piece 3 can be played after 5; piece 4 can be played after 5; piece 5 can be played after 6; piece 6 can be played after 7; piece 7 can be played after 9; piece 8 can be played after 9; piece 9 can be played after 12; piece 10 can be played after 13.

## The jungle: the old animals

### Barn hogs

- **Size:** 1.5 m long, 80 cm at the shoulder. Number 2 in the order of making: a coat, on Tusk hogs.
- **Build:** The same body, lighter: grey-brown, short tusks, no crest, one ear torn. Half wild, half pig.
- **From above:** A grey-brown egg, no stripe.
- **Moves:** Trot 1.5 m/s, charge 6 m/s. Slower to turn than its wild cousin.
- **Attacks:**

| | Begins when he is | Its body tells | Times | The ground shows | Damage | His answer |
|---|---|---|---|---|---|---|
| **Charge** | 3 to 7 m | scrapes three times: the slowest warning in the game | 1.00 / 0.30 / up to 1.1 / 1.20 | a lane 7 m long, half 0.45 | 5 | step aside |

- **In a pack:** Three, and only one charges at a time. They are there to teach one thing: look at the ground, step aside, strike.
- **Health:** 24 (the owner's number). That is one blow.
- **Sound:** As the Tusk hogs, higher and shorter.
- **Where:** 3 The Nine Arches `[-284, 334]`.

### Tusk hogs

- **Size:** 1.9 m long, 95 cm at the shoulder, 45 cm wide. Number 1 in the order of making: its own body.
- **Build:** All weight in front: a wedge of a head on a thick neck, narrow hips, thin legs. Black-brown bristles, mud to the belly, scars on the flanks, pale curved tusks a hand long. The ears fold flat in a charge.
- **From above:** A dark wedge with a pale stripe from brow to tail. The stripe is the sign of where it will run.
- **Moves:** Trot 1.8 m/s, charge 8 m/s. Turns badly (2.5 rad/s), not at all in a charge. Head down when it feeds, so that the stripe lies still.
- **Attacks:**

| | Begins when he is | Its body tells | Times | The ground shows | Damage | His answer |
|---|---|---|---|---|---|---|
| **Charge** | 4 to 9 m | stops, head down, scrapes the earth twice with one forefoot | 0.75 / 0.25 / up to 1.0 / 0.90 | a lane 9 m long, half 0.5 | 8 | step aside. A hog, a trunk or a stone in its way: it lies dazed for 1.5 s and the other loses half its health |
| **Toss** | up to 1.6 m | drops the snout beside his knee, one tusk turned up | 0.60 / 0.18 / 0.12 / 0.70 | a sector 0.3 to 1.8 m, 0.5 to each side | 6 | strike first, or step past its shoulder |

- **In a pack:** They feed in a loose ring, tails moving. One looks up, snorts, and all stand. Two charge at a time, within 0.3 s, from different sides, so that one step answers both and they meet in the middle. The rest circle at 6 m. They never flee.
- **Health:** 30 (the owner's number). That is one blow of the longsword always kills.
- **Sound:** Grunts while feeding, a hard snort as the warning, hooves, a squeal cut short, two skulls meeting.
- **Where:** 6 The Strand `[-502, 1238]`; 4 The Strand `[-448, 1351]`; 4 The Fern Steps `[-270, 990]`; 8 The Lone Fig and the trodden plain `[-2120, 890]`.

### Bough apes

- **Size:** 1.6 m on the hind legs, 1.1 m on the knuckles, 2.3 m across the arms. Number 7 in the order of making: its own body, on the bones of The Quarry King.
- **Build:** Long arms, short bent legs, a deep chest; grey-brown hair, thin on the breast, a dark bare face, pale palms. Lean, not heavy. No clothes, no tools but a stone.
- **From above:** A small body between two very long arms: a wide cross on the ground. With a stone it is a dark shape with one pale dot.
- **Moves:** Knuckle run 5.5 m/s, sideways hops, climbs a trunk in a second and drops from 5 m. Never runs upright for more than three steps.
- **Attacks:**

| | Begins when he is | Its body tells | Times | The ground shows | Damage | His answer |
|---|---|---|---|---|---|---|
| **Both fists** | up to 2.2 m | rises, both arms over its head, and hangs there | 0.80 / 0.28 / 0.14 / 0.90 | a spot 1.1 m wide where he stands at the lock | 10 | walk out of it, strike while its fists are down |
| **Thrown stone** | 6 to 11 m, one of them only | sits back, turns the stone in its hand, lifts it | 1.00 / 0.35 / 0.6 in the air / 1.20 | a spot 0.7 m wide, and the shadow of the stone runs to it | 7 | keep walking; the thrower sits still and can be reached |
| **Drop** | from a tree, once, as the fight begins | leaves rain down, its shadow grows | 0.90 / 0.30 / 0.20 / 1.00 | a spot 1.2 m wide | 10 | leave the shadow |

- **In a pack:** One throws, the others stand at 3 to 5 m, slap the ground and come two at a time. When one dies, those beside it jump back 3 m: room to breathe. If only the thrower is left it climbs a tree, throws twice more and comes down.
- **Health:** 60 (the owner's number). That is two blows.
- **Sound:** A low cough, a hoot that rises as the warning, palms on stone and bark. Never a laugh.
- **Where:** 3 The Carved Road `[-382, 1471]`; 5 The Wet Cliffs and the White Falls `[-985, 750]`.

### River otters

- **Size:** 3.4 m from nose to tail, back 80 cm, head 1.4 m when it looks up. Number 15 in the order of making: its own body.
- **Build:** Long, heavy and supple, a flat head, short strong legs, webbed feet, a tail as thick as a leg. Wet it is nearly black and shines; dry it is brown and rough. A cream throat, its pattern different on each.
- **From above:** A long dark streak that is never straight. In the water a V of ripples with a dark point.
- **Moves:** In water 7 m/s, on land a bounding 4 m/s, after 10 m only 3. It turns in its own length.
- **Attacks:**

| | Begins when he is | Its body tells | Times | The ground shows | Damage | His answer |
|---|---|---|---|---|---|---|
| **Shoot out** | from water, 4 to 8 m | the water humps up in a line toward him | 0.90 / 0.30 / 0.45 / 1.10 | a lane 7.5 m long, half 0.6 | 14 | step out of the lane; it slides on its belly and lies open |
| **Snap and roll** | up to 2.4 m | the head sways back, whiskers flat, teeth bare | 0.70 / 0.24 / 0.12 / 0.80 | a sector 0.5 to 2.6 m, 0.5 to each side | 11 | go to its flank |
| **Tail** | behind it, up to 2.5 m | the tail bends away from him | 0.70 / 0.25 / 0.20 / 0.70 | a sector behind it 0.8 to 2.6 m, 1.0 to each side | 6, pushes him 2 m | roll through |

- **In a pack:** One attacks, one crosses behind it, the others swim. After a shoot-out it runs back to the water: that way is the time to strike it. Farther than 10 m from water they stop and chatter.
- **Health:** 90 (the owner's number). That is three blows.
- **Sound:** A wet snort, a chattering growl, a body leaving and entering water. The chatter stops before a shoot-out.
- **Where:** 4 The Fern Steps `[-227, 1163]`.

### The Moss Sloth

- **Size:** 5 m long, 4.5 m high when it stands up, 2.2 m wide. Number 17 in the order of making: its own body.
- **Build:** A ground sloth: hind part like a hill, a small gentle head on a long neck, arms to the ground, claws as long as a forearm. Long brown hair, and on back and shoulders real moss and small ferns. It walks on the outside of its feet.
- **From above:** Asleep: one green boulder among grey ones, and it breathes. Awake: a broad oval with two long hooks before it.
- **Moves:** Walk 1.5 m/s, never more than 3. Turns 0.8 rad/s. Everything it does begins in the hips and arrives a second later.
- **Attacks:**

| | Begins when he is | Its body tells | Times | The ground shows | Damage | His answer |
|---|---|---|---|---|---|---|
| **Mow** | front, up to 4.5 m | rises, one arm goes far out to the side, moss falls off it | 1.20 / 0.40 / 0.30 / 1.30 | a sector 1.0 to 4.8 m, 1.3 to each side; the far side is struck 0.25 s later | 28 | roll in under the arm, or stand behind it |
| **Pull down** | 2 to 6 m | both arms straight up, a long breath in | 1.40 / 0.45 / 0.16 / 1.80 | two spots 1.4 m wide, 3 m before it, side by side | 34 | go between them: the claws stay in the ground for 1.8 s, the best moment |
| **Sit** | he has stood behind it for 2 s | the hind part lifts, hair slides | 1.10 / 0.40 / 0.20 / 1.20 | a spot 2.2 m wide under its back | 24, pushes 3 m | step out |

- **Alone.** It sleeps and lets him pass; at 8 m it holds its breath, at 4.5 m or at a blow it gets up (2.5 s). Blows from behind count 1.3, on the arms 0.5. Below 40% it mows twice, the second time the other way. It follows 14 m and lies down again.
- **Health:** 1700 (the owner's number). That is about 45 blows, 35 from behind.
- **Sound:** Slow breath through a wide nose, a groan that comes up from the belly as it rises, claws through earth.
- **Where:** The Fern Steps `[-273, 1313]`.

### The Sun Cat

**Since 2 January 2027 (the owner, after playing it): a pack.** What lives in the country are the SUN CATS, a pride of 6 to 10 light ones, 1.9 m long, .95 m at the shoulder. They lie in the grass and on the Sunning Stone, get up all together and run at him at once; each crouches and springs (small damage, nothing marks the ground) and dies of one or two blows of the longsword. Numbers: `game/vista/js/roam-suncats.js`. The card below is the lone big cat, parked; it may return as an elite.

- **Size:** 3.2 m long without the tail, 1.2 m at the shoulder. Number 18 in the order of making: its own body.
- **Build:** A lean tawny cat, paler below, faint broken bars on the legs, heavy shoulders, a scarred nose, one torn ear. Starved a little: the hip bones show.
- **From above:** In the grass only a line that closes again, and its shadow. In the leap a long gold shape with the shadow beside it.
- **Moves:** Walks flat to the ground at 2 m/s, runs 9 m/s for three seconds, then has to walk.
- **Attacks:**

| | Begins when he is | Its body tells | Times | The ground shows | Damage | His answer |
|---|---|---|---|---|---|---|
| **Leap** | 6 to 10 m, from the rim of the picture | it stops, the hind part sways twice, the grass round it lies flat | 1.00 / 0.35 / 0.50 / 1.40 | a lane 9 m long, half 0.9, a spot at its end | 30 | step aside; it lands, slides, and lies open |
| **Two paws** | up to 2.6 m | ears flat, one paw lifted | 0.80 / 0.28 / 0.12, and again after 0.45 / 1.00 | a sector 0.5 to 2.8 m, 0.7 to each side; the second from the other side | 16 each | go back once, then in |
| **Turn away** | he has struck it three times | hisses, leaps back 6 m | 0.60 / 0 / 0.4 / 0 | none, it hurts nobody | 0 | follow, or breathe |

- **Alone.** It circles at 9 to 11 m, always where he is not looking, never longer than 6 s. Below half it leaps twice running. Blows while it lies open count 1.5. The hogs of the plain run from it: he can use that.
- **Health:** 1200 (the owner's number). That is about 30 blows; fast, not long.
- **Sound:** One sawing cough from far off, grass parting, the breath at the leap. No roar.
- **Where:** The Lone Fig and the trodden plain `[-2250, 870]`.

### The Quarry King

- **Size:** 3.4 m on the knuckles, 4.6 m upright, 5 m across the arms. Number 5 in the order of making: its own body.
- **Build:** A silver ape, hair white with stone dust, black bare hands and face, a back like a wall, old rope burns round one shoulder. On the rope a mason's block, 80 cm each way, 8 m of reach in the air.
- **From above:** A silver cross as wide as a house door is high, with a line from its hand to a square block. The block is what he watches.
- **Moves:** Knuckle walk 2.5 m/s, a run of 7 m/s for two seconds. He drags the block: it ploughs a pale line that shows where it will come from.
- **Attacks:**

| | Begins when he is | Its body tells | Times | The ground shows | Damage | His answer |
|---|---|---|---|---|---|---|
| **Block round** | 4 to 7 m | the rope goes tight, he leans against it, the block lifts off the ground | 1.30 / 0.45 / 0.60 / 1.20 | a ring 3.5 to 7.0 m, struck once round | 30 | inside 3.5 m nothing hits him; or roll through |
| **Block down** | 5 to 8 m | swings it once over his head | 1.20 / 0.42 / 0.16 / 1.90 | a spot 1.5 m wide, a thinner ring to 3.2 m (10) | 36 | step aside: the block sticks in the floor for 1.9 s. **The opening** |
| **Fists** | up to 3.5 m | rises, beats his chest once | 1.00 / 0.35 / 0.14 / 1.00 | two spots 1.2 m wide before him | 26 | between his arms, or behind |
| **Torn slab** | 8 m and more | puts both hands under a slab, it breaks loose | 1.30 / 0.45 / 0.50 / 1.20 | a lane 11 m long, half 1.0 | 24 | step aside; the hole stays for the fight, he walks round it |

- **Phases.** *1, whole to 65%:* block and fists, one at a time. *2, to 30%:* the rope frays at a blow into the stuck block: he holds it shorter, the ring is 2.5 to 5 m and comes twice. He throws slabs. *3, below 30%:* the rope breaks. Bare hands, the fastest part: fists, run, fists. After the run into a guardian he is dazed for 2 s. Changing phase he stands up and looks at the block; nobody is hurt. He gives up 26 m from the court and never heals.
- **Health:** 3000 (the owner's number). That is as the Tyrant and a little more; 70 to 80 blows.
- **Sound:** Breath like a bellows, a cough, the block over stone: dull, grinding, and a hum of rope in the air. One roar, when the rope breaks.
- **Where:** The Carved Road `[-345, 1430]`.

## The works: the Watch

### Haulers

- **Size:** 1.95 m, broad. Number 3 in the order of making: its own body.
- **Build:** A powerful man bent forward by years of pulling: thick neck and thighs, hands like tools, skin grey with dust. A plain white mask of shell and stone without a mouth, a skirt of dry leaf strips, legs wound with cord, a coil over one shoulder. All adults, all alike.
- **From above:** Two pale ovals, two bent backs, and between them one straight line.
- **Moves:** Together 3.5 m/s, in the run 6. They keep step. Alone one walks upright and looks for the next end of a rope.
- **Attacks:**

| | Begins when he is | Its body tells | Times | The ground shows | Damage | His answer |
|---|---|---|---|---|---|---|
| **Rope run** | 4 to 9 m, two of them | they stamp once together, the rope jumps tight | 0.90 / 0.30 / 1.0 / 1.10 | the strip between them, 4 m wide, 8 m long | 10, throws him down for 0.5 s, never holds him | roll through the rope, or strike it: one blow cuts it and both fall |
| **Shoulder** | up to 1.8 m, one alone | turns his side to him, chin down | 0.70 / 0.25 / 0.14 / 0.80 | a lane 2.2 m long, half 0.4 | 8 | step aside |

- **In a pack:** Always pairs. One pair runs, the next waits until it has passed. With the rope cut they are two slow single men for 4 s; then they pick it up again if both live.
- **Health:** 45 (the owner's number). That is two blows, half of them one; the cut rope is the easy way.
- **Sound:** Breath in step, the creak of a rope, cord on stone, a stamp. No word, no shout.
- **Where:** 2 The Turn and the Watchers' Walk `[-497, 1142]`; 2 The Carved Road `[-423, 1508]`; 8 The Carvers' Yard `[-312, 1852]`.

### Rope men

- **Size:** 1.85 m, lean. Number 4 in the order of making: mask and gear, on Haulers.
- **Build:** The same order, lighter build: long arms, ropes crossed over the chest, a belt of stone hooks. The mask has one line cut under the eyes.
- **From above:** A turning circle over a pale dot: the sling shows before the man.
- **Moves:** Walks backward at 3 m/s and keeps 7 to 10 m. He does not run away when reached.
- **Attacks:**

| | Begins when he is | Its body tells | Times | The ground shows | Damage | His answer |
|---|---|---|---|---|---|---|
| **Sling** | 6 to 11 m | the circle turns faster and tilts toward him | 0.90 / 0.30 / 0.35 in the air / 1.00 | a lane as far as he stands, half 0.35 | 7 | walk across, not away |
| **Hook** | 4 to 8 m, one of them at a time | lets out rope, the hook drags over stone | 1.10 / 0.38 / 0.25 / 1.40 | a lane 8 m long, half 0.4 | 6, and pulls him 2 m toward the thrower | step aside, or let it pull: he arrives next to a man without a weapon |

- **In a pack:** They stand in a wide arc, never behind each other. One throws, the next 0.9 s later. Close by they only push him off. With Haulers they aim where the rope will drive him.
- **Health:** 30 (the owner's number). That is one blow.
- **Sound:** Air cut by a cord, stone on stone, the hook dragging.
- **Where:** 3 The Carved Road `[-428, 1509]`.

### Shell divers

- **Size:** 1.9 m; the shell 1.3 m high and 1.1 m wide. Number 8 in the order of making: mask and gear, on Haulers.
- **Build:** The same man, wet, weed in the cords, a shell blade as long as a forearm. The shell is a giant clam's, ribbed, cream and violet inside.
- **From above:** A white fan in dark water; behind it nobody is seen until it tips forward.
- **Moves:** Wades at 3 m/s, under water 5 m/s. On land the shell slows him to 2.5 and he is never far from the sea.
- **Attacks:**

| | Begins when he is | Its body tells | Times | The ground shows | Damage | His answer |
|---|---|---|---|---|---|---|
| **Rise** | from waist-deep water, 2 to 4 m | bubbles in a ring, the edge of the shell breaks the surface | 0.85 / 0.30 / 0.20 / 1.00 | a spot 1.3 m wide | 12 | step back; then his back is open |
| **Shell push** | up to 2.5 m | sets the rim on the ground, lowers his shoulder | 0.80 / 0.28 / 0.35 / 1.10 | a lane 4 m long, half 0.7 | 8, pushes 2.5 m | step aside: he runs past |
| **Over the rim** | up to 1.9 m | the blade comes up beside the shell | 0.65 / 0.22 / 0.12 / 0.70 | a sector 0.4 to 2.0 m, 0.3 to each side | 11 | go round the shell |

- **In a pack:** The shell stops every blow from the front (1.0 to each side). One rises, one pushes, the third goes round. A blow with a heavy weapon, or the third on the same shell, breaks it: then he fights on with the blade.
- **Health:** 55, the shell apart (the owner's number). That is two blows from the side.
- **Sound:** Water running out of a shell, rim on stone, a breath taken before he goes under.
- **Where:** 3 Raftmakers' Cove `[-1388, 974]`.

### The Mason

- **Size:** 2.6 m, as broad as two. Number 12 in the order of making: mask and gear, on The Foreman.
- **Build:** A giant of the order: enormous forearms, a neck like a trunk, a collar of leaves and shells, mask cracked across and bound with cord. A stone maul, its head as large as a man's chest.
- **From above:** A wide square back with a long bar before it that ends in a pale block. When he lifts it, its shadow lies where it will fall.
- **Moves:** Walks 2 m/s with the maul dragging, never runs. Turns 1.4 rad/s, in a blow not at all.
- **Attacks:**

| | Begins when he is | Its body tells | Times | The ground shows | Damage | His answer |
|---|---|---|---|---|---|---|
| **Three blows** | 2 to 5 m | sets his foot, the maul goes up behind his shoulder, slower than one thinks | 1.10, then 0.80, then 1.20 / 0.38 / 0.16 / 0.3, 0.3, 1.90 | each a spot 1.3 m wide, one step farther on; the third breaks the floor in a ring to 3 m (12) | 26, 26, 34 | go sideways, not back. After the third the maul sticks: open 1.9 s |
| **Sweep** | behind or beside him for 1.5 s | takes the shaft short, twists his hips | 1.00 / 0.36 / 0.28 / 1.10 | a sector 0.8 to 3.8 m, 1.6 to each side | 22 | roll through against the swing |
| **Chips** | 8 m and more | strikes a stone that lies there | 1.10 / 0.40 / 0.35 / 1.20 | a sector 2 to 9 m, 0.25 to each side | 14 | step out; only where a block stands |

- **Alone.** He works and does not turn round until he is 7 m away: blow, pause, blow. His work is the warning. Below 40% the third blow comes second. Blows on his back count 1.2. He follows 16 m, then goes back to his stone.
- **Health:** 1500 (the owner's number). That is about 40 blows.
- **Sound:** Maul on rock, heavy and short, always in the same slow step; breath; grit.
- **Where:** The Sun Terraces `[-664, 2122]`.

### The Night Hunter

- **Size:** 2.0 m, slender. Number 14 in the order of making: mask and gear, on Haulers.
- **Build:** The tallest and quietest of the order. A cloak of living fern fronds from crown to knee, the mask painted dark green, a spear 2.6 m long with a stone blade.
- **From above:** A fern. One among others, a little too round, its shadow with feet.
- **Moves:** In the ferns 6 m/s without one moving. In the open 4 m/s, and he does not stay there longer than 4 s.
- **Attacks:**

| | Begins when he is | Its body tells | Times | The ground shows | Damage | His answer |
|---|---|---|---|---|---|---|
| **Spear from the ferns** | 6 to 10 m | one fern turns against the wind, the blade catches the sun | 1.00 / 0.35 / 0.25 / 1.30 | a lane 10 m long, half 0.4 | 26 | step aside; the spear stands in the ground and he has to fetch it |
| **Three thrusts** | up to 3.4 m | takes the shaft far back | 0.80 each / 0.28 / 0.10 / 1.20 | each a lane 3.6 m long, half 0.35, turned a little | 14 each | go round his front hand |
| **Change of place** | hurt, or 4 s in the open | throws up a handful of chaff | 0.60 / 0 / 0.5 / 0 | none | 0 | look for the fern that still moves |

- **Alone.** He is always in one of five ferns of the glade. Fetching the spear he is open and blows count 1.5. Below half he throws two lanes, 0.8 s apart. Cutting down a fern takes that place from him for the fight. He does not leave the glade.
- **Health:** 900 (the owner's number). That is about 24 blows, but one has to get to him.
- **Sound:** Almost nothing: a leaf drawn over a leaf, the shaft leaving his hand, the blade in earth.
- **Where:** The Carvers' Yard `[-389, 1814]`.

### The Foreman

- **Size:** 2.5 m; on the sledge his mask is 4.3 m over the ground. Sledge 5.5 x 3 m. Number 6 in the order of making: its own body.
- **Build:** Of the Mason's size but straight: a long leaf cloak, a fan of bleached wood round the mask, cords of shells on the chest, a staff as thick as an arm with a stone foot. A chain of bronze runs from his belt to the sledge. The sledge is a stone slab on beams; eight Haulers draw it on two ropes.
- **From above:** A pale rectangle with a cross standing on it, and two lines of four bent backs before it. The ropes show where it will go before it goes.
- **Moves:** The sledge 3 m/s, in the run 7 m/s, and it needs 12 m to turn. On foot he walks 2.5 m/s and never more than 9 m from the sledge.
- **Attacks:**

| | Begins when he is | Its body tells | Times | The ground shows | Damage | His answer |
|---|---|---|---|---|---|---|
| **Sledge run** | phase 1, 8 m and more | he strikes the slab with the staff, all eight lean in, both ropes jump tight | 1.50 / 0.50 / up to 2.0 / 1.60 | a lane 16 m long, half 1.8 | 34; the ropes 8 | leave the lane. Into the rock: it stops for 3 s and two Haulers fall |
| **Staff** | phase 1 beside the sledge, phases 2 and 3, up to 4 m | staff back over the shoulder, cloak opens | 1.00 / 0.36 / 0.18 / 1.10 | a sector 0.8 to 4.2 m, 1.0 to each side | 24 | in close, or roll |
| **Stone foot** | 3 to 6 m | staff straight up in both hands | 1.20 / 0.42 / 0.14 / 1.50 | a spot 1.2 m wide, a ring to 4 m (10) | 28 | step aside, roll through the ring |
| **Chain round** | phase 3 | takes the chain in both hands and leans back; the sledge turns on the spot | 1.50 / 0.50 / 0.90 / 2.00 | a ring 4 to 8 m, struck once round | 34 | inside 4 m, at his back |

- **Phases.** *1, the sledge:* he cannot be reached. Strike the eight (they do nothing but pull) or lead the sledge into the rock. With three left it stops. *2, whole to 45%:* on foot, on his chain; the Haulers that live pick up the ropes and run as pairs. *3, below 45%:* he draws the sledge himself and swings it. Two hits of the sledge on rock break the chain: he falls on his knees, open for 4 s. No new Haulers ever come. He gives up at 28 m; the sledge stays where it stood.
- **Health:** 2200, the eight 45 each (the owner's number). That is about 60 blows after the sledge.
- **Sound:** Staff on stone: one dull knock, and eight men breathe in. Beams grinding, a chain dragging. He never speaks.
- **Where:** The Carvers' Yard `[-308, 1856]`.

## The wet ground: what grew in the shells

### Drowned watchmen

- **Size:** 1.8 m, with a boat hook of 2.5 m. Number 13 in the order of making: a coat, on assets/skeleton/skeleton.glb.
- **Build:** The Frozen Dead in another coat: grey swollen skin over the bones, the rags of a city watch coat, weed, no face to speak of. They come from Rainward, not from here.
- **From above:** Dark wet shapes with one long line each.
- **Moves:** As the Frozen Dead, slower out of water. They stand up where nobody seemed to lie.
- **Attacks:**

| | Begins when he is | Its body tells | Times | The ground shows | Damage | His answer |
|---|---|---|---|---|---|---|
| **Hook** | up to 3 m | lays the hook back over the shoulder | 0.80 / 0.28 / 0.16 / 0.90 | a sector 1.0 to 3.2 m, 0.6 to each side | 12 | inside the hook it is harmless |
| **Thrust** | 2 to 4 m | lowers the shaft | 0.70 / 0.25 / 0.14 / 0.90 | a lane 4 m long, half 0.35 | 10 | step aside |

- **In a pack:** Five in one row across the steps, two strike. They do not leave their post.
- **Health:** 60 (the owner's number). That is two blows.
- **Sound:** Wet cloth, water out of a sleeve, a hook over stone. No voice.
- **Where:** 5 The Kettle Hills `[-1335, 450]`.

### Palm thieves

- **Size:** a shell 95 cm wide, 90 cm high on its legs, 1.7 m across the legs. Number 11 in the order of making: a coat, on Ford crabs.
- **Build:** A land crab, built like a coconut crab but round: blue-black shell with rust edges, cream claws of unequal size, hair on the legs, eyes on stalks.
- **From above:** A dark blue shield with ten legs round it, and two pale claws on the side it will go.
- **Moves:** Sideways, 5 m/s, stops dead. Forward only 1.5. It always shows him its flank before it runs.
- **Attacks:**

| | Begins when he is | Its body tells | Times | The ground shows | Damage | His answer |
|---|---|---|---|---|---|---|
| **Pinch** | up to 1.8 m | lifts the large claw and opens it | 0.65 / 0.20 / 0.12 / 0.80 | a sector 0.5 to 2.0 m, 0.4 to each side | 6 | strike the claw side first: the small one does nothing |
| **Scuttle** | 3 to 6 m | turns its flank to him, taps the ground three times | 0.70 / 0.24 / 0.70 / 0.90 | a lane 6 m long, half 0.7 | 7, pushes 1 m | step aside |

- **In a pack:** They close in as a half-circle open toward the sea, two strike at once. From the front the shell counts 0.6. Any blow that kills or a push throws them on their backs, legs in the air: there everything counts double, and their neighbours stumble over them.
- **Health:** 30 (the owner's number). That is one blow from the side, two from the front.
- **Sound:** Dry tapping of many legs on sand or stone, a claw closing, a shell rocking on its back. The tapping stops before a pinch.
- **Where:** 7 The Strand `[-560, 1222]`.

### Glass wings

- **Size:** body 1.8 m long, wings 2.6 m across. Number 16 in the order of making: its own body.
- **Build:** A dragonfly of the first days: blue and green bars on a thin long body, an enormous pair of green eyes, four clear wings with dark veins and one amber spot each. Legs like a basket.
- **From above:** A dark cross with a bright bar, and its shadow on the ground beside it. The shadow is what he reads.
- **Moves:** Stands in the air at 1.6 m, jumps 3 m in any direction, rests on reeds with the wings out.
- **Attacks:**

| | Begins when he is | Its body tells | Times | The ground shows | Damage | His answer |
|---|---|---|---|---|---|---|
| **Dart** | 4 to 10 m | stands quite still, body in line with him, the wings become louder | 0.80 / 0.30 / 0.45 / 0.90 | a lane 10 m long, half 0.5 | 9 | step aside, or strike as it passes: at chest height everything reaches it |
| **Two darts** | from four alive | two stand still at once, at right angles | 1.00 / 0.35 / 0.45 / 1.10 | two lanes that cross where he stands | 9 each, together | one step between the lanes answers both |

- **In a pack:** They hang in a loose ring 5 to 7 m off, never higher than he can reach for more than 3 s. After a dart it rests 1 s in the air with trembling wings. A hit wing brings it down; it crawls.
- **Health:** 24 (the owner's number). That is one blow.
- **Sound:** Dry wings: a rattle that climbs before a dart, no hum and no tone; paper and glass.
- **Where:** 4 The Drowned Steps `[-1656, 1215]`; 5 The Slow Water `[566, 1772]`.

### Ford crabs

- **Size:** 1.6 m wide, 45 cm high, 2.6 m across the legs. Number 10 in the order of making: its own body.
- **Build:** A flat broad crab the colour of its sand, pale speckles, weed on the shell, short strong claws. Buried, only two eyes stand out of the bottom.
- **From above:** Nothing but a faint round in the sand under clear water. Up, it is a pale plate with a dark shadow.
- **Moves:** Buries itself in 1.2 s. Sideways 3 m/s in water, 2 on land. Does not go farther than 6 m from water.
- **Attacks:**

| | Begins when he is | Its body tells | Times | The ground shows | Damage | His answer |
|---|---|---|---|---|---|---|
| **Out of the sand** | he stands within 1.5 m of it | the sand trembles, a ring of silt rises | 0.90 / 0.30 / 0.18 / 1.20 | a spot 1.4 m wide | 13 | step off; it has come up with its back to him |
| **Both claws** | up to 2.2 m | spreads both claws wide | 0.75 / 0.26 / 0.14 / 0.90 | a sector 0.6 to 2.4 m, 0.9 to each side | 11 | go to its flank: it turns slowly |

- **In a pack:** They lie apart and wake one after the other, 1.5 s between. At most one comes up under him while another strikes. The shell counts 0.6, the flank 1. Left alone they dig in again.
- **Health:** 80 (the owner's number). That is three blows, two from the side.
- **Sound:** Sand sucking, water closing, a shell dragged over pebbles, the two claws meeting: wood on wood.
- **Where:** 3 The Strand `[-570, 1338]`; 3 Raftmakers' Cove `[-1446, 976]`; 4 The Slow Water `[572, 1880]`.

### The Green Mantis

- **Size:** 3.8 m high, 4 m long. Number 19 in the order of making: its own body.
- **Build:** Long thin thorax, a narrow belly with leaf-shaped wing covers, four stilts of legs, two folded arms with a row of thorns. Made of the marsh: dry straw and old gold, scarred, dusty, muddy feet; wing covers and forearms are bundled reed stems with dry heads. Green only where she opens: the inside of her arms and under her wings, each with a dark eye. That flash belongs to her warning. The head is small and turns.
- **From above:** A bundle of reeds that stands a little too regularly: four thin lines going out from a sheaf of straw. Two folded hooks point at him.
- **Moves:** It sways like a reed. Steps 1 m/s, once a leap of 5 m. The head follows him before the body does.
- **Attacks:**

| | Begins when he is | Its body tells | Times | The ground shows | Damage | His answer |
|---|---|---|---|---|---|---|
| **Two cuts** | up to 4.2 m | the swaying stops, the arms open by a hand | 0.90 / 0.32 / 0.10, and again after 0.60 / 1.90 | two lanes 4.4 m long, half 0.5, crossed like scissors | 26 each, one wound | leave forward, between its legs. Then it pauses, arms out, open |
| **Leaf fall** | 4 to 8 m | the wing covers lift and rattle | 1.20 / 0.42 / 0.40 / 1.30 | a spot 1.8 m wide | 28 | leave the shadow |
| **Kick** | he is under it for 2 s | one leg lifts high | 0.90 / 0.32 / 0.12 / 0.80 | a spot 0.9 m wide | 14 | go to the next leg |

- **Alone.** It stands still until he is 5 m away: whoever sees it may walk round. The legs count 0.7, the belly 1.3. At half it loses an arm: then single cuts, faster. It never follows farther than 12 m.
- **Health:** 1100 (the owner's number). That is about 30 blows.
- **Sound:** A dry rustle as of reeds, joints clicking once. The rustle stops before the cut: silence is the warning.
- **Where:** The Slow Water `[622, 1975]`.

### The Plated One

- **Size:** 8 m long, 80 cm wide, 90 cm high, the front rising to 2.5 m. Number 20 in the order of making: its own body.
- **Build:** A millipede: some forty dark brown plates with a dull shine, rust-red legs in two waves, short feelers, no fangs. Clean, heavy, old.
- **From above:** A dark band that is always laying a curve. The legs run along its edge like light along a rope.
- **Moves:** 4 m/s in a curve, never straight for more than 6 m. It climbs over stones as if they were not there.
- **Attacks:**

| | Begins when he is | Its body tells | Times | The ground shows | Damage | His answer |
|---|---|---|---|---|---|---|
| **The ring** | he stands within 7 m | it runs round him once at 7 m and closes the circle head to tail | 2.00 / 0.50 / 1.20 / 1.80 | a ring 2.5 to 4.0 m that closes inward; the gap of 1.2 m between head and tail stays unmarked | 26 | through the gap, or roll over the low tail. Then it lies coiled and open |
| **Plates** | up to 2 m beside it | the plates lift on that side, pale skin shows | 0.80 / 0.28 / 0.16 / 0.90 | a sector 0.3 to 2.2 m along its side | 14 | step back; strike the pale skin in the tell |
| **Head down** | front, 2 to 4 m | the front rises and hangs over him | 1.10 / 0.40 / 0.16 / 1.40 | a spot 1.4 m wide | 24 | step aside, strike the head |

- **Alone.** Plates count 0.4, the pale skin and the head 1.4. Each third of its health a row of plates breaks off for good: that place counts 1.4. Below a third it makes the ring twice, the second the other way round.
- **Health:** 1600 (the owner's number). That is about 45 blows, far fewer on the skin.
- **Sound:** Hundreds of feet on wet earth like heavy rain, plates sliding over each other. It gets quieter as the ring closes.
- **Where:** The Kettle Hills `[-880, 500]`.

### The Hermit

- **Size:** 9 m across the legs; the stone head 4.5 m high and 5 m long. Number 9 in the order of making: its own body.
- **Build:** A hermit crab grown into the head that is missing at the Green Gate: brow band, closed eyes, moss and creepers, broken at the neck. Out of the neck come two stalked eyes, feelers as long as a man, violet-red legs with pale joints, one claw as large as the hero and one slender. Limpets on it. Under the stone a soft pale back.
- **From above:** A sleeping stone face in shallow water, and round it, when it wakes, ten red legs. The face always looks at the sky, whatever the animal does.
- **Moves:** Drags the head: 1.5 m/s on stone, 3 in water, and for 2 s it can lift it and run at 5. Turns 0.9 rad/s.
- **Attacks:**

| | Begins when he is | Its body tells | Times | The ground shows | Damage | His answer |
|---|---|---|---|---|---|---|
| **Great claw** | 3 to 7 m | the claw lifts out of the water and opens, water runs off | 1.20 / 0.42 / 0.18 / 1.20; on slabs 2.20 | a spot 1.6 m wide | 34 | stand on the **slabs**, not on sand: there the claw jams and the soft back comes out |
| **Shears** | 2 to 5 m | the slender claw draws back to the eye | 0.90 / 0.32 / 0.12 / 1.00 | a lane 5.5 m long, half 0.5 | 22 | step aside |
| **Roll of the head** | he is beside or behind it | the legs of that side fold, the face begins to tip | 1.40 / 0.48 / 0.50 / 1.60 | a sector 2 to 6 m on that side, 0.9 to each side | 36 | away, or to its front |
| **Wave** | phases 2 and 3, 8 m and more | it pulls the head back, the water runs out from under him | 1.50 / 0.50 / 0.80 / 1.00 | a lane 14 m long, half 3; white water fills it | 16, pushes 3 m | go up on the stair, or roll through |

- **Phases.** The stone counts 0, legs 0.5, the soft back 1.6. *1, whole to 60%:* the tide is out, all slabs dry. *2, to 25%:* the sea breathes in every 20 s for 8 s: half the slabs go under, it is fast in the water, waves. *3, below 25%:* a great blow splits the face from brow to chin: half the head falls off, the back stays bare, it fights without a house, quick and frightened, with both claws. It does not leave the landing. When it dies the mouth of the Black Breath lies open behind it.
- **Health:** 3400 (the owner's number). That is half of them on the back; five or six openings.
- **Sound:** Stone dragged over stone, water pouring out of a hollow, joints like wet wood, bubbles. When the face splits: one crack, then quiet.
- **Where:** The Drowned Steps `[-1597, 1331]`.
