// How the Sun Cat sounds (id: suncat): one sawing cough from far off, grass parting, the breath at the leap. NO ROAR. Never musical. EVERY RECORDING IN HERE IS BORROWED, until the sound engineer has real ones; what is wanted stands beside each line. Words and rules of loudness: great-snd.js
import {GreatSound,behind} from './great-snd.js';
export const LIST={
 'ape-cough':4,        // wanted: suncat-cough 3: ONE SAWING COUGH FROM FAR OFF: a leopard's rasp, in and out, two strokes, .9 s, heard over forty metres of open ground; the first thing anybody knows of it
 'tyrant-sleep':2,     // wanted: suncat-breath 6, in and out by themselves: a big cat asleep in the sun, 2.5 s, dry nose; suncat-pants 6: the same animal blown after a run, mouth open, .35 s each
 'tyrant-breath':5,    // wanted: suncat-leap 3: the breath it throws out as it leaps, .4 s, hoarse, no voice in it
 'hog-breath':9,       // wanted: suncat-hiss 3: ears flat, a long spitting hiss, .6 s, starts hard (the warning that it turns away); suncat-snarl 4: short, behind closed teeth, with each paw
 'tyrant-grunt':5,     // wanted: suncat-hurt 5: a short angry grunt through the teeth; suncat-dies 1: the last breath goes out
 'hl-leaf':4,          // wanted: suncat-grass 6: short dry grass parted by a low body, .5 s; suncat-flat 2: grass pressed flat round it while it gathers itself, 1 s, and then nothing
 'hl-soft':8,          // wanted: suncat-foot 8: a big soft paw set down on turf, hardly to be heard; suncat-run 8: the same at nine metres a second, pads and torn turf
 'club-air':3,         // wanted: suncat-air 3: three hundred pounds of cat go by through the air, .4 s; suncat-paw 4: a paw goes across, .12 s
 'ape-land':5,         // wanted: suncat-lands 3: it comes down on turf with its whole weight and slides, .7 s; suncat-down 2: off its stone, light
 'club-scrape':3,      // wanted: suncat-claws 4: claws out, drawn through turf; on stone, as it climbs back
 'tyrant-flesh':5};    // wanted: suncat-hit 5: a blade in short fur over hard muscle
const grass=(g,r,o={})=>['hl-leaf',{g,r,far:16,gap:.05,most:4,...o}];
export const SAYS={
 coughs:[['ape-cough',{voice:1,g:1.1,r:.72,far:46}],['ape-cough',{voice:1,g:.9,r:.62,far:46,wait:.45}]],
 in:(k)=>[['tyrant-sleep',{voice:0,g:.30*k+.12,r:k>.5?1.9:1.35,far:10}]],out:(k)=>[['tyrant-sleep',{voice:0,g:.26*k+.10,r:k>.5?1.6:1.15,far:10}]],
 's:wake':[['hog-breath',{voice:1,g:.7,r:.7,far:22}]],down:[['ape-land',{w:0,g:.45,r:1.15,far:18}]],climb:[['club-scrape',{g:.4,r:1.3,far:16}]],
 leap_wind:[grass(.8,.8,{wind:1}),grass(.6,.7,{wind:1,wait:.35})],leap:[['tyrant-breath',{voice:2,g:1.0,r:1.5,far:26}],['club-air',{g:1.0,r:1.15,far:24,gap:0}]],
 paw_wind:[['hog-breath',{voice:1,g:.9,r:.82,far:22,wind:1}]],paw2_wind:[['hog-breath',{voice:1,g:.8,r:.95,far:22,wind:1}]],paw:[['club-air',{g:.9,r:1.6,far:20,gap:0}]],paw2:[['club-air',{g:.9,r:1.5,far:20,gap:0}]],
 back_wind:[['hog-breath',{voice:2,g:1.1,r:.62,far:24,wind:1}]],back:[grass(.9,1.1),['club-scrape',{g:.35,r:1.4,far:16}]],
 lands:[['ape-land',{w:0,g:.85,r:.9,far:24,gap:.06}],['club-scrape',{g:.5,r:1.1,far:20,gap:.06,wait:.08}],grass(.8,.9)],
 step:(k)=>k<.3?[['hl-soft',{w:0,foot:1,g:.16,r:.8,far:10}]]:[['hl-soft',{w:0,foot:1,g:.28,r:.75,far:12}]],runs:[['hl-soft',{w:0,foot:1,g:.5,r:.7,far:18}],grass(.22,1.2)],
 's:stagger':[['tyrant-grunt',{voice:2,g:.8,r:1.4,far:22}]],die:[['tyrant-breath',{voice:4,g:.9,r:.95,far:24}],['ape-land',{w:0,g:.6,r:.7,far:22,wait:.55}]],hit:(k,S)=>[['tyrant-flesh',{gap:.03,far:16,r:1.15,g:(.55+.25*k)*behind()}],...S.aches(k,'tyrant-grunt')],horn:[],hits:[['club-scrape',{g:.5,r:1.5}]]};
export class SuncatSound extends GreatSound{
 constructor(ear){super(ear,LIST,SAYS)}
 cue(n,o={}){super.cue(n,o);if(n==='hit')this.met(o.x===undefined?o.at??null:[o.x,o.z],{},.35,.85,'hide')}
 BEDS(){return null}
}
