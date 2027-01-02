# Meshy, tried against our Tripo models (2 January 2027)

**Verdict.** Stone and props: at least as good as Tripo, on this one stone better. A person: good enough to build the townspeople on. Skin, leather and cloth are not plastic, neither from the game's camera nor at 2 m. But the FACE is not right as delivered and needs hand work before the owner sees it close. Judged on one stone, one tool and one man; animals, plants and thin things are untried.

Pictures: `meshy-trial-smith.jpg` and `meshy-trial-waystone.jpg` in the Director's media folder. Nothing of this is in the game.

## What was generated

| For | Input | Task | Settings beyond the common ones | Credits | Came back as |
|---|---|---|---|---|---|
| the Smith | town-smith-model-front + -back, multi-image | 01a2d5ed-f7f5-7332-9fab-6c19b6ae8021 | `geometry_resolution 2k` (the most multi-image offers), `texture_resolution 8k` | 40 | 847,722 triangles, 8K colour, 4K rough/metal and normal, 87 MB |
| his sledge | town-smith-model-sledge, one image | 01a2d5ee-0f3d-7765-b2b4-8808f0bcf540 | standard geometry, `4k` | 30 | 16,602 triangles, 4K, 17 MB |
| waystone | art/waystone.webp, one image, the picture Tripo had | 01a2d5ee-056b-7212-b659-aec5511ca75b | `geometry_resolution 4k`, `8k` | 40 | 259,636 triangles, 8K, 79 MB |

**110 credits** (2006 before, 1896 after), three jobs, each sent once, one to four minutes each. Originals: `A:\ProjectBlessed\tmp\agent193\raw` (never delete).

Common settings: `ai_model meshy-7.1`, `texture_model meshy-7`, `enable_pbr true`, `image_enhancement false` (chosen so the approved look is not repainted; true was not tried), `should_remesh false`, `target_formats [glb]`; for the Smith also `remove_lighting true`. No prompt. Pictures went up under plain names (`man-front.png`): copy and rename before sending, our file names say "town-smith".

## The waystone beside ours

- Shape: both follow the picture. Meshy's carving is cleaner (the knot band, the nail, the ropes); Tripo's has a pitted crust over hand and band that the picture does not have. Meshy's stone is flatter: depth to width .62, Tripo's .95. From one picture neither can know.
- Surface: Meshy's is sharper and truer to the picture's colour, on the sides too, where Tripo's smears into streaks. Tripo's rough crust catches more light from high up, which some will like for old rock.
- Mesh: both one closed skin, no holes, no bad edges. Tripo is denser (633,224 triangles against 259,636). At 9,000 triangles and 2K, made the kit's way, both hold up.
- From the town's 22 m they are hard to tell apart.
- Not quite equal: our stone's pictures are packed as WebP and AVIF, the trial's as fine JPEG. The unpacked originals show the same difference.

## The Smith

Good: build, pose, apron, belt and buckle, rag, wrist strap, tong arm with its rivet, boots with laces, back and burn scars all follow the sheets. Skin has veins, blotches, freckles and folds. All five fingers are apart.

Wrong, worst first:
1. **Both eyes are blind.** His left should be dark and sharp; here both are pale.
2. **The moustache has become side whiskers** up to the ears, in solid clumps. In the picture it hangs free beside the chin and the jaw is shaven. Close up this is the least real part of him.
3. Close up (2 to 3 m) the skin has a fine cracked pattern, strongest on the arms, a little like dry hide. Not seen from 15 m.
4. The apron is darker than in the picture, its rust-brown wear mostly gone. In the game's light it can pass for waxed cloth.
5. The face is browner and harder than the approved one.

Cut to 30,000 triangles and 2K he looks the same from the game's camera, and nearly so at 2 m (the skull's outline shows corners).

## Can he move like our masked men

Yes. One closed skin, arms clear of the body, legs apart, the apron's split open. Bound in Blender to the Haulers' main bone names (without `Breath`, `Braid`, twist, thumb, finger-tip and toe bones), joints set to his measures, with the eight `Skirt` strips for the apron and automatic weights: no corner without a bone. Arms down, a long stride and a bent arm hold without tearing. That is a test of bending, not a finished rig: `js/man-pose.js` and its clips were not run on him.

What it takes, as for the Foreman (`../world-foes/README.md`): `1_shape.mjs` with `h1.85` and facing `+z`; a `rig.py` of his own (he is 1.85 m and lean, a Hauler 1.95 m); `4_weights.py` fitted to him, since its rules for skirt, braid and leaf are written for a Hauler's measures and colours; `5_near.mjs` at about 30,000 with the head kept fine, bake, pack. Then clips of his own trade, the left "hand" kept stiff (the tongs have no fingers; they could open on a joint of their own) and the sledge as its own file in the right. Meshy's own rigging (5 credits) was not tried: it brings its own skeleton, not ours.

## Cleaning before the game

- Stone: only what Tripo's need (thin, pack, set on its foot). Tell the painter of the picture how deep it is, or give two views.
- Sledge: thin to about 1,500 and pack. Its wood grain is coarse.
- Man: cut the whiskers off the jaw and lay the moustache as hair strips or a finer shape; paint or replace the left eye (separate eyeballs, if he is to look about); calm the normal picture on the skin; warm the apron; then rig.

## What the other four would cost

A person with the Smith's settings 40, the carried thing 30: **70 each, 280 for the fur trader, caravan master, miller and herb seller with their things**. One second try for every body: 160 more, 440 at most. The balance is 1,896.

Before they are sent: the face is a tenth of the sheet's height, so the service sees little of it. Sheets with a larger head, or a close view of the head as a third picture, may cure eyes and hair; that is a guess, not tried. Try it on the Smith first (40). The herb seller is the hardest: loose red hair, and a young, pretty face forgives nothing that an old smith's does.
