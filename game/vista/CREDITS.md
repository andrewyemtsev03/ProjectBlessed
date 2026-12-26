# What the Vista is made of

Everything from outside is listed here. All Poly Haven assets are CC0 1.0 (public domain, no attribution required): https://polyhaven.com/license . The licence covers use, change and sale. They were fetched and repacked by `tools/vista/fetch.mjs`.

## Textures (Poly Haven, CC0)
Colour, normal, and a packed map (R occlusion, G roughness, B height), 1K or 2K.

| Name | Author | Source |
|---|---|---|
| Cobblestone Floor 07 | Rob Tuytel | https://polyhaven.com/a/cobblestone_floor_07 |
| Plastered Stone Wall | Rob Tuytel | https://polyhaven.com/a/plastered_stone_wall |
| Rock Wall 08 | Amal Kumar | https://polyhaven.com/a/rock_wall_08 |
| Roof Slates 03 | Rob Tuytel | https://polyhaven.com/a/roof_slates_03 |
| Rough Wood | Rob Tuytel | https://polyhaven.com/a/rough_wood |
| Rust Coarse 01 | Dimitrios Savva, Rico Cilliers | https://polyhaven.com/a/rust_coarse_01 |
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
| Nettle Plant | Rob Tuytel, Rico Cilliers | https://polyhaven.com/a/nettle_plant |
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
| Overcast Soil (Pure Sky) | Jarod Guest, Sergej Majboroda | https://polyhaven.com/a/overcast_soil_puresky |

## Made here
House, walls, gate pillars, roof slates, brazier, coals, cart wheel, plinth, chopping block and lane buildings (`js/place.js`, `js/kit.js`), leaded glass, puddle map, noise textures, blue noise (`tools/vista/blue.mjs`), flame simulation, rain, and all shaders.

## Code
| What | Licence | Source |
|---|---|---|
| three.js r188 and its GLTFLoader, HDRLoader, BufferGeometryUtils, SkeletonUtils | MIT (`lib/LICENSE`) | https://github.com/mrdoob/three.js |
| meshopt decoder (shipped with three.js) | MIT | https://github.com/zeux/meshoptimizer |

Published techniques used in the shaders, written for this project: AgX tone curve (Troy Sobotka, polynomial fit by Benjamin Wrensch), visible normal sampling (Heitz), split sum approximation (Karis), visibility bitmask occlusion (Therrien et al.), multi-bounce occlusion (Jimenez et al.).
