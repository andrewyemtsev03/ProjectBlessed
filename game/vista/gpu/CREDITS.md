# What the WebGPU version is made of

Everything it needs lies in this folder; nothing is loaded from the internet while it runs. Models, textures, sounds and the hero are those of the WebGL version (see `../CREDITS.md`, `../assets/shrine/CREDITS.md`).

| What | From | License |
|---|---|---|
| `lib/three.webgpu.js`, `three.core.js`, `three.tsl.js`, `three.nodes.js` | three.js r188, three.js authors, https://github.com/mrdoob/three.js | MIT (`lib/LICENSE`) |

All shaders in `wgsl/` were written for this game. The ideas behind them, with thanks:

- Screen space indirect light with visibility bitmasks: Therrien, Levesque, Gilet, 2023
- Sampling visible normals of rough mirrors: Dupuy, Benyoub, 2023
- Light probes with distances kept per direction: after Majercik and others (DDGI), 2019
- Split sum without a table, round lamps in mirrors: Brian Karis, 2013 and 2014
- Smoother highlights from curvature: Tokuyoshi, Kaplanyan, 2019
- Equi-angular sampling in fog: Kulla, Fajardo, 2012
- Film curve: AgX by Troy Sobotka, polynomial fit by Benjamin Wrensch
- Glare: the down and up filter of Jorge Jimenez, 2014
- Bounding boxes by surface area in bins: Ingo Wald, 2007
