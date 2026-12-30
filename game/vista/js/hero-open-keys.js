// How the hero opens the gold chest, as numbers: when he does what, and how his body stands at each moment. Drawn by hero-open.js, which knows what they mean for his bones.
// T is seconds against the moment the lid breaks loose (shrine-chest-show.js: begin, its own clock from there on). Before it he has come to his place: FROM is when he starts to go down. OUT counts from the moment he turns from the chest to his weapons again.
export const FROM=-1.25,LET=.53/* his hands leave the lid: it has just gone over its highest point and falls back by itself */,CRACK=.05/* so far, radians, it gives before it breaks loose */;
// his place, metres in the measure of the chest: [right, front] of its middle. He looks at it. How fast he goes there at most, metres a second
export const SPOT=[0,1.84],NEAR=.80/* and so far he steps in from there as he goes to his knee: standing, his blade needs the room */,LONG=.13,PACE=2.5;
// where he takes hold of the lid: to either side, above its hinge, before its hinge
export const HOLD=[.31,.015,.905];
// when he can be on his feet again, at the earliest (if the player asks for it with a key), and when he does it by himself
export const MAY=1.70,WILL=2.55,OUT_LEN=.95;
// [T,value] ... between them it goes softly, with no overshoot.
// down, on: how far his hips are below and before where they are when he stands, metres. lean, bend, turn, tip: hips and back forward, back to his left, back over to his right, radians. nod, look: head down, head to his left. low: how much further he leans over if what he lays down is short
export const BODY={
 down:[[-1.25,0],[-.86,.32],[-.52,.32],[-.10,.35],[.10,.33],[.24,.27],[.42,.12],[.56,.06],[.80,.13],[1.30,.15],[1.72,.09],[2.6,.10]],
 on:[[-1.25,0],[-.86,-.09],[-.52,-.04],[-.10,-.11],[.12,-.06],[.42,.06],[.56,.13],[.82,-.06],[1.30,-.10],[1.72,.02],[2.6,.03]],
 lean:[[-1.25,0],[-.88,.26],[-.52,.20],[-.10,.18],[.14,.30],[.32,.20],[.42,.30],[.56,.50],[.80,-.10],[1.30,-.06],[1.72,.22],[2.6,.24]],
 bend:[[-1.25,0],[-.88,.30],[-.52,.32],[-.12,.40],[.10,.42],[.30,.08],[.42,.18],[.56,.42],[.80,-.16],[1.30,-.02],[1.72,.20],[2.6,.20]],
 low:[[-1.25,0],[-.90,1],[-.78,.95],[-.50,0]],
 turn:[[-1.25,0],[-.6,.04],[-.10,-.05],[.30,.08],[.52,.06],[.80,-.46],[1.28,-.40],[1.74,-.04],[2.6,.02]],
 tip:[[-1.25,0],[-.7,.02],[-.1,-.04],[.4,0],[.80,.14],[1.28,.10],[1.74,0]],
 nod:[[-1.25,0],[-.88,.18],[-.52,.10],[-.12,.34],[.10,.30],[.34,-.20],[.52,-.12],[.76,.30],[1.28,.22],[1.70,0],[2.6,0]],
 look:[[-1.25,0],[-.9,.05],[-.5,0],[.46,0],[.74,-.72],[1.28,-.62],[1.70,0],[2.6,0]],
 // his eyes on the thing that hangs in the air, 0..1
 sees:[[1.30,0],[1.78,1],[2.6,1]]};
// and on his way out: [seconds, how much of the way back he stands] and how far he goes down once more to what stands in the snow
export const OUT={back:[[0,0],[.34,.12],[.86,1]],dip:[[0,0],[.34,1],[.46,1],[.92,0]]};
// his feet: ball of the foot [to his left, on], how far the heel is up (radians). He kneels on the right knee
export const FEET={l:{at:[.16,.19],heel:[[-1.25,0]]},r:{at:[-.13,-.31],heel:[[-1.0,.2],[-.80,.95],[.10,.95],[.45,.85],[.56,.80],[.82,.35],[2.6,.45]]}};
// what each hand does: from, to (T), and where to. The one next in line takes over from the last
export const HANDS={lid:[-.74,-.46],shield:[.53,.80],lower:[1.30,1.72]};
