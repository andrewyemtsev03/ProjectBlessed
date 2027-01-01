# The Grace twin blade

`twinblade.glb`, 2.1 MB, 26,880 triangles, one 2048 set of maps (WebP). After `design/approved/items/twinblade-grace.png`. Made by `tools/vista/weapons/twinblade/grace/`.

- **Frame:** metres. The middle of the gilded ring is the origin, the haft runs along +Y, the front looks to +Z. Same grip axis as the Chaos one and the other held weapons.
- **Size:** y -1.150 to 1.150. The blades are 198 mm across at their shoulders (y ±.503), about 115 mm in the middle, 22 to 24 mm thick at the channel's lips and ground to under 1 mm at both edges.
- **Both ends are the same:** the lower half is the upper one turned half about Z. The points lie on the axis: (0, 1.150, 0) and (0, -1.150, 0). Both edges of either blade cut.
- **Grip:** bone, 46 mm thick, from the ring (y ±.02) to y ±.25. Gilded rings to about ±.29, feathers from there to about ±.50.
- **For `ITEMS` (js/held.js):** `two:true`; the striking part begins at y .50 and ends at 1.15, and the same below. Right hand at the origin; for the left, `left` up to .20 stays on the bone (at the Harvester's .42 it holds the feathers).

| Node and mesh | Material | What |
|---|---|---|
| `steel` | `grace_steel` | the blades |
| `gilt` | `grace_gilt` | feathers, rings |
| `bone` | `grace_bone` | the grip |
| `channel` | `grace_channel` | the gold channel down the middle of each blade, both faces |

All four are under the node `twinblade-grace` and share `grace_base`, `grace_orm`, `grace_normal`.

**The channel:** only `grace_channel` has an emissive map, `grace_channel_emissive`: pale gold, nearly white where it is hottest, black outside the channel; emissive factor 1,1,1. With `glow` in `ITEMS` the game's `item.glow` and `item.swell` drive it. `channel-mask.webp` is the same in white (same uv), for a shader that brings its own colour. At rest it is a quiet metal gold on purpose. Front and back of a blade share one piece of the picture, left and right do not.
