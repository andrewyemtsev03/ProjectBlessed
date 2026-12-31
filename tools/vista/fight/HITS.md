# The hit: what is seen where a blow lands

One place for everybody: `game/vista/gpu/hit-fx.js`, shaders `gpu/wgsl/hit-*.wgsl` (what each does stands at the head of the file).

- **Who is made of what**: `MADE` in hit-fx.js, one line for each fight, asked with the target that was struck. A new enemy: add it there. Unknown ones on the roads are flesh.
- **Where it hangs**: `Hits.listen` wraps `Armed.land`, so every swung weapon, chain and pair move comes through. Guns (own fire) and iced bodies (own shards) are left out. It reads the rules and changes none.
- **The slots**: `L` has ten fixed places. What the card found out about a hit (the point of skin, the light) lies at the same place in the buffer `hits found`: never shift the list, or a hit loses its place and is not seen.
- **Blood** is a sheet, not grains: 2 x 9 strips whose joints each fly on their own arc; the picture on it is torn by its age. Loose drops go with it. Everything is over by 1.4 s.
- **The way of the blade**: `plain()` in edge.wgsl (the right hand's own cut) and pair-cut.wgsl (the ways of both hands). Dark steel threads that cover, a few that have the light: that is why it reads on sand in the sun. `Blade.step` (js/fight-show.js) puts its joints where the point went far and keeps the blade's length, so the way is round also after a held blow.

Look at it: `blow(name,{l,r,how,d,n,charge,hp,id,from},frames,k)` and `fill(hp)` in `shore-fire.mjs`, for example

    node tools/vista/fight/shore-fire.mjs <out> --tier Medium --query "enemy=dead" "a:fill();return blow('s',{r:'longsword',how:'r',d:.9,from:45},[2,7,16,40],.3)"
