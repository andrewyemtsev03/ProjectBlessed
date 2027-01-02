# What the Vista is made of

Everything from outside is listed here. All Poly Haven assets are CC0 1.0 (public domain, no attribution required): https://polyhaven.com/license . The licence covers use, change and sale. They were fetched and repacked by `tools/vista/fetch.mjs`.

## Textures (Poly Haven, CC0)
Colour, normal, and a packed map (R occlusion, G roughness, B height), 1K or 2K.

| Name | Author | Source |
|---|---|---|
| Rock Face 03 | Dario Barresi, Rico Cilliers | https://polyhaven.com/a/rock_face_03 |
| Rough Linen | colormass, Rico Cilliers | https://polyhaven.com/a/rough_linen |
| Rust Coarse 01 | Dimitrios Savva, Rico Cilliers | https://polyhaven.com/a/rust_coarse_01 |
| Snow 02 | Rob Tuytel | https://polyhaven.com/a/snow_02 |

## Sky (Poly Haven, CC0)

| Name | Author | Source |
|---|---|---|
| Belfast Sunset (Pure Sky) | Greg Zaal, Dimitrios Savva, Jarod Guest | https://polyhaven.com/a/belfast_sunset_puresky |

## Shrine props
The knight, the alcove, the brazier, the posts, the waymarker and the bridge: made by the studio, partly with Meshy. The small dressing (lantern, crooks, torch, candles, ribbons, swords, offerings, thorn, grass, crows): modelled by the studio in code, with Poly Haven textures (CC0). Sources and licences are in `assets/shrine/props/CREDITS.md`.

## The Reliquary Ossuary
The Bottled Hand's place (`assets/ossuary/`): made by the studio in code, with models generated with Tripo from sheets painted with ChatGPT after the approved picture, and Poly Haven textures (CC0). Sources and licences are in `assets/ossuary/CREDITS.md` and `assets/ossuary/props/CREDITS.md`.

## Red canyon court
The stone, sand, canyon and props of the Broken Wheels' fight place (`assets/court/`): made by the studio, the sculpted props partly with Tripo and ChatGPT, with Poly Haven textures (CC0). Sources and licences are in `assets/court/CREDITS.md`.

## The Lost Shore
The beach, its temple, statue and jungle (`assets/shore/`): made by the studio, the sculpted pieces with Tripo from pictures painted with ChatGPT, with Poly Haven textures (CC0). Sources and licences are in `assets/shore/CREDITS.md`.
The Drowned Steps, a carved landing in the sea (`assets/steps/`): made by the studio, its stones out of pictures painted with ChatGPT. Sources and licences are in `assets/steps/CREDITS.md`.
The bridge town, its lift, houses and gorge (`assets/town/`): made by the studio, the sculpted pieces with Tripo and the surfaces from pictures painted with ChatGPT. The ground behind its gates (`ground-*.webp`) is cut from `assets/world/grounds.avif`, trees, fence, rock and rushes there are those of the field, the shore and the open world. How: `tools/vista/town/README.md`.

## Hero
The owner's hero from the painted game (`js/hero.js`, `js/cape.js`, `assets/hero/`). Sources and licences are in `assets/hero/CREDITS.md`.

## Enemies
The Broken Wheel (`assets/wheel/`, `js/brokenwheel.js`): made by the studio, partly with Meshy, with Poly Haven textures (CC0). Sources and licences are in `assets/wheel/CREDITS.md`.

The Last Door (`assets/door/`, `js/lastdoor.js`): made by the studio, partly with Meshy, with Poly Haven textures (CC0). Sources and licences are in `assets/door/CREDITS.md`.

The Scythecrow (`assets/crow/`, `js/scythecrow.js`): made by the studio, partly with Meshy, with Poly Haven textures (CC0). Sources and licences are in `assets/crow/CREDITS.md`.

The Bottled Hand (`assets/hand/`, `js/bottledhand.js`): made by the studio, partly with Meshy. Sources and licences are in `assets/hand/CREDITS.md`.

Our Lady of the Fallen Window and her pillars (`assets/lady/`, `js/lady.js`): made by the studio, partly with Meshy and ChatGPT, with Poly Haven textures (CC0). Sources and licences are in `assets/lady/CREDITS.md`.

The plain skeleton (`assets/skeleton/`): made by the studio, partly with Tripo from pictures painted with ChatGPT. Sources and licences are in `assets/skeleton/CREDITS.md`.

The Sting-Tailed Beast (`assets/scorpion/`): made by the studio, partly with Tripo from pictures painted with ChatGPT. Sources and licences are in `assets/scorpion/CREDITS.md`.

## The two-headed serpent
The boss of the burning field (`assets/serpent/`): made by the studio, partly with Tripo from pictures painted with ChatGPT. Sources and licences are in `assets/serpent/CREDITS.md`.

## Relics
The Hanged Man's Hand (`assets/relics/hand/`): made by the studio, partly with Tripo from pictures painted with ChatGPT. Sources and licences are in `assets/relics/hand/CREDITS.md`.

The Giant's Bone, giant arms and grown weapons (`assets/relics/bone/`): made by the studio, partly with Tripo from pictures painted with ChatGPT. Sources and licences are in `assets/relics/bone/CREDITS.md`.
The Moth Lantern (`assets/relics/moth-lantern/`): made by the studio in code, with wings and bone surface from pictures painted with ChatGPT. Sources are in `assets/relics/moth-lantern/CREDITS.md`.

## Glassworks
The Last Door's glassworks (`assets/glassworks/`): made by the studio in code, partly with Tripo from pictures painted with ChatGPT, with Poly Haven textures (CC0). Sources and licences are in `assets/glassworks/CREDITS.md`.

## Ringers' gallery
The Bellwraith's ringing chamber (`assets/ringers/`): made by the studio in code, with Poly Haven textures (CC0). Sources and licences are in `assets/ringers/CREDITS.md`.

## Sound
Wind, fire, chains, cloth, steps, drips, snow slides and crows in `snd/`, played by `js/sound.js`. Sources and licences are in `snd/` (see the credits file there).

## Made here
Shrine terrain, stairs, cliffs and landing (`assets/shrine/`): made by the studio, sources and licences in `assets/shrine/CREDITS.md`. How the shrine is dressed and lit (`js/place-shrine.js`). The baked bounce light (`assets/shrine/bounce.bin`): calculated from our own scene by `tools/vista/bounce.mjs`. What moves (`js/life.js`): how chains, ribbons, lanterns and crows move. Flames and sparks (`js/fire.js`). The wind (`js/wind.js`). The wanderer (`js/subject.js`). Noise textures, blue noise (`tools/vista/blue.mjs`), flame simulation, rain, snow, fog, footprints and all shaders.

## Code
| What | Licence | Source |
|---|---|---|
| three.js r188 and its GLTFLoader, HDRLoader, BufferGeometryUtils, SkeletonUtils | MIT (`lib/LICENSE`) | https://github.com/mrdoob/three.js |
| meshopt decoder (shipped with three.js) | MIT | https://github.com/zeux/meshoptimizer |

Published techniques used in the shaders, written for this project: AgX tone curve (Troy Sobotka, polynomial fit by Benjamin Wrensch), visible normal sampling (Heitz), split sum approximation (Karis), visibility bitmask occlusion (Therrien et al.), multi-bounce occlusion (Jimenez et al.), highlight widening by normal curvature (Tokuyoshi and Kaplanyan), virtual point lights (Keller), sphere tracing of a distance volume (Hart).
