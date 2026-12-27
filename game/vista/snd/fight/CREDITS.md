# Sound credits: the fights

**After the first listening these were made anew, from other recordings, by Marek for Project Blessed** (CC0, table at the end; recipe `tools/vista/sound/fight/build_fight.py`): `fallen0`, `raise0-2`, `clank0-4`, `dent0-4`, `wheel/strain0-2`, `wheel/stud0-5`, `wheel/small*`, `hand/handslosh0-2`, `hand/handhit0-2`, `hand/handclink0-2`, `hand/handsmash0`, `door/hinge0-2`, `door/light_out0`, `crow/crowopen0-1`, `crow/crowhit0-2`, `crow/wings0-3`, and everything in `weapon/`. In `door/gate0-1` the first third of a second is still the old file (Kenney, CC0), the rest is new. What stood there before is kept in `tools/vista/sound/fight/old/`. The new sounds that nothing plays yet are listed in `WIRING.md`.

What follows is about all the other files, which are as they were.

Copied unchanged from `game/snd/` (the painted game), played by `game/vista/js/fight-snd.js`.
According to `game/js/audio.js` all of these are public domain (CC0): Kenney, Versilian Community Sample Library, SFX Kit by Wyzowl. (Its two CC BY recordings, rain and thunder, are not used here.)

`wheel/`: the Broken Wheel's recordings, copied unchanged from `game/snd/` on `origin/feature/enemies-polish` (there `wa*.wav`, `oak*.wav`; made by `tools/wheel/sounds.py` on that branch). Sources named there: FilmCow Royalty Free Sound Effects Library (free in any game, no credit needed) and SFX Kit by Wyzowl (CC0).

`crow/`: the Scythecrow's recordings, copied unchanged from `game/snd/` on `origin/feature/enemies-polish` (there `crow*.wav`, `wings*.wav`). `tools/crow/sounds.py` on that branch mixed `crow*` from recordings the painted game already had: FilmCow Royalty Free Sound Effects Library, SFX Kit by Wyzowl (CC0) and the CC0 sources named in its `js/audio.js`; `wings` is one of those itself. They hold no voice: the caws in this fight are the Vista's own raven recordings (`game/vista/snd/`), and a stroke that lands on his wood is `wheel/oak`.

`door/`: the Last Door's recordings, copied unchanged from `game/snd/` on `origin/feature/enemies-polish` (there `hinge*`, `gate*`, `shut*`, `pound*`, `latch*`, `light_out*`, `draught*`, `topple*`). `tools/last-door/sounds.py` on that branch cut them: doors, latch, wood and low booms are Kenney's (CC0); a knock and a plank come from the painted game's CC0 sources. **`draught0` (the draught) is made from the game's own rain recording by alex36917 (Freesound, CC BY, edited, as `game/index.html` names it), slowed and filtered: alex36917 has to be named wherever the game names its sources.** A stroke that lands on his oak is `wheel/oak`.

`hand/`: the Bottled Hand's recordings, copied unchanged from `game/snd/` on `origin/feature/enemies-polish` (there `hand*.wav`; made by `tools/hand/sounds.py` on that branch). Sources named there: glass, splash, drip and chalk from SFX Kit by Wyzowl (CC0); stone, claws, flesh and wood from what the painted game already has in `game/snd/`.


`lady/`: Our Lady's recordings, copied unchanged from `game/lady/snd/` on `origin/feature/bosses-lady-polish` (made by `tools/lady/sounds.py` on that branch). Sources named there: glass from Kenney's Interface Sounds (CC0); air, low booms and the slide of glass from SFX Kit by Wyzowl (CC0); steps and slams of stone from what the painted game already has in `game/snd/`. None of them is a note or a voice.

## The recordings of the new ones

Every one is marked Creative Commons 0 (public domain dedication, https://creativecommons.org/publicdomain/zero/1.0/) on its archive.org page, checked in the item's own licence field when it was downloaded (2026-12-27). Nothing comes from a game and no licence asks for a credit; they are listed because they earned it. They were cut, slowed or sped up, filtered, layered and levelled; no tone is synthesised.

| recording | used in | by | page |
|---|---|---|---|
| SNOWImpt_Body falls in hard snow_CS_USC | fallen | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/SSE_Library_SNOW |
| DIRTMvmt_Falling rock & dirt debris_CS_USC | wheel/smallskid, weapon/thornbury | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/SSE_Library_DIRT_SAND |
| ICECrsh_Cement slab falling onto ice; ice crash;_CS_USC | weapon/thornbury | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/SSE_Library_ICE |
| ROCKCrsh_Heavy stone falling onto stone_CS_USC | wheel/stud, weapon/thornbury, weapon/thornfree | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/SSE_Library_ROCKS |
| AIRBrst_Carbon dioxide fire extinguisher; long blast_CS_USC | door/light_out | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/SSE_Library_AIR |
| R21-40b-Bird Wings Flapping | crow/wings | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Animals_Birds |
| R18-34-Drag Body Across Floor | wheel/smallskid | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Foley_Props_2 |
| R18-13-Heavy Clothing Movement in Room | fallen | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Foley_Props_2 |
| R16-33-Chains Dragging | raise, clank | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Metal |
| CERMCrsh_Pottery fall and breaks; several takes_CS_USC | hand/handsmash | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/SSE_Library_CERAMICS |
| FIREBurn_Fire burning with rumble; without crackle_CS_USC | door/light_out | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/SSE_Library_FIRE |
| R27-33-Torch Pulled Back and Forth | door/light_out, weapon/thornswing, weapon/torchbell, weapon/torchwood, weapon/torchglass | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Fire |
| R30-09-Fires Burns Wood and Metal Crackling | door/light_out | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Fire |
| R28-09-Big Glass Breaks | hand/handsmash | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Crashes |
| GLASBrk_Coca Cola Bottle Smash_Nicholas Judy_TDC | hand/handhit, weapon/daggerglass | Nicholas A. Judy, The Designer's Choice | https://archive.org/details/Designers-Choice-Collection-Glass |
| R28-10-Many Bottles Break | hand/handhit, hand/handclink, hand/handsmash, weapon/thornglass, weapon/swordglass, weapon/daggerglass | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Crashes |
| GLASCrsh_Small glass breaks_CS_USC | hand/handhit, hand/handclink, hand/handsmash, weapon/thornglass, weapon/swordglass, weapon/daggerglass, weapon/torchglass | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/SSE_Library_GLASS |
| R15-86-Clinking and Bottle Down | hand/handslosh, hand/handhit, hand/handclink, weapon/thornglass, weapon/swordglass, weapon/daggerglass, weapon/torchglass | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Foley_Props_1 |
| R28-32-Bottles Moving on Wood Surface | hand/handsmash, weapon/torchglass | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Foley_Props_5 |
| R26-22-Hitting Objects on Stone Wall with Breakage | hand/handhit, weapon/thornglass | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Foley_Props_4 |
| R27-24-Crashes - Wood and Glass | door/light_out | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Crashes |
| R09-60-Furnace Flame | door/light_out | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Fire |
| R28-55-Thumps on Large Hollow Wooden Surface | weapon/torchwood | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Impacts |
| R23-63-Horses in Mud | hand/handslosh, hand/handsmash | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Animals_Horses_4 |
| R25-21-Muddy Footsteps with Bridle Rattles | hand/handslosh | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Footsteps_4 |
| LIQMisc-OIL WELL_Oil well gushing_CS_USC | hand/handslosh | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/SSE_Library_LIQUID_MUD |
| R15-06-Hitting the Back of an Axel | wheel/stud | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Foley_Props_1 |
| METLImpt_Metal barrel being hit with wooden hammer;_CS_USC | clank | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/SSE_Library_METAL |
| R27-37-Metal Clanks and Hits | fallen, dent, wheel/smalldeath, weapon/thornswing, weapon/thornbell | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Metal |
| METLImpt_Metal objects hitting and fall_CS_USC | fallen | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/SSE_Library_METAL |
| METLImpt_Metal hits against metal; foley_CS_USC | fallen, clank, dent, wheel/smallhop, wheel/smallclash, crow/crowopen, weapon/thornfree, weapon/thornbell, weapon/daggerbell | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/SSE_Library_METAL |
| R27-41-Metal Gear Rattles on Army | fallen | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Foley_Props_5 |
| R27-43-Metal Gear Rattles on Army | fallen | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Foley_Props_5 |
| METLMvmt-GIRDERS_Steel girders wrench and tear; creaking metal_CS_USC | raise, wheel/strain, weapon/thornswing, weapon/thornheave | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/SSE_Library_METAL |
| R27-05-Foley Hits - Leather Wood Metal | fallen | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Foley_Props_4 |
| R27-04-Knives Hit and Slide | weapon/swordwood, weapon/swordglass, weapon/daggerbell | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Foley_Props_4 |
| R19-29-Banging, Open and Close Large Metal Door | raise, weapon/thornbury, weapon/thornbell | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Impacts |
| METLImpt_Misc metal hitting metal; good tone; bad_CS_USC | dent | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/SSE_Library_METAL |
| R16-43-Metal Rattling and Dragging | wheel/strain, door/hinge, door/gate | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Metal |
| R26-20-Foley Saddle Leather and Chains | weapon/thornheave | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Foley_Props_4 |
| DIRTMisc_Digging with shovel; poking ground_CS_USC | wheel/stud, wheel/smallskid, wheel/smallhop, wheel/smalldeath, weapon/thornbury, weapon/thornfree, weapon/daggerwood | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/SSE_Library_DIRT_SAND |
| METLImpt-Samsung Galaxy Smartphone, CU_Sledgehammer, Two Shovels, Hubcap_Nicholas Judy_TDC | clank, dent, weapon/thornbell | Nicholas A. Judy, The Designer's Choice | https://archive.org/details/Designers-Choice-Collection-Metal |
| METLFric_Sliding metal scrapes_CS_USC | fallen, dent, wheel/strain, wheel/smallskid, wheel/smallclash, crow/crowopen, weapon/thornswing, weapon/thornheave, weapon/thornbury, weapon/thornfree, weapon/thornbell, weapon/thornwood, weapon/thornglass, weapon/daggerbell | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/SSE_Library_METAL |
| R19-46-Wood Hitting Metal Clang | raise, clank, dent, weapon/thornbell, weapon/daggerbell, weapon/torchbell | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Metal |
| R26-14-Hitting Metal with Wood. | weapon/torchbell | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Metal |
| FIREBurn_Fire burning in cornfield_CS_USC | door/light_out, weapon/torchbell, weapon/torchwood, weapon/torchglass | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/SSE_Library_FIRE |
| R22-38-Crush Leaves and Twigs | crow/crowhit | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Foley_Props_3 |
| R09-33-Creaky Rattling Door | door/light_out | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Creaks |
| R28-56-Sand Bags Dropped onto Wood Floor | fallen, dent, wheel/smallhop, wheel/smalldeath, hand/handhit, hand/handsmash, door/light_out, crow/crowhit, weapon/thornbury, weapon/thornbell, weapon/thornwood, weapon/thornglass, weapon/swordwood | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Impacts |
| R18-06-Straw or Brush Rattles and Crackles | crow/crowhit | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Foley_Props_2 |
| R17-25-Dragging and Sliding | wheel/smallskid | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Footsteps_4 |
| R26-10-Shaking Heavy Cloth | crow/crowhit, crow/wings | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Foley_Props_3 |
| R24-18-Tent or Tarp Whoosh | weapon/thornswing | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Foley_Props_3 |
| VEHWagn_Large wood rattles; wagon hitting big bumps_CS_USC | wheel/smallhop, wheel/smallclash, door/light_out | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/SSE_Library_VEHICLES |
| R10-52-Large Object Dragged on Ground | weapon/thornfree | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Foley_Props_1 |
| R22-28-Wood and Metal Movement - Wagon or Room | wheel/stud, wheel/smallhop, wheel/smalldeath, weapon/daggerwood | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Wagons |
| WINGMisc-CU_Bat Wings, Flapping_Nicholas Judy_TDC | crow/wings | Nicholas A. Judy, The Designer's Choice | https://archive.org/details/Designers-Choice-Collection-Wings |
| R27-18-Axe Hits Wood Door | weapon/thornwood | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Impacts |
| BOATMisc-CREAKS_Boat creaking_CS_USC | wheel/strain | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/SSE_Library_BOATS |
| R27-09-Sticks or Bones Break | hand/handhit, hand/handclink, weapon/thornglass, weapon/swordglass, weapon/daggerglass | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Foley_Props_4 |
| WOODImpt_Wooden barrel drop; several_CS_USC | wheel/strain, wheel/smallclash | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/SSE_Library_WOOD |
| R26-04-Castle Door or Gate | door/hinge | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Doors |
| R22-32-Chop and Smash Wood Objects | wheel/smallclash, crow/crowhit, weapon/swordwood | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Foley_Props_2 |
| R29-47-Giant Door Creaks and Rattles | wheel/strain, door/hinge, door/gate | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Creaks |
| WOODImpt_Cutting or chopping with large knife or machete_CS_USC | weapon/swordwood, weapon/daggerwood | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/SSE_Library_WOOD |
| R27-08-Snap and Break Large Stick or Limb | wheel/strain, wheel/smalldeath, crow/crowhit, weapon/thornwood, weapon/daggerwood | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Foley_Props_4 |
| R26-06-Large Wood Object Put onto Wood Floor | crow/crowopen, weapon/torchwood | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Foley_Props_3 |
| WOODImpt_Battering ram hits castle door; big wooden_CS_USC | door/light_out | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/SSE_Library_WOOD |
| R26-23-Smashing Wood on Wall | wheel/strain, wheel/smalldeath, weapon/thornwood | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Foley_Props_4 |
| R27-16-Wood Splinters and Creaks | wheel/strain, wheel/smalldeath, wheel/smallclash, crow/crowhit, weapon/thornwood, weapon/swordwood | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Creaks |
| R26-05-Very Large Door Creaks | wheel/strain, wheel/smallhop, door/hinge, door/gate, door/light_out, crow/crowopen | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Creaks |
| R27-11-Water Splash Into and Out of Tub. | hand/handslosh, hand/handhit, hand/handsmash | USC School of Cinematic Arts / Sunset Editorial | https://archive.org/details/Red_Library_Water_2 |
