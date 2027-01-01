# New fight sounds, not played yet

Nothing in the code plays these. Loudness is settled in the files: play them at g 1, r 1 unless it says otherwise (r .95-1.05 is fine for variety). All mono 44.1 kHz wav, numbered from 0, and each starts on its attack.

## Weapons (`weapon/`, for Wren)

| files | how many | length | what for |
|---|---|---|---|
| `weapon/thornswing` | 6 | 0.62 s | the swing. Loudest .12-.14 s in: start it where `swing` starts now, .115 s before the blow |
| `weapon/thornheave` | 3 | 0.34 s | roots and leather take the weight. At the start of a strike |
| `weapon/thornbury` | 3 | 0.85 s | the blade goes into stone (`buries`) |
| `weapon/thornfree` | 3 | 0.54-0.62 s | it is torn out (`frees`); loose at .2 s |
| `weapon/thornbell` | 3 | 0.62 s | on the Bellwraith |
| `weapon/thornwood` | 6 | 0.48 s | on oak: the Broken Wheels, the Last Door. The darkest of all |
| `weapon/thornglass` | 8 | 0.46-0.48 s | on glass: the Bottled Hand, Our Lady |
| `weapon/swordwood` | 6 | 0.21-0.22 s | the longsword on oak |
| `weapon/swordglass` | 8 | 0.23-0.26 s | the longsword on glass. On the bell it is `dent0-4` |
| `weapon/daggerbell` | 3 | 0.21 s | a tick of a narrow point and a short scratch |
| `weapon/daggerwood` | 7 | 0.11 s |  |
| `weapon/daggerglass` | 7 | 0.11-0.15 s |  |
| `weapon/torchbell` | 3 | 0.42 s | a burning club: dull, a breath of flame, embers |
| `weapon/torchwood` | 8 | 0.36 s |  |
| `weapon/torchglass` | 8 | 0.36 s |  |
| `weapon/<weapon>straw` | 7, Thorn-iron 6 | 0.13-0.50 s | all four, on the Scythecrow |
| `weapon/<weapon>bone` | 6 | 0.15-0.58 s | all four, on the Frozen Dead: the wood sets of 2026-12, kept for them |

**Since 2027-01-01** glass, oak and straw are each their own for each weapon, and bone too. Which word of an enemy means which material stands in `MET` (`js/weapons-fight.js`): `oak` and `door-hit` wood, `wheel/oak` straw, `bone` bone, `hand/handhit` and `lady/pane` glass, `dent` the bell. The code quoted further down is older than that.

**The plain swing, the roll, gear and the Widow's Hook, since 2027-01-01.** `play('swing', {r, g})` chooses among `swing`, `swing/knife`, `swing/quick`, `swing/heavy`, `swing/club` by the weapon in his hand (`holds`) and by `r` (`air` in `js/fight-snd.js`); every file is loudest .10 s in, and `peak` (seconds from now) lays that on the fastest part of a cut. `dodge()` plays `roll/<ground>`. `gear/*` is brought by `js/weapons-fight.js`, `hook/*` by `js/unique/hook.js`. Lengths and takes: `design/SOUND-REVIEW.md`, seventh batch.

**Wired on 2026-12-28** (Finn). `js/weapons-fight.js` holds the lines below with these changes: `bury` stays loaded (the ring of a relic plays it, `weapons-plain.js`); the thorn blade's blows are played at 1.3 times their level; one stroke through several targets plays the first at full level, the others at half, 22 ms apart; the planted guard's shove plays `thornfree` as the point comes out of the stone; a caught blow plays what he holds up on what struck it (`turned`), both weapons if he holds two, instead of the old chain; the straw men of the try-out page sound of the weapon on wood. Relics keep the enemy's own "struck". Storm and fight leave the page through one soft ceiling (`sound.js`: `out`), so that they do not clip together. Tests: `node test.mjs <bell|wheel|crow|door|hand|lady>-blows` and `<bell|wheel|door|hand|lady>-level` in `tools/vista/fight`. What follows is how it was before.

### The lines

For `js/weapons-fight.js` as it stands on 2026-12-27. `node tools/vista/sound/fight/run-fight.mjs <playwright folder> lines` puts exactly these into the browser's memory and fights the Bellwraith, the Wheel and the Hand with each weapon.

**constructor**: loads them; `bury` and `chunk` are no longer needed

```js
// instead of
this.bring('bury',3,'fight/door/pound','wav',0);this.bring('chunk',4,'fight/lady/ladychunk','wav',0);
// write
for(const [k,n] of Object.entries({thornswing:6,thornheave:3,thornbury:3,thornfree:3,thornbell:3,thornwood:3,thornglass:3,swordwood:3,swordglass:3,daggerbell:3,daggerwood:3,daggerglass:3,torchbell:3,torchwood:3,torchglass:3}))this.bring(k,n,'fight/weapon/'+k,'wav',0);
```

**whoosh**: the blade's own swing (0-2 from his right, 3-5 from his left, as `swing`)

```js
// instead of
else if(k==='thorn'){S.play('swing',{pick,g:1.2,r:.70,w:.08});S.play('swing',{pick:(pick+2)%6,g:.5,r:1.05,w:.05,wait:.05})}
// write
else if(k==='thorn')S.play('thornswing',{pick,w:.07});
```

**ground**: into the stone, out of it

```js
// instead of
F.snd.play(into?'bury':'chunk',into?{g:.75,r:1.12,w:.10}:{g:.8,r:.9,w:.06})
// write
F.snd.play(into?'thornbury':'thornfree',{w:into?.10:.06})
```

**begin, its last words**: he gets the weight moving

```js
// instead of
this.tell('swing',s)}
// write
if(s.sound==='thorn')F.snd.play('thornheave',{w:.04});this.tell('swing',s)}
```

**wrap, at "the sound of each weapon going through the air"**: one place that turns the enemy's "struck" into the weapon's own. The longsword on the bell has no file of its own: `dent0-4` is that sound

```js
// instead of
const sw=F.snd.swing.bind(F.snd);
// write
const MET={dent:'bell','wheel/oak':'wood',oak:'wood','hand/handhit':'glass'},pl=F.snd.play.bind(F.snd);F.snd.play=(n,o={})=>{const k=this.meets&&MET[n]&&this.meets+MET[n];return k&&F.snd.list[k]?pl(k,{...o,r:1}):pl(n,o)};const sw=F.snd.swing.bind(F.snd);
```

**wrap, in F.strike (the bell on the ground)**: so that the fallen bell answers to the weapon too

```js
// instead of
if(F.him.struck())return;
// write
this.meets=F.sw.sound;const lay=F.him.struck();this.meets=null;if(lay)return;
```

**land, first line**

```js
// instead of
F.snd.hold(b.stop*.97);
// write
F.snd.hold(b.stop*.97);this.meets=s.sound;
```

**land, after his blow and before the light in the blade**

```js
// instead of
this.fire.light(b.target,b.burn);if(s.two)
// write
this.fire.light(b.target,b.burn);this.meets=null;if(s.two)
```

The practice page (`weapons-page.js`) plays `straw` and `oak` for its figures outside of `land`; for the weapon's own there: `F.snd.play((b.strike.sound||'sword')+'wood',{w:.08})` instead of `F.snd.play('oak',...)`.

An enemy with his own list needs nothing: `bring` adds these to whoever is fought. Our Lady's glass plays her own `lady*` sounds, and since 2027-01-01 the weapon's `glass` beside them (`lady/pane`, `fight-lady.js`: `cut`).

## The pack of small Wheels (`wheel/`, for Finn)

| files | how many | length | event of `brokenwheel-small.js` |
|---|---|---|---|
| `wheel/smallskid` | 3 | 0.40-0.52 s | `skids` (and `feints`, `digs_in` at g .6), instead of `dig` |
| `wheel/smallhop` | 3 | 0.49-0.52 s | `bounces`; leave `lands` silent, the landing is in the file at .27 s, instead of `thud` |
| `wheel/smalldeath` | 2 | 0.76-0.80 s | `dies`; leave `breaks` silent, it is over at .8 s, instead of `crash` |
| `wheel/smallclash` | 3 | 0.45-0.49 s | `clash`, g .5+.5*strength, instead of `crash` |

To load: `list:{...,smallskid:3,smallhop:3,smalldeath:2,smallclash:3}` with `dir:'wheel/'`. `strain` (r 1.25-1.5) and `stud` (r 1.1-1.5) were measured with four at once and hold no note together either, so the small ones may go on using them.
