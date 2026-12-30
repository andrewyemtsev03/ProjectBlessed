# Weapons

Bare, as they are: no snow, no blood, no light in them. Metres, the middle of the grip at the origin, blade along +Y, its flat to +Z. Any of them drops into `hand_l` or `hand_r` of the hero at 0,0,0 without a turn. Written by `tools/vista/hero/weapons.mjs`, the thornblade by `tools/vista/weapons/tripo/finish.mjs`.

| File | Length | Blade from, to (y) | Triangles | Where it comes from |
|---|---|---|---|---|
| `dagger.glb` | 0.44 m | .062, .358 | 10,444 | Modelled and its blade painted by the studio in code. Iron and leather textures are those of `../shrine/props/sword_a.glb` (see the credits there) |
| `longsword.glb` | 1.27 m | .10, 1.118 | 3,000 | The hero's own sword out of `../hero/hero.glb` (see the credits there), points and textures unchanged |
| `thornblade.glb` | 1.75 m | .22, 1.345 | 33,970 | The Thorn-iron blade, for both hands: the left one .20 m below the right. Shape generated with Tripo (HD v3.5, 2026-12-27) from the studio's own picture, repainted from the approved `design/approved/weapon-thorn-iron-blade.png`; stood in his hands, made bolder, thinned out and its surfaces set by the studio (`tools/vista/weapons/tripo/`). Its material `thorn_heart` glows, in the cracks only. The one built by hand before it: `tools/vista/hero/src/thornblade-hand.glb` |
| `pistol.glb` | 0.49 m | no blade, see below | 29,800 | Cinder Maw. Modelled in code by the studio over the approved `design/approved/weapon-cinder-maw.png`, whose own paint is its surface; what the painting does not show (top, underneath, back) comes from `tools/vista/weapons/cinder-maw/materials.png`, painted for this with ChatGPT. No 3D service, nothing from outside |
| `fategun.glb` | 0.49 m | no blade | 29,800 | Severance, the Fate gun. `pistol.glb` with its own surface laid out anew by `tools/vista/weapons/fate-gun/make.mjs`: pale steel, mother-of-pearl, pearl light in the seams. Shape and normals are the same. |
| `widowhook.glb` | .60 m and its chain | the crescent | 66,700, 30,600 of them in his hand | The Widow's Hook. Modelled and coloured in code by the studio after the owner's chosen picture (`tools/vista/weapons/widowhook/`). No 3D service, nothing from outside. His clip `../hero/hook.json` was made there as well |
| `../harvester/scythe.glb`, `death.glb` | 2.05 m; Death of height 1 | the blades | 26,000; 45,900 | The Chaos Harvester and its spirit. Shapes and surfaces generated with Tripo (HD v3.5, 2026-12-30) from the studio's own pictures `design/harvester/{scythe,death}-ref.png`, painted with ChatGPT after the owner's approved ones; reduced, baked and coloured by `tools/vista/weapons/harvester/` (`bake.py`, `finish.mjs`). The hero's moves `../harvester/moves.json` were set by hand there (`clips.mjs`) |

`pistol.glb` is held, not swung: the middle of the wound handle at the origin, the bore along +X, its top to +Y, for either hand. The empty `muzzle` sits in the middle of the mouth at .430, .067, 0 (`extras.radius`: .067 inside). Its material `maw_veins` is the red between the plates and has its own emissive picture. Written by `tools/vista/weapons/cinder-maw/`.

The torch is `../shrine/props/torch.glb`. It already lies in the same frame: grip at the origin, head at y .30 to .51.


`cards/<id>.webp`: the cards of the weapons. These models, drawn by the studio in the iron frame of its approved relic cards (`tools/vista/weapon-cards/make.mjs`); no new picture and no outside service. `cards/pistol.webp` is the approved painting itself, cut out, in the same frame (`tools/vista/weapons/cinder-maw/art.mjs`). `cards/widowhook.webp` is `design/widows-hook/hook-item.png` (painted for the project with ChatGPT) in the same frame (`tools/vista/weapons/widows-hook/art.mjs`).
