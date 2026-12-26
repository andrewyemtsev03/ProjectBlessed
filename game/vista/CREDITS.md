# What the Vista is made of

Everything from outside is listed here. All Poly Haven assets are CC0 1.0 (public domain, no attribution required): https://polyhaven.com/license . The licence covers use, change and sale. They were fetched and repacked by `tools/vista/fetch.mjs`.

## Textures (Poly Haven, CC0)
Colour, normal, and a packed map (R occlusion, G roughness, B height), 1K or 2K.

| Name | Author | Source |
|---|---|---|
| Cobblestone Floor 07 | Rob Tuytel | https://polyhaven.com/a/cobblestone_floor_07 |
| Plastered Stone Wall | Rob Tuytel | https://polyhaven.com/a/plastered_stone_wall |
| Rock Face 03 | Dario Barresi, Rico Cilliers | https://polyhaven.com/a/rock_face_03 |
| Rock Tile Floor | Charlotte Baglioni | https://polyhaven.com/a/rock_tile_floor |
| Rock Wall 08 | Amal Kumar | https://polyhaven.com/a/rock_wall_08 |
| Roof Slates 03 | Rob Tuytel | https://polyhaven.com/a/roof_slates_03 |
| Rough Linen | colormass, Rico Cilliers | https://polyhaven.com/a/rough_linen |
| Rough Wood | Rob Tuytel | https://polyhaven.com/a/rough_wood |
| Rust Coarse 01 | Dimitrios Savva, Rico Cilliers | https://polyhaven.com/a/rust_coarse_01 |
| Snow 02 | Rob Tuytel | https://polyhaven.com/a/snow_02 |
| Weathered Planks | Dario Barresi, Dimitrios Savva | https://polyhaven.com/a/weathered_planks |
| Worn Mossy Plasterwall | Amal Kumar | https://polyhaven.com/a/worn_mossy_plasterwall |

## Models (Poly Haven, CC0)
Geometry packed with meshopt, textures as WebP. The light bulbs in the two street lamps are removed when the place is built.

| Name | Author | Source |
|---|---|---|
| Dry Branches Medium 01 | Rico Cilliers | https://polyhaven.com/a/dry_branches_medium_01 |
| Fern 02 | Rob Tuytel, Rico Cilliers | https://polyhaven.com/a/fern_02 |
| Gothic Statue | Benny Weimer | https://polyhaven.com/a/gothic_statue |
| Kite Shield | Ulan Cabanilla | https://polyhaven.com/a/kite_shield |
| Large Castle Door | Tina | https://polyhaven.com/a/large_castle_door |
| Large Iron Gate | Josh Dean | https://polyhaven.com/a/large_iron_gate |
| Mountainside | Dario Barresi, Rico Cilliers | https://polyhaven.com/a/mountainside |
| Namaqualand Boulder 03 | Jenelle van Heerden, Dario Barresi | https://polyhaven.com/a/namaqualand_boulder_03 |
| Namaqualand Boulder 04 | Jenelle van Heerden | https://polyhaven.com/a/namaqualand_boulder_04 |
| Namaqualand Cliff 02 | Dario Barresi, Rico Cilliers | https://polyhaven.com/a/namaqualand_cliff_02 |
| Nettle Plant | Rob Tuytel, Rico Cilliers | https://polyhaven.com/a/nettle_plant |
| Rock Face 01 | Dario Barresi | https://polyhaven.com/a/rock_face_01 |
| Rock Face 02 | Dario Barresi, Rico Cilliers | https://polyhaven.com/a/rock_face_02 |
| Rock Moss Set 01 | Kless Gyzen | https://polyhaven.com/a/rock_moss_set_01 |
| Rock Moss Set 02 | Kless Gyzen | https://polyhaven.com/a/rock_moss_set_02 |
| Street Lamp 01 | Josh Dean | https://polyhaven.com/a/street_lamp_01 |
| Street Lamp 02 | Josh Dean | https://polyhaven.com/a/street_lamp_02 |
| Street Rat | Sean Buckley | https://polyhaven.com/a/street_rat |
| Wicker Basket 01 | Kuutti Siitonen | https://polyhaven.com/a/wicker_basket_01 |
| Wine Barrel 01 | James Ray Cock | https://polyhaven.com/a/wine_barrel_01 |
| Wooden Axe 03 | Ulan Cabanilla | https://polyhaven.com/a/wooden_axe_03 |
| Wooden Bucket 01 | James Ray Cock | https://polyhaven.com/a/wooden_bucket_01 |
| Wooden Bucket 02 | James Ray Cock | https://polyhaven.com/a/wooden_bucket_02 |
| Wooden Crate 01 | James Ray Cock | https://polyhaven.com/a/wooden_crate_01 |
| Wooden Lantern 01 | James Ray Cock | https://polyhaven.com/a/wooden_lantern_01 |

## Sky (Poly Haven, CC0)

| Name | Author | Source |
|---|---|---|
| Belfast Sunset (Pure Sky) | Greg Zaal, Dimitrios Savva, Jarod Guest | https://polyhaven.com/a/belfast_sunset_puresky |
| Overcast Soil (Pure Sky) | Jarod Guest, Sergej Majboroda | https://polyhaven.com/a/overcast_soil_puresky |

## Shrine props
The knight, the alcove, the brazier, the posts, the waymarker and the bridge: made by the studio, partly with Meshy. Sources and licences are in `assets/shrine/props/CREDITS.md`.

## Made here
Shrine yard (`js/place.js`): mountain, crevasse, steps, chains, ribbons, icicles, drifts, coals. The wanderer (`js/subject.js`). Rain yard (`js/place-rain.js`): house, walls, gate pillars, roof slates, brazier, coals, cart wheel, plinth, chopping block, lane buildings, leaded glass, puddle map. Noise textures, blue noise (`tools/vista/blue.mjs`), flame simulation, rain, snow, fog, footprints and all shaders.

## Code
| What | Licence | Source |
|---|---|---|
| three.js r188 and its GLTFLoader, HDRLoader, BufferGeometryUtils, SkeletonUtils | MIT (`lib/LICENSE`) | https://github.com/mrdoob/three.js |
| meshopt decoder (shipped with three.js) | MIT | https://github.com/zeux/meshoptimizer |

Published techniques used in the shaders, written for this project: AgX tone curve (Troy Sobotka, polynomial fit by Benjamin Wrensch), visible normal sampling (Heitz), split sum approximation (Karis), visibility bitmask occlusion (Therrien et al.), multi-bounce occlusion (Jimenez et al.), highlight widening by normal curvature (Tokuyoshi and Kaplanyan), surface nets (Gibson) for the rock volume.
