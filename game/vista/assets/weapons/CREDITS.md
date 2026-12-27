# Weapons

Bare, as they are: no snow, no blood, no light in them. Metres, the middle of the grip at the origin, blade along +Y, its flat to +Z. Any of them drops into `hand_l` or `hand_r` of the hero at 0,0,0 without a turn. Written by `tools/vista/hero/weapons.mjs`, the thornblade by `tools/vista/hero/thorn.mjs`.

| File | Length | Blade from, to (y) | Triangles | Where it comes from |
|---|---|---|---|---|
| `dagger.glb` | 0.44 m | .062, .358 | 10,444 | Modelled and its blade painted by the studio in code. Iron and leather textures are those of `../shrine/props/sword_a.glb` (see the credits there) |
| `longsword.glb` | 1.27 m | .10, 1.118 | 3,000 | The hero's own sword out of `../hero/hero.glb` (see the credits there), points and textures unchanged |
| `thornblade.glb` | 1.75 m | .22, 1.335 | 76,730 | The Thorn-iron blade, for both hands: the left one .20 m below the right. Modelled and all its surfaces painted by the studio in code, branch for branch after `design/approved/weapon-thorn-iron-blade.png`; nothing from elsewhere. Its material `thorn_heart` glows, in the cracks only |

The torch is `../shrine/props/torch.glb`. It already lies in the same frame: grip at the origin, head at y .30 to .51.
