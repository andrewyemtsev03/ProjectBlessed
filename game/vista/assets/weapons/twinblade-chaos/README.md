# The Chaos twin blade

`twinblade.glb`, 2.3 MB, 29,972 triangles, one 2048 set of maps (WebP). After `design/approved/items/twinblade-chaos.png`. Made by `tools/vista/weapons/twinblade/`.

- **Frame:** metres. The middle of the grip is the origin, the haft runs along +Y, the front looks to +Z. Same as the other held weapons.
- **Size:** y -1.150 to 1.150, x ±0.194, z ±0.069. The blades are 19 mm thick in the middle and ground to about 1 mm at the edge.
- **Both ends are the same:** the lower half is the upper one turned half about Z, so the front stays the front. The upper point is at (.194, 1.150, 0), the lower at (-.194, -1.150, 0). The upper blade's outer, cutting curve looks to -X, the lower one's to +X: turning it counter-clockwise seen from the front leads with the outer curves.
- **Grip:** leather from y -.317 to .317, 41 mm thick, with an iron band in the middle (y ±.05). Iron collars from there to about ±.45, claws to about ±.72, blades from there out.
- **For `ITEMS` (js/held.js):** `two:true`; the striking part begins at y .70 and ends at 1.15, and the same below. Right hand at the origin; for the left, `left` .20 to .28 stays on the leather.

| Node and mesh | Material | Triangles |
|---|---|---|
| `steel` | `twinblade_steel` | 26,902 |
| `hide` | `twinblade_hide` | 364 |
| `seam` | `twinblade_seam` | 2,706 |

All three are under the node `twinblade` and share `twinblade_base`, `twinblade_orm`, `twinblade_normal`.

**The seam:** only `twinblade_seam` has an emissive map, `twinblade_seam_emissive`: violet, paler where it is hottest, black outside the seam; emissive factor 1,1,1. With `glow` in `ITEMS` the game's `item.glow` and `item.swell` drive it. `seam-mask.webp` is the same in white (same uv), for a shader that brings its own colour. Nothing else gives light, and no light is painted into the colours.
