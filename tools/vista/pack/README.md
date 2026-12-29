# The pack of Broken Wheels

The rules are in `game/vista/js/fight-pack.js` (read the list at its top first), the bodies in `brokenwheel-small.js`. Play: `vista/gpu-fight.html?enemy=pack`, with `&pack=1..6` for another number of them and `&time=21` for the night.

| | |
|---|---|
| `node tools/vista/pack/jams.mjs [seed] [rounds]` | whether a thrown Wheel always rolls out again of where it came down: 800 throws all over the court, in Node, without the graphics card, a few seconds |
| `node tools/vista/pack/test.mjs [rolls fair runs struck relics ends]` | what is always so: who rolls in time is never hit, never more than two at once, no hit that could not have been rolled through, they give up and go home, they never heal or sleep while he is in their court, both relics strike every one they reach, parry, fire, the end, R. One minute, no pictures |
| `node tools/vista/pack/hand.mjs [seed] [--shots folder]` | the Hanged Man's Hand, out of the starter bag and with F: whom an arm holds lies still for about four seconds and hurts nobody, takes blows, gets up and warns again; one that dies, one that no arm took, R. Half a minute. `OLD=<a fight-pack.js>` plays another one's rules (`shots/hand-held.jpg`) |
| `node tools/vista/pack/numbers.mjs --sets longsword --n 9` | how hard they are: four bots, from one who never rolls to one who is good at it. Sets: longsword and dagger (each with the torch), thornblade. One minute a set |
| `node tools/vista/pack/play.mjs [--shots folder]` | the whole fight by the page's own clock with real keys and mouse |
| `node tools/vista/pack/stills.mjs folder [--query time=21]` | the moments that count, from the game's camera |
| `node tools/vista/pack/perf.mjs` | frame rate while they hunt, and how busy the card was with other things |

**Leaving and hiding** (the rule in `fight-foe.js`): who runs far away is let go, and when the last of them sleeps the fight starts over: all are whole, and the broken ones sink into the sand and gather at home. Standing under a gallery is not leaving: they keep their wounds, go round in the open before it, and come when he steps out.

All of them run hidden and without sound. `bots.js` is loaded into the page (`PACKBOT`).

Sound: `OWN` and `class Sound` at the end of `fight-pack.js` say what each event plays (the big Wheel's recordings and the four small ones of `snd/fight/WIRING.md`). `node tools/vista/pack/sound.mjs` measures it, muted. Whoever wants to listen in as well: `FIGHT.him.on((name,{id,x,z,strength,...})=>...)`, the names are at the top of the file.
Numbers to turn: `PACK` in `fight-pack.js`: `hp`, `dmg`, `warn` (how long the iron glows), `ring`, `leash`, `patience`.

**Thrown by a hit** (the rule: `../dead/README.md`): with 165 health the longsword pushes one 1.3 m, a thorn-iron tap throws it 6.5 m, a full charge 19 m and that is the end of it. One that is thrown flies, lies there (`PACK.thrown`, 2.4 s), gets up, and only then may charge again; the others hold back a moment too (`PACK.breather`, .65 s). Who stands in its way is bowled over. A last blow throws it first, and it breaks where it lands.
