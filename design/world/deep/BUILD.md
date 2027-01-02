# The two dungeons under the Hollow Sea: build sheet

They are the only way to the island. In from the east, in from the west, one hall, two stairs up. Proposals, names too. It follows `../world.json` and joins `../first-green/` above and the Lost Shore (`tools/vista/shore/README.md`) at the far ends.

![Both from above](plan.jpg)

| File | |
|---|---|
| `stretches.json` | every way, floor, fight, chest, landmark and light as data, in metres of the world, with heights |
| `creatures.md` | who lives there. No new body is needed, two new coats |
| `assets.md` | the 24 things to make, in order, and what exists |
| `world-changes.json` | 24 notes for `world.json`; all are in since 2 January 2027 |
| `check.mjs`, `picture.mjs` | the proof, and the plan. After moving a point: `check.mjs --write`, then the picture |

## The two ideas

**The Carvers' Deep is a quarry that goes down under the sea, and its rooms are the empty shapes of the giants that were taken out of it.** He walks through a man of seventy-six metres, over pools of green sunlight, and down on a stone face that sinks. It is made, dry and honest: what is lit holds, what is dark does not, and everything that will hurt him stands where he sees it first.

**The Black Breath is a pipe of black glass that breathes out the sea. Every fifty seconds water bursts from the fire at its foot and runs up the pipe toward him, glowing, and that is its great lamp.** In between he has six metres of light from his belt and the dim blue edges of the ribs. When he can see far, the wave is there. Nobody made it, nothing in it is straight, and it has one rule: when the wind stops, get up on a rib.

| | The Carvers' Deep | The Black Breath |
|---|---|---|
| Made by | people | fire, then water |
| Lines | straight, level, steps | curves, folds, rims |
| Colour | pale stone, green light | black, blue when it glows, red at the end |
| Far light means | safe | the wave is here |
| Water | still | comes toward him and drains away |
| Air | dry, cool | warm, always moving, until it stops |
| Who | the Watch, who wait | pale things that listen |
| Learnt by | looking | listening |
| Danger | 4 | 5 |

## How long

| | Way | Running | With fights, a guess | Lowest |
|---|---|---|---|---|
| The Carvers' Deep, to the thumb | 615 m | 2.2 min | 12 to 16 min | -42 m |
| The Black Breath, to its finger | 683 m | 2.5 min | 10 to 14 min | -42 m |
| The Open Hand, all fingers | 160 m | 0.6 min | 4 to 6 min with the Carver | -42 m |
| The stair to the cove | 447 m | 1.6 min | 2 min | -42 m |
| The stair to the sea cave | 273 m | 1 min | 1 min | -42 m |

From the camp to the cove: 1141 m, 4.1 min running. From the Drowned Steps to the cove: 1210 m. The sea over the hall is 19 m deep, the palm of the hand lies 42 m under its surface.

## Why it is there: the vow

The Watch swore that nobody walks toward the island. Our proposal for what that means down here, told only by what he sees:

- **They dug this way themselves, to get there.** The reliefs on the Dry Stair still go down proudly. On one day the work stopped: the sledge with its rope torn, the thirtieth hauler uncut, the hand without its finger.
- **Whoever had gone up did not come back.** For each of them lies a white mask on the floor of the road behind the hall, face down, hundreds of them. They are laid so that they need not see what lies ahead. Nothing says what it was.
- **So the guard faces the other way.** Above ground the Watch strikes whoever goes toward the water. Below it stands with its back to him and looks down the road, for what might come up. Nobody of theirs goes past the thumb of the hand.
- **One did not swear.** The Drowned Carver wears no mask and goes on working, alone.
- **Nothing hints at dinosaurs** before the last landing of the Tide Stair, where one print lies in the silt. In the sea cave it is the gateway, on the island's side.

## The camera decides

- **The hall's view is the view of the Deep:** up the screen is south-west (`yaw 135`), the same as in the green region. The Breath looks south-east (`225`), as the Drowned Steps already do. Both stairs to the island look north-west (`45`). So each way out of the hall is a quarter turn, made slowly over 20 m of its finger.
- **The cut wall is always up the screen, the depth always down the screen.** Nothing on the eye's side is higher than the kerb. The check holds every landmark against every step.
- **No ceiling exists.** Light falls in from over the picture, and one sees where it lands.
- **Going back he walks toward the eye** and sees only 5 m ahead. After two seconds in that direction the picture is led 3 m forward. He knows the way by then, and no pack stands there again in the same life.
- **The door.** He goes in under the rock door, which hides him for three steps. In that moment, and only then, the country above is put away and the Deep is there. No cut, no loading, nothing see-through. At the Breath the overhanging rock of the Last Step does the same, and at both ends on the island the built passages do.

## The way down, stretch by stretch

Metres are `[x, z]` of the world; a height is over the sea.

### The Carvers' Deep

#### 1. The Dry Stair
62 m, 0.2 min; from +18 to -4 m; 6 m wide at least.
- **The one thing:** A flight of pale steps with a line of small carved people going down beside it, each with a stone on the back; and every tenth one has put it down and looks back.
- **On the screen:** up and to the right; the rock stands up the screen, the stair well is open down the screen.
- **Floor:** pale cut stone, chips, grooves; swept slabs, one dry bowl of light.
- **Light:** day from the pit behind him for the first twenty steps; then one pale shaft at the landing.
- **Water:** dry.
- **Landmarks, and how each reads from above:**
  - **The rock door** `[-504, 1668]`, 12 x 7.3 x 6.4 m: its mossy top hides him for three steps; when he comes out the country above is gone.
  - **The line of carriers** `[-523, 1673]`, 30 x 1.1 x 0.4 m: a row of small heads and stones along the far wall, going down at the same pace as he does.
- **Shape:** the first flight exists in the plan of the camp as a pit of 10 x 16 m. Behind the door the hill is filled up by 2 m, so that there is rock over his head.
- **What it teaches:** nothing yet. It is quiet on purpose.

#### 2. The Haul Road
159 m, 0.6 min; from -4 to -26 m; 9 m wide at least.
- **The one thing:** A broad pale road cut into the side of a black pit, with two worn grooves in it and a guardian lying on its sledge, left where the rope broke.
- **On the screen:** to the right across the screen; the cut wall stands up the screen, the quarry drops away down the screen.
- **Floor:** pale cut stone, chips, grooves; level slabs, grooves that cross, a windlass.
- **Light:** three slits high in the far wall: three bars of white light across the road, 20 m apart; between them one still sees the edge, for its kerb is pale.
- **Water:** black water 24 m below the kerb; nobody gets there.
- **Edge:** a kerb .5 m high on the open side: it holds walking, rolling and every push.
- **Landmarks, and how each reads from above:**
  - **The guardian on its sledge** `[-650, 1590]`, 11 x 5 x 5 m: a great face on its back, rope ends like a fan before it; he goes round its feet.
  - **The windlass** `[-611, 1626]`, 4 x 3 x 3 m: a wheel with eight handles lying flat under him.
  - **The quarry pit** `[-580, 1585]`, 90 x 24 x 40 m: steps as high as houses going down into water, each cut a block that is now a guardian above.
- **Shape:** 13 in 100 down, a level turning place 22 m across, then 20 in 100. The two grooves of the sledges run its whole length: on them he can find the way back in the dark.
- **Lives there:** 4 Haulers on the turning place, `[-604, 1616]`, on a floor 22 m across. They look down the road, not at him: he has the first blow if he wants it.
- **Chest:** `[-563, 1645]`, on the first step below the kerb, where the kerb has a gap with three hewn steps.
- **What it teaches:** the kerb holds.

#### 3. The Empty Giants
81 m, 0.3 min; from -26 to -27.4 m; 7 m wide at least.
- **The one thing:** The floor is a man. A guardian seventy-six metres long was taken out of the rock here in pieces, and he walks through the hollow it left: head, throat, chest, belt, legs.
- **On the screen:** up and to the right; he goes in at the crown of a head and out between the feet.
- **Floor:** pale cut stone, chips, grooves; a round bowl, smooth, a nose-shaped rib of rock left standing at its edge; level, chisel lines running outward like ribs; the hollow of an open hand.
- **Light:** one wide shaft falls into the chest, so the outline of the hollow is a line of shadow that one reads at once.
- **Water:** dry; drops fall into the left eye.
- **Landmarks, and how each reads from above:**
  - **The hollow of the giant** `[-700, 1573]`, 76 x 4 x 30 m: a human figure, arms a little away from the body, drawn in shade four metres deep.
  - **Two more, standing in the far wall** `[-722, 1603]`, 9 x 12 x 3 m: two tall hollows of shade up the screen, each the shape of somebody who has gone.
- **Shape:** the hollow is 4 m deep up the screen and .6 m on the eye's side. Arms, legs and chest are all floor.
- **Lives there:** 5 Rope men, `[-696, 1571]`, on a floor 27 m across.
- **Chest:** `[-703, 1593]`, in the palm of the hollow hand, round the corner of the arm.
- **What it teaches:** the outline of a floor can say where something is hidden. The chest lies where a hand must be.

#### 4. The Shell Windows
84 m, 0.3 min; from -27.4 to -27.4 m; 6 m wide at least.
- **The one thing:** Five round pools of green sunlight lying on dark water, and the ripples of the sea above moving in them; each lies exactly on a stone that holds.
- **On the screen:** up and to the right over a causeway; still water on both sides, the far wall up the screen.
- **Floor:** wet slabs, silt at the edges; slabs a hand under water, lit; round them dark water 1.5 m deep.
- **Light:** five windows of clam shell, 4 m wide, set by the carvers in the sea floor overhead: the sun of the sea, green, with moving nets of light.
- **Water:** still and clear, .1 m on the slabs, 1.5 m in the dark parts; deep water carries him back to the last lit stone.
- **Landmarks, and how each reads from above:**
  - **The five lights** `[-778, 1562]`, 9 x 0.1 x 9 m: bright discs with a sharp edge, seven metres wide, the middle one fourteen.
  - **The window that came down** `[-796, 1561]`, 5 x 1.2 x 5 m: ribs of pearl as long as he is, sand in a cone, and a thread of water falling on it.
- **Shape:** level. Five lit stones on the line of the way, 10 to 20 m apart, joined by slabs a hand under water. Beside them 1.5 m of dark water: it holds nobody fast, it carries him back.
- **Lives there:** 4 Shell divers, `[-778, 1562]`, on a floor 28 m across.
- **Chest:** `[-757, 1586]`, behind the second light, on a slab that is not lit; one sees its iron glint when the nets of light pass.
- **What it teaches:** light holds. He will have to forget it in the Breath.

#### 5. The One Rope
73 m, 0.3 min; from -27.4 to -27.4 m; 8 m wide at least.
- **The one thing:** Thirty stone people pull one stone rope round the far side of a round floor; the last place in the row is empty, and the man who carves it stands there and fits.
- **On the screen:** up and to the right; the stone people stand in a half ring up the screen.
- **Floor:** pale cut stone, chips, grooves; level, pale chips, the rope inlaid as a raised band.
- **Light:** two fires of the Watch in stone bowls, low and warm: the only fire in the Deep.
- **Water:** dry.
- **Landmarks, and how each reads from above:**
  - **The thirty** `[-846, 1575]`, 38 x 2.6 x 5 m: a half ring of bent backs and one line that leads the eye to the way out.
  - **The empty place** `[-862, 1569]`, 2 x 2 x 1 m: a gap in the row with a pair of feet already cut.
- **Shape:** level, 34 m across.
- **Lives there:** the Mason, `[-848, 1556]`, on a floor 34 m across. He can be passed along the near side.

#### 6. The Counterweight
53 m, 0.2 min; from -27.4 to -42 m; 6 m wide at least.
- **The one thing:** The floor that sinks is a face. He stands on it, going down, and a shadow is drawn across it, slowly, like a cloth: first one closed eye, then the other.
- **On the screen:** he steps on from the left and leaves to the right, both on the far half of the disc, so that the floor he came from never stands between him and the eye. Then the floor sinks and the wall up the screen slides up past him.
- **Floor:** pale cut stone, chips, grooves; a stone disc 17 m wide, a face cut a thumb deep into it, a kerb of .5 m; the same disc, landed.
- **Light:** one white opening high in the far wall. Its light falls slanting on the disc; in the second half of the time the rising weight comes before it, and at the landing only the lowest third still lies in full light. What is in shadow keeps half of it: every mark on the floor can be read.
- **Water:** water runs down the far wall in one thin sheet.
- **Landmarks, and how each reads from above:**
  - **The face he stands on** `[-901, 1557]`, 17 x 0.1 x 17 m: a great calm human face, looking straight up, worn flat by feet: lying across the picture, the brow on the left where he steps on, the mouth on the right where he leaves; two closed eyes, each longer than he is, one above the other.
  - **The weight, and its shadow** `[-909, 1565]`, 14.3 x 2.9 x 3.7 m: he sees it only as it passes: for two to three seconds a wet stone shoulder slides up beyond the far kerb. After that it is the edge of a shadow that comes down the picture over the face under him, from one eye to the other.
  - **The brake** `[-900.9, 1563.4]`, 1.1 x 1.5 x 1.1 m: a stone lever near the far edge of the disc; one more at each landing calls the floor.
- **Shape:** the disc fits the shaft with a gap of a hand. It sinks 14.6 m in 30 s when he takes off the brake, and that wakes the Rope men; from then on he may take it both ways as often as he likes. Empty, it waits where he left it, and a lever at each landing calls it.
- **Both ways on the far half.** He comes on from the left and goes off to the right, each a little up the screen. Nothing stands on the eye's side: from four metres down the floor he came from would cover him there.
- **The face.** The disc is the face of a guardian who was never set up, looking straight up, and it lies **across** the picture: brow on the left, where he steps on, chin on the right, where he leaves. So he walks over it from brow to mouth, and all that matters, both eyes, nose and mouth, lies in the upper two thirds of the picture, clear of the weapon names. Measured up the screen from the middle of the disc: one eye from 2.8 to 4.9 m, the other from -1.5 to .7 m, the mouth between 0 and 3.4 m. The lines are a thumb deep and nothing stands up more than a hand's breadth, so that marks on the floor lie flat and nobody stumbles. Body, face, hand: these are the floors of the Deep.
- **The weight** is a second guardian, lying across in the ropes beyond the far kerb. Seen from the middle of the disc it cannot be looked down upon: the disc's own edge hides what lies deeper behind it. So it is not meant to be looked at. He sees the four ropes running, for two to three seconds a wet shoulder sliding up as they pass half way, and then its **shadow,** which comes down the picture: over the upper eye, the nose and the mouth, and last the lower eye. It stops 2.9 m below the middle; a cheek and the lowest third stay lit. One single light does it, through one opening high in the far wall, `[-911, 1567]`, 9.3 m over the upper landing. That height is exact: at 8.4 m only a fifth stays lit.
- **How the sinking is paced.** First the fight, in full light, then the shadow: the late coming is wanted, the rush at the very end is not. So the floor falls 10 m in the first 16 s. Then the brake bites, one hears the ropes groan, and the last 4.6 m take 14 s. The last Rope man lands at 16.6 s, just then. The shadow reaches the middle of the upper eye at 21 s, the nose at 25 s, the middle of the lower eye at 27 s. At an even pace both eyes would close within the last six seconds.
- **For who builds the real one.** The shadow maps take a thing that moves for no larger than 1.9 m in radius. The weight and the disc are far larger, and lose their shadow until late. Give both their true size (`far`, 9.5 m in the trial: `js/deep/place.js`).
- **Why not as before.** In the first sheet the guardian rose upright beside the landing. At the game's camera his upper half is over the picture, and even a low camera cut off the head (grey trial).
- **No low view.** The camera stays as it is everywhere.
- **Lives there:** 5 Rope men, `[-901, 1557]`, on a floor 17 m across, who swing over while it sinks.

#### 7. The Still Water
103 m, 0.4 min; from -42 to -42 m; 5 m wide at least.
- **The one thing:** A low bridge over water so still that the bridge, he and his torch hang in it a second time, upside down; until one ring runs across it.
- **On the screen:** up and to the right over a low bridge; black water on both sides.
- **Floor:** dark slabs, dust; the round head of a great pier, slabs, a hand of water.
- **Light:** his own torch, and far ahead the grey light of the hall. Here the torch is worth a hand for the first time.
- **Water:** a mirror, 3 m deep; it gives him back at the nearest steps.
- **Landmarks, and how each reads from above:**
  - **The low bridge** `[-985, 1529]`, 75 x 2 x 6 m: the pale deck and under it the same deck again.
  - **A face under the water** `[-944, 1560]`, 8 x 5.8 x 5 m: two closed eyes two metres down, seen only while his light is over them.
- **Shape:** level. Bridge 5 m wide, kerbs .4 m, one round pier head 22 m across.
- **Lives there:** 4 Shell divers, `[-962, 1540]`, on a floor 22 m across.
- **From here on** one hears the hammer.

### Where they meet

#### 8. The Open Hand
160 m, 0.6 min; from -42 to -42 m; 5 m wide at least.
- **The one thing:** A stone hand as large as a market square, palm up over black water, and he comes in along the thumb. Each finger is a way.
- **On the screen:** the arm of the giant comes from the top of the picture, the palm lies in the middle, the fingers reach toward the eye and to both sides.
- **Floor:** the skin of the hand: smooth pale stone with cut lines; the lines of the hand cut a thumb deep; they lead to the fingers.
- **Light:** a broad grey-green fall of light on the palm from a crack in the sea floor twenty metres up; the head of the Watcher stands at its edge and only its open eye is bright.
- **Water:** black water 9 m under the palm. On the west side it smokes: there the Breath ends.
- **Edge:** the edge of the palm and of every finger stands up .5 m, like skin: it holds.
- **Landmarks, and how each reads from above:**
  - **The hand** `[-1050, 1500]`, 70 x 3 x 60 m: five fingers, one broken off short: a map he can read in one look. East the thumb to the Deep, west the finger to the Breath, two to the island.
  - **The Unfinished Watcher** `[-1077, 1527]`, 30 x 24 x 16 m: up the screen, leaning in from the dark: brow, one open eye, one still a block; the lower face and the shoulder lie in the picture, the rest only in the light of the eye.
  - **The broken finger** `[-1050, 1476]`, 9 x 2 x 5 m: ends in the air after nine metres, and points straight at the island.
- **Shape:** palm 32 m across, fingers 7 m wide, all level. Black water 9 m below.
- **Lives there:** the Drowned Carver, `[-1050, 1500]`, on a floor 32 m across, a great fight with three phases (`creatures.md`). He works on and lets him pass.
- **Chest, great:** `[-1060, 1508]`, at the root of the hand, in the open. Whoever lifts the lid has touched the stone.
- **When he is dead** the hammer is silent and the hand is a refuge, in this life and, if the owner picks that unlock, in all later ones.
- **How one finds the way:** the thumb is thicker than the fingers and dry: back to the light. The finger to the Breath is warm and smokes. The finger to the cove has a draught of cool air that bends the torch flame. The finger to the sea cave is dry and hot, and a red line begins at its tip. The broken one points straight at the island.

### The Black Breath

**The one rule.** The sea seeps in under the floor at the foot of the pipe, where the rock is still hot. Every 50 s it boils over, bursts out between the last blades of the Gills and runs **up** the pipe to the Last Step at 6 m/s, **toward whoever goes in.** What does not spill out there drains back down. The wind that blows out of the pipe all the time **stops** when the water closes its throat, and 6 s later the front is there. On the bed it strikes for 14 and carries him 6 m back the way he came; then water to the thigh for 7 s, then it drains. On a rib he only gets wet boots.

**What warns him, in this order, going in:**

1. **The wind stops:** 6 s. In his ears, in his cloak, in the spray that sinks. This is the real warning, and it is the same in every direction.
2. **The far walls turn blue:** the light of the front runs about 15 m ahead of it, up the screen, where he is looking: roughly 4.6 s before it strikes.
3. **The front itself comes into the picture** at the upper edge: mostly 2.1 s before, 1.8 s at the worst bend.

**Why it was turned round.** In the first sheet the wave came from the mouth, behind him. The grey trial showed what that means with this camera: behind him he sees about 5 m, so the front was in the picture for less than a second. Turning the camera instead would have hidden the way he goes. So the water turns.

**Going out again** (only whoever goes back to the Drowned Steps does) the front does come from behind. Then the blue on the walls and the wind carry it alone: the walls up the screen light up first here too, for the light runs past him. That is honest but harder, and it is the way of somebody who already knows the rule.

**The ribs.** 22 of them, 1.8 m over the bed, level on top for 1.8 m, with sides 2.5 m long that one runs up. From the middle of one to the next it is 25 m at most: wherever he stands on the way, it is never more than 13 m, 2.7 s, to a dry place. Where a fight floor is, a rib crosses it or its rim is dry.

**Every rib is announced by a streak on the floor.** The camera shows about 11 to 13 m ahead, so a rib 25 m away is not in the picture. We keep the 25 m: ribs every 15 m would make the Breath a row of hurdles and take the fear out of it. Instead a vein of the same rough pale rock runs out of each rib along the middle of the way, 12 m to both sides, level with the floor, .8 m wide at the rib and pointed at its tip. The foam shines in it as in the rib. **The broad end is where it is dry:** one glance at the floor says which way to run. Wherever he stands he has one under him or beside him, and the next one ahead is already in the picture, all along the Breath (the check proves it).

**What he carries for light.**

- **The lamp at his belt, always on: 6 m.** The ground he stands on, the thing that bites him, the foot of a rib if he is near it. Not the next rib. It costs no hand.
- **The torch, if he takes it in a hand: about 13 m.** A way to feel safer and to fight with one hand less. Even so he does not see from one rib to the next.
- **The ribs show themselves.** Their rock is rough where all else is smooth glass: foam hangs in it and goes on shining, a dim blue edge. It is brightest just after the wave, a third of that from 40 s on, and never out before the next: in the six seconds of stillness he needs it most. It lights nothing but itself.
- **The wave lights everything,** for the two seconds in which he can no longer use it for anything but running. That is the rule of the place, and it still holds: he sees six metres and a promise, and when he sees far, the water is there.

#### 9. The Swallow
126 m, 0.5 min; from +0.5 to -19 m; 7 m wide at least.
- **The one thing:** A black spiral going down like water in a drain, and up out of it, along the inner edge, a thread of blue light comes to meet him, touches his boots and goes back down.
- **On the screen:** a spiral: first down and to the right, then round, then up and to the left.
- **Floor:** black glass in folds, wet; the first rib: rough pale-edged rock 1.8 m over the bed.
- **Light:** day for twelve steps; then the lamp at his belt, which comes back from everywhere, small and red, in black glass.
- **Water:** what is left of each wave comes up to him here: a hand deep, glowing, without force. It spills over the Last Step and runs back down.
- **Landmarks, and how each reads from above:**
  - **The last hewn step** `[-1657, 1336]`, 9 x 0.3 x 2 m: a straight pale edge, and behind it nothing is straight any more.
  - **The drain** `[-1630, 1351]`, 16 x 16 x 16 m: a round black hole in the middle of the spiral, foam turning in it.
- **Shape:** one and a half turns down to 19 m, wide glass steps at first, then a slope never steeper than 20 in 100, 7 m wide, 4 m high. It passes under the landing of the Hermit. In the first metres the rock over it is raised by hand.
- **Lives there:** nobody. Here the wave is spent: a hand deep, it strikes for nothing. The first one meets him halfway round, after the wind has stopped for the first time: here he learns what belongs together, and it costs him nothing. Its foam also lights the first ribs for him.

#### 10. The Glass Throat
182 m, 0.7 min; from -19 to -28.5 m; 10 m wide at least.
- **The one thing:** Far up the picture the black wall turns blue. Then the line of the wave comes round the bend toward him, and for two seconds he sees everything: the folds of the glass, the next rib, and what was standing between him and it.
- **On the screen:** up and to the left; the wall curves up the screen, down the screen the bed falls off into the channel.
- **Floor:** black glass in folds, wet; black glass in low folds; two ribs cross it.
- **Light:** his own, six metres; the dim blue edges and streaks the last wave has left on the ribs; and the sea fire of the next.
- **Water:** the front comes toward him at 6 m/s, the bed stands .9 m deep for 7 s, then it drains away ahead of him, downhill.
- **Landmarks, and how each reads from above:**
  - **The folds** `[-1500, 1395]`, 60 x 1 x 10 m: frozen ripples that catch the torch as moving red lines.
  - **The stopped drop** `[-1446, 1430]`, 4 x 5 x 4 m: a black tear as high as a house, its foot drawn out thin: the fire stopped here in one breath.
- **Shape:** the way runs on the far side, a hand higher than the channel. Nine ribs. He looks down the pipe the whole way, and the wave comes up it.
- **Lives there:** 5 pale Palm thieves, `[-1468, 1417]`, on a floor 24 m across.
- **What it teaches:** the wave is a weapon for both sides.

#### 11. The Blisters
122 m, 0.4 min; from -28.5 to -32 m; 4 m wide at least.
- **The one thing:** Burst bubbles of black glass, one beside the other like a honeycomb, each full of water; he walks on the rims, and when the wave has passed every bowl glows for a while, each a little longer than the one before.
- **On the screen:** up and to the left along the rims of round bowls.
- **Floor:** black glass in folds, wet; the one bowl that is filled: fine black sand and water to the ankle, a hump of rock in the middle, its rim dry all round.
- **Light:** the bowls: sea fire for 20 s after each wave, then dark again but for the ribs.
- **Water:** 1.5 to 3 m in the bowls: it throws him back on the nearest rim, 8 damage. The rims stay dry.
- **Landmarks, and how each reads from above:**
  - **The bowls** `[-1385, 1452]`, 40 x 3 x 24 m: rings of thin light round black.
  - **The one that did not burst** `[-1343, 1476]`, 9 x 5 x 9 m: a black dome; in the glow of a wave one sees that something lies curled in it, empty: the skin of the Plated One.
- **Shape:** rims 4 m wide on the way, 1.5 m elsewhere. Bowls 1.5 to 3 m deep.
- **Lives there:** 5 Ford crabs, `[-1355, 1450]`, on a floor 26 m across. One wave brings them, the next takes them along.
- **Chest:** `[-1374, 1424]`, in the one small bowl that stays dark when all others glow: it has a crack and is empty.

#### 12. The Calf's Window
40 m, 0.1 min; from -32 to -32 m; 7 m wide at least.
- **The one thing:** One column of daylight, sharp as a pillar, standing on white sand in a black well; it is the only colour in the whole Breath, and it slowly walks across the floor.
- **On the screen:** up and to the left across a round floor.
- **Floor:** white shell sand; white shell sand on glass, a low island in the middle, a worn track round it.
- **Light:** the sun through the hollow rock called the Calf, 50 m up: a disc 9 m wide that moves half a metre in a minute.
- **Water:** the wave comes in by the east side, runs round the island in the worn track and leaves to the west.
- **Landmarks, and how each reads from above:**
  - **The pillar of day** `[-1290, 1483]`, 9 x 0.1 x 9 m: a white disc with dust and spray in it; what stands in it is seen, what stands outside is a shape.
  - **The skins** `[-1283, 1505]`, 8 x 1 x 2 m: empty rings of plates along the far wall, each larger than the last.
- **Shape:** a round well, 36 m across, 32 m under the sea; the hollow rock over it stands 22 m out of the water. A low island of white sand in the middle, a worn track round it.
- **Lives there:** the Plated One, `[-1290, 1483]`, on a floor 36 m across, the great fight of the Breath.
- **Chest, great:** `[-1287, 1480]`, on the island, in the light. It opens when the ring is still.
- **The Breath is finished** when it is dead. What is left is the way to the hall.

#### 13. The Gills
77 m, 0.3 min; from -32 to -38 m; 6 m wide at least.
- **The one thing:** Black blades of glass standing in rows like the gills of a fish, and behind them, far down, a red that breathes.
- **On the screen:** up, then up and to the left, between tall slits that stand across the way up the screen.
- **Floor:** glass and ash over red heat; warm grey ash, glass blades at its far rim.
- **Light:** from below: red heat behind the blades. It sinks when the wind stops and flares when the wave bursts out.
- **Water:** here it is born: it bursts out between the last blades at the foot of the stretch, white first, then blue, and it is at its strongest.
- **Landmarks, and how each reads from above:**
  - **The blades** `[-1246, 1543]`, 26 x 7 x 4 m: a comb of black lines on red, always up the screen.
- **Shape:** level in the middle, 22 m across, warm ash.
- **Lives there:** 5 pale Palm thieves, `[-1241, 1522]`, on a floor 22 m across.

#### 14. The Fire Under the Floor
136 m, 0.5 min; from -38 to -42 m; 7 m wide at least.
- **The one thing:** A floor of thin black glass with fire under it: he walks over a slow red river, and white steam stands over the cracks. Behind him he hears the wave go, away from him, for the first time.
- **On the screen:** up and to the left; at its end the view goes round by a quarter into the hall.
- **Floor:** glass and ash over red heat; glass a hand thick, cracks that are always the same.
- **Light:** red from below, white steam over it; then the first pale slab of the hall, grey.
- **Water:** none. The sea seeps in under this floor and boils; the wave leaves by the blades behind him. Here nothing reaches him.
- **Landmarks, and how each reads from above:**
  - **The fire under the floor** `[-1150, 1543]`, 90 x 1 x 14 m: a red river with black floes, moving as slowly as a clock hand.
  - **Where the carvers broke through** `[-1096, 1516]`, 6 x 4 x 2 m: pale cut stone ends like a torn page, and black glass begins.
- **Shape:** the cracks in the floor are always the same and nothing breaks. Steam hides feet, never him.
- **Lives there:** nobody. The wave is born behind him now and runs the other way. After the Window he has earned it.

### The two stairs to the island

#### 15. The Turned Faces
176 m, 0.6 min; from -42 to -22 m; 7 m wide at least.
- **The one thing:** Hundreds of white masks lie on the floor of an empty road, all face down, laid in rows, none of them broken.
- **On the screen:** up and to the left; the view has gone round by a quarter (looking north-west).
- **Floor:** dark slabs, dust.
- **Light:** his torch; every mask gives back a white point.
- **Water:** dry, cold; nobody has walked here: dust takes his footprints.
- **Landmarks, and how each reads from above:**
  - **The masks** `[-1142, 1444]`, 60 x 0.15 x 5 m: white ovals in rows like tiles; one clean path between them, one man wide.
  - **Guardians with their backs to him** `[-1196, 1408]`, 4.5 x 9 x 5 m: they look back toward the hall. All others looked toward the sea.
- **Shape:** 9 to 13 in 100, 7 m wide. One path between the masks. He can walk over them; they turn and slide, none breaks.
- **Chest:** `[-1168, 1419]`, under the last row: a chest of the Watch, closed with a cord, never robbed.

#### 16. The Tide Stair
271 m, 1 min; from -22 to -0.3 m; 4 m wide at least.
- **The one thing:** Wet steps, a smell of leaves, and on the last landing in the silt one print with three toes, longer than his arm. Then daylight.
- **On the screen:** up and to the right, then round to the left; on the last bend the shore's own eye takes over (js/shore-eye.js, `stair`).
- **Floor:** wet slabs, silt at the edges.
- **Light:** green, from the front, growing with every bend; sea light through two cracks.
- **Water:** dry as far as the sill at .5 m; behind it the built pool of the flooded stair, half a metre deep.
- **Landmarks, and how each reads from above:**
  - **The first print** `[-1153, 1262]`, 1.1 x 0.1 x 1 m: the first sign of them in the whole world: nothing before it may hint at it.
  - **The flooded stair of the shore (built)** `[-1155.2, 1288.6]`, 8 x 3.4 x 4.4 m: as built.
- **Shape:** passes under the sea at 13 m, then bends round under the rock of the cape and comes to the built passage from inland. A sill at .5 m keeps the sea out.
- **How one comes out:** down three steps into the pool of the flooded stair, half a metre deep, under the lintel, up ten steps to the sand of the arrival cove. The shore's own eye goes round behind him and lower until the whole beach lies before him. To open it: take away `tide_lintel` and `tide_fall` in `tools/vista/shore/plan.mjs` (`TIDE`) and begin at `tide_stair.inside`, as its README says.

#### 17. The Warm Crack
148 m, 0.5 min; from -42 to -19 m; 5 m wide at least.
- **The one thing:** A crack so straight that it could be made, warm as a hand, with one red seam running in its floor from end to end like the thread in a cloth.
- **On the screen:** up and to the right; the view has gone round by a quarter (looking north-west).
- **Floor:** glass and ash over red heat.
- **Light:** the seam, red, a hand wide.
- **Water:** dry; the walls sweat.
- **Landmarks, and how each reads from above:**
  - **The seam** `[-960, 1388]`, 148 x 0.1 x 0.3 m: one red line that is always beside his feet.
- **Shape:** 17 in 100, 5 m wide, dead straight in two pieces.
- **Chest:** `[-938, 1362]`, in a side pocket on the cold side, grey among grey.

#### 18. Behind the Lamp
125 m, 0.5 min; from -19 to +0.1 m; 4 m wide at least.
- **The one thing:** A line of warm light on the floor, as thin as a knife, under a slab that does not move from this side.
- **On the screen:** up and to the right, and round to the left; then the eye of the sea cave (js/shore-eye.js, `hall`).
- **Floor:** dark slabs, dust; a landing of worn steps.
- **Light:** the lamp on the other side, through the gap round the slab.
- **Water:** dry; one hears the surf through the stone.
- **Landmarks, and how each reads from above:**
  - **The Lamp Stone from behind** `[-946.5, 1277.2]`, 4 x 3.5 x 0.6 m: a rough back, and bright lines round three sides. It is pushed from the beach.
- **Shape:** 16 in 100, at its end one flight of stairs, a landing 8 m across before the slab.
- **Before the slab has been pushed** this is a blind end, and the light round it says so: it can only be opened from the beach (`world.json`, `lampstone`). Then the gateway is the top of this stair, as it now stands in the sea cave; the landing before it lies at -.3 m, its floor at +.1 m.

## Back again

- From the cove: in under the lintel, past the masks, which now lie with their foreheads to him; to the hand; along the thumb; up with the Counterweight or with the Long Rope.
- From the sea cave, once the Lamp Stone is pushed: down the warm crack in half the time.
- Nothing that was beaten stands again in the same life. The wave goes on for ever.

## Short cuts that open from inside

- **The Long Rope.** A hewn groove behind the far wall with an empty sledge in it. The brake is at the foot. Let go, the weight that was the guardian pulls him up in 35 s; from then on it goes both ways. Saves three packs and the Mason on the way back or for a second try in the same life.
- **The High Rib.** A dry ledge over the bed. A curtain of glass closes it; from the inside one blow brings it down. Saves every wave between the Window and the Swallow.
- **The Lamp Stone.** Pushed aside from the beach (world.json: lampstone). Saves the long beach on the way home.

They hold for this life. Whether they outlast a death is an old question of the owner's (`../README.md`).

## Where he is most likely to die, and why it is fair

| Where | How | Why it is fair |
|---|---|---|
| The wide part of the Glass Throat | he fights the thieves and does not hear the wind stop | the wind stops six seconds before; the thieves stop too; the wall he looks at turns blue; and two ribs cross the floor he fights on |
| The Counterweight | the last Rope man comes when he has turned his back | each swings from a ledge up the screen, and only when the floor has passed a pale band in the wall |
| The Open Hand, second phase | he stands on a line of the hand | the lines are cut in the floor from the beginning, they fill with water before they burst, and there are only three |
| The Calf's Window, third phase | he stays too long in the light, striking | its card says so; the same six seconds as everywhere |
| Anywhere, from tiredness | nothing heals him | the Deep is the longest way in the region without a bed. All its great ones can be passed: the Mason, the Carver. Nobody has to win everything to reach the island |

No edge kills. Nobody drowns. There is no blow without a mark on the ground, and the wave is the same wave every time.

## The unlocks: three proposals for each

Each is for ever, for every later hero, and none is a number.

**The Carvers' Deep**

| | | What it changes |
|---|---|---|
| **A** | **The hand is a refuge** (a refuge wakes; as in `world.json`) | halfway under the sea a place to rest and save, for everybody from now on. The island is then one short stair away from a bed |
| **B** | **The mask** (a starting choice, new kind) | a white mask hangs on the door of the Dry Stair. Who wears it is let pass by the Watch, above ground and below, until he strikes first or opens a chest of theirs. It takes the place of the hood |
| **C** | **The Long Rope runs** (a short cut for ever) | the sledge waits at the camp: from the refuge to the foot of the Deep in 35 s, past everything |

Our advice: **A** now. It makes the next life shorter at the right place. B is the most unusual of the three and would make a fine unlock for the Masters' Tombs if it is not taken here.

**The Black Breath**

| | | What it changes |
|---|---|---|
| **D** | **Ember Step** (a find; as in `world.json`) | the relic with the flash step that leaves a burning path can be found in the world from now on |
| **E** | **A glass of sea fire** (a starting choice, beside the torch) | a light that burns under water and in rain, blue and cold. It does not reach as far as the torch, but what is made of glass, hides in sand or has no colour shines back at it: buried crabs, pale thieves, hidden chests |
| **F** | **The High Rib stays open** (a short cut for ever) | the west door is as short as the east one, and the wave cannot reach him on it |

Our advice: **E**. It is won where one learns what that light means, and it changes how every dark place of the world is played. Ember Step then goes to another dungeon.

## What is used again

From the green kit: `rock_door`, `guardian`, `guardian_fallen_worn`, `half_guardian`, `sledge`, `sledge_ropes`, `bridge_span`, `watch_floor`, `road_wall_walkers`, slabs, blocks, scaffold, work place. From the shore: `stair`, `hollow`, `rock`, the white sand, the moving light on the sea floor, `js/shore-eye.js` at both upper ends, `js/shore-wade.js` in all water. Not `gateway` and not `gate`: the island's animals are in their stone.

## Order of building

| | Piece | Stretches | Needs first | It is done when |
|---|---|---|---|---|
| **1** | **Down to the light** | 1 to 4 | Haulers (made), Rope men, Shell divers; things 1 to 7 | he goes down from the camp without a cut and stands in green light |
| 2 | The moving floor | 5 to 7 | the Mason; 8 to 10 | the shadow goes over the face |
| 3 | The hand, and up to the island | 8, 15, 16 | the Drowned Carver; 11 to 14 | he walks from the camp to the beach. **From here on the region is one journey** |
| 4 | The wave | 9 to 11 | pale thieves, Ford crabs; 15 to 19; the sea fire | the wave is feared, and survived by listening |
| 5 | The pillar of day | 12 to 14 | the Plated One; 20 to 23 | he comes to the hand from the west |
| 6 | The second door | 17, 18 | 23, 24 | the Lamp Stone is pushed and the island has two doors |

**The grey trial** (`game/vista/deep-grey.html`, keys 1, 2, 3; numbers in `js/deep/numbers.js`) has the three new things in plain shapes. This sheet has learnt from it. Its second version has the wave coming toward him, the shining ribs and the face under the shadow. What it does not have yet: the streaks that announce the ribs, the face lying across the picture, and the floor that falls fast first and then slowly. These three should be tried before anything is modelled.

## What the engine must be able to do

1. **A second ground under the first.** The open country has one height at each place. The dungeons lie under the sea and the island. While he is below, the country above has to be away, and the change happens only while the rock door, the overhang or the built passages hide him.
2. **The wave:** one front that runs up the pipe and lights it, and ribs that go on shining after it.
3. **A floor that carries him** and others, both ways.
4. **The shore as a place set in at the far end** (`js/wild/README.md`, "The finished places").

## For the world builder: two grounds, one over the other

What the grey trial found, as rules. The dungeons lie under the sea and under the island; the open country knows one height for each place.

1. **A level goes along with everybody.** Hero, creatures, arrows, chests: each carries `up` or `down`, and every question for a height is asked with it. One height for `[x, z]` is never enough.
2. **The change happens under the rock door,** in the steps in which its top hides him: then his level, the ground that is drawn and the light are switched together. A creature changes only if it goes through the same door; nothing that follows him up or down may be left on the other level. At the Breath it is the overhang of the Last Step; on the island the built passages.
3. **What has been remembered must not cross over.** The open country keeps heights it has once asked for, to find ways. These are emptied at the door, or kept for each ground by itself. Else creatures below walk on hills that are above them.
4. **On a moving floor everything is carried:** the hero, his enemies, the marks of a blow on the floor, what lies there. Ways are asked for anew in each picture and never remembered. Bodies are stepped as if the floor stood still and then set down, or their feet stay in the air. **Blood is not carried yet.**
5. **A step higher than .42 m is a wall.** So every kerb here is .5 m and holds, and no step one is to walk may be higher. Careful with what is used again: the parapets of `bridge_span` are .4 m high. In the Still Water they need an edge of their own that stops him.
6. **Corners are level.** On a way of some width the inner side of a bend would otherwise become a step. 2 m before and behind each bend stay level, the slope begins after them. The check reckons all slopes over what is left.
7. **Light belongs to the place.** At the door the sun and the light of the sky go to nothing, and each stretch has its own. Without that the Breath is never dark. The belt lamp is the hero's and goes along.
8. **The same numbers for all.** The time of the wave, the height of the sinking floor and the place of the ribs stand in one file each, and sound, light, water, creatures and the ground marks all ask there.

## For the owner

1. **Which unlocks:** one of A, B, C and one of D, E, F. We advise A and E.
2. **The Drowned Carver lets him pass.** He can reach the island without that fight. We advise to leave it so: whoever strikes an old man at his work has chosen it. The other way: he bars the hand, and nobody gets through without him.
3. **Does no edge kill down here?** We advise: none. The sea and the blows are enough.
4. **Is the hand a refuge at once** in the life in which the Carver fell? We advise yes.
5. All numbers, above all the wave's 50 and 6 seconds, when he has run through it.

## For world.json

`world-changes.json` has 24 notes, all in `world.json` since 2 January 2027: the two ways point by point, their rooms and looks, four Haulers and two chests more, and the lengths that follow. The ways are longer than drawn: the Deep 1156 m instead of 1070, the Breath 1050 instead of 938. The mouths, the hall and both ends on the island stay where they are.
