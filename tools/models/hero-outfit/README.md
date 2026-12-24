# The bodiless hero's outfit

The hero has no body. Approved by the owner on 24 Dec 2026 from his own concept picture and matching ChatGPT views of each item.

- `parts.py` repairs the Meshy models (opens the coat, sews in a lining, recolours the hat), `build.py` assembles them, `bake.py` fits them to the hero skeleton and writes `game/hero/outfit.json` with its pictures. They expect the Meshy GLBs in `raw/` and the ChatGPT views in `img/`, which are kept out of Git.
- Meshy 7.5 tasks: hat 01a2a41e-1f87-7557-8795-f1c6d01617d5, coat 01a2a41e-2bd9-777d-84b8-2395ff220a79, belt 01a2a41e-38f0-75fc-af6e-e62041d0eaf4, boot 01a2a41e-408d-72a4-baf0-b90ed8f05cd0, gripping glove 01a2a41e-4e18-72cb-b391-3dce379db0b6, open glove 01a2a41e-5548-7100-a870-4c321d1ab6fd.
- In the game: `js/hero.js` puts the pieces on the bones, `js/coat.js` moves the skirt. About 50,000 triangles. Skeleton, moves, attacks and weapon grips are unchanged; the grip sits 4 cm further from the wrist so the glove floats clear of the sleeve.
- The old Penitent body, cloak and halo are in Git history before this change.
