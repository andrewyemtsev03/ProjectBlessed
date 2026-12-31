# The hit: what is seen where a blow lands

One place for everybody: `game/vista/gpu/hit-fx.js`, shaders `gpu/wgsl/hit-*.wgsl` (what each does stands at the head of the file).

- **Who is made of what**: `MADE` in hit-fx.js, one line for each fight, asked with the target that was struck. A new enemy: add it there. Unknown ones on the roads are flesh.
- **Where it hangs**: `Hits.listen` wraps `Armed.land`, so every swung weapon, chain and pair move comes through. Guns (own fire) and iced bodies (own shards) are left out. It reads the rules and changes none.
- **The slots**: `L` has 24 fixed places (`MOST`). What the card found out about a hit (the point of skin, the light) lies at the same place in the buffer `hits found`: never shift the list, or a hit loses its place and is not seen.
- **Blood** is a sheet, not grains: 2 x 9 strips (a third leaf, the far jet, only on a kill) whose joints each fly on their own arc; the picture on it is torn by its age. Loose drops go with it. Everything is over by 1.4 s.
- **A kill**: most fights hand over a copy of the one struck, with the health from before the blow, so `listen` asks again after `land`. It throws more, larger and farther pieces, dust from the ground, and `falls`: up to seven small records (`leak`) along the way the body flies, for .9 s. The throw itself is the rules' (js/hit-force.js).
- **The flash**: `met` sets `fx.spark` and moves the lamp of the blow (`stage.hitAt`); the show lets it go out by itself in a few pictures. Hard bodies always, flesh only from heavy blows, and never in the sun, where it would bleach what flies.
- **`Hit.u`**: x how large a wound he can have (small bodies less), y a leak, z a great body (the blood comes back out at who struck), w he hangs over the place where he is struck: it is searched across the view, never on the hero (great bodies and the Beast).
- **The way of the blade**: `plain()` in edge.wgsl (the right hand's own cut) and pair-cut.wgsl (the ways of both hands). Dark steel threads that cover, a few that have the light: that is why it reads on sand in the sun. `Blade.step` (js/fight-show.js) puts its joints where the point went far and keeps the blade's length, so the way is round also after a held blow. Every one-handed sword and dagger blow is drawn by pair-cut.wgsl, fed by `cuts` in pair-fx.js: the strip reaches a little past the point, is broad behind the iron and draws out to its tip, and `k` over 1 (how fast the point goes) gives the edge its short light. After the cut only the newest place of `hero.sweep` counts: the ones between are the clip's and know nothing of js/hero-feel.js.

Look at it: `blow(name,{l,r,how,d,n,charge,hp,id,from},frames,k)` and `fill(hp)` in `shore-fire.mjs`, for example

    node tools/vista/fight/shore-fire.mjs <out> --tier Medium --query "enemy=dead" "a:fill();return blow('s',{r:'longsword',how:'r',d:.9,from:45},[2,7,16,40],.3)"
