# What the Vista is made of

Everything from outside is listed here. All Poly Haven assets are CC0 1.0 (public domain, no attribution required): https://polyhaven.com/license . The licence covers use, change and sale. They were fetched and repacked by `tools/vista/fetch.mjs`.

## Textures (Poly Haven, CC0)
Colour, normal, and a packed map (R occlusion, G roughness, B height), 1K or 2K.

| Name | Author | Source |
|---|---|---|
| Rock Face 03 | Dario Barresi, Rico Cilliers | https://polyhaven.com/a/rock_face_03 |
| Rock Tile Floor | Charlotte Baglioni | https://polyhaven.com/a/rock_tile_floor |
| Rough Linen | colormass, Rico Cilliers | https://polyhaven.com/a/rough_linen |
| Rust Coarse 01 | Dimitrios Savva, Rico Cilliers | https://polyhaven.com/a/rust_coarse_01 |
| Snow 02 | Rob Tuytel | https://polyhaven.com/a/snow_02 |

## Models (Poly Haven, CC0)
Geometry packed with meshopt, textures as WebP.

| Name | Author | Source |
|---|---|---|
| Mountainside | Dario Barresi, Rico Cilliers | https://polyhaven.com/a/mountainside |
| Namaqualand Boulder 03 | Jenelle van Heerden, Dario Barresi | https://polyhaven.com/a/namaqualand_boulder_03 |
| Namaqualand Boulder 04 | Jenelle van Heerden | https://polyhaven.com/a/namaqualand_boulder_04 |
| Namaqualand Cliff 02 | Dario Barresi, Rico Cilliers | https://polyhaven.com/a/namaqualand_cliff_02 |
| Rock Face 01 | Dario Barresi | https://polyhaven.com/a/rock_face_01 |
| Rock Face 02 | Dario Barresi, Rico Cilliers | https://polyhaven.com/a/rock_face_02 |
| Rock Moss Set 01 | Kless Gyzen | https://polyhaven.com/a/rock_moss_set_01 |

## Sky (Poly Haven, CC0)

| Name | Author | Source |
|---|---|---|
| Belfast Sunset (Pure Sky) | Greg Zaal, Dimitrios Savva, Jarod Guest | https://polyhaven.com/a/belfast_sunset_puresky |

## Shrine props
The knight, the alcove, the brazier, the posts, the waymarker and the bridge: made by the studio, partly with Meshy. The small dressing (lantern, crooks, torch, candles, ribbons, swords, offerings, thorn, grass, crows): modelled by the studio in code, with Poly Haven textures (CC0). Sources and licences are in `assets/shrine/props/CREDITS.md`.

## Sound
Wind, fire, chains, cloth, steps, drips, snow slides and crows in `snd/`, played by `js/sound.js`. Sources and licences are in `snd/` (see the credits file there).

## Made here
Shrine yard (`js/place.js`): mountain, crevasse, steps, icicles, drifts, coals. What moves (`js/life.js`): how chains, ribbons, lanterns and crows move. Flames and sparks (`js/fire.js`). The wind (`js/wind.js`). The wanderer (`js/subject.js`). Noise textures, blue noise (`tools/vista/blue.mjs`), flame simulation, rain, snow, fog, footprints and all shaders.

## Code
| What | Licence | Source |
|---|---|---|
| three.js r188 and its GLTFLoader, HDRLoader, BufferGeometryUtils, SkeletonUtils | MIT (`lib/LICENSE`) | https://github.com/mrdoob/three.js |
| meshopt decoder (shipped with three.js) | MIT | https://github.com/zeux/meshoptimizer |

Published techniques used in the shaders, written for this project: AgX tone curve (Troy Sobotka, polynomial fit by Benjamin Wrensch), visible normal sampling (Heitz), split sum approximation (Karis), visibility bitmask occlusion (Therrien et al.), multi-bounce occlusion (Jimenez et al.), highlight widening by normal curvature (Tokuyoshi and Kaplanyan), surface nets (Gibson) for the rock volume.
