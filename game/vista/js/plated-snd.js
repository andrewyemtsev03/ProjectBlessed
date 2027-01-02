// How the Plated One sounds (id: plated): hundreds of feet on wet earth like heavy rain, and plates that slide over each other. IT GETS QUIETER AS THE RING CLOSES. It has no voice. Never musical. EVERY RECORDING IN HERE IS BORROWED, until the sound engineer has real ones; what is wanted stands beside each line. Words and rules of loudness: great-snd.js
import {GreatSound,behind} from './great-snd.js';
export const LIST={
 'hl-soft':8,          // wanted: plated-feet 12: a handful of hard pointed feet on wet earth, .15 s, like one gust of heavy rain; many of them overlap while it goes
 'hl-dry':7,           // wanted: plated-slide 8: thick plates of horn slide over one another, .4 s, dry, heavy, low; as it turns and as it lies down
 'club-horn':4,        // wanted: plated-clap 4: a dozen plates as thick as a finger clap shut one after the other within .1 s: wood on wood, dry, no ring
 'club-crack':1,       // wanted: plated-break 2: a whole row of plates breaks loose, .8 s, dry cracks that run along it; then plated-plate 6: one of them falls on wet ground
 'club-scrape':3,      // wanted: plated-lift 3: THE WARNING OF THE PLATES: they are lifted on one side, .7 s, a creak that grows; plated-rise 3: THE WARNING OF THE HEAD: the front goes up, 1 s, plate after plate clicks free
 'club-air':3,         // wanted: plated-falls 3: the front comes down through the air, .15 s
 'tyrant-slam':2,      // wanted: plated-lands 3: head and two metres of body hit wet ground, heavy, short, mud
 'hog-breath':9,       // wanted: plated-air 4: air goes in and out through holes along its side, a hiss without a throat; open after the ring it is heard blowing
 'tyrant-flesh':5};    // wanted: plated-skin 5: a blade goes into soft skin under the plates, wet; plated-horn 6: the same blade slides off a plate
export const SAYS={
 feet:(k)=>[['hl-soft',{w:0,foot:1,g:.30*k,r:1.7+Math.random()*.5,far:16,gap:.03,most:7}]],
 's:wake':[['hl-dry',{g:.8,r:.6,far:18}],['club-scrape',{g:.5,r:.8,far:18,wait:.5}]],
 ring_wind:[['hl-dry',{g:.9,r:.55,far:24,wind:1}],['hl-dry',{g:.7,r:.7,far:22,wind:1,wait:.9}]],ring:[['hl-dry',{g:.6,r:.5,far:20,gap:0}]],shuts:[['club-horn',{w:0,g:.8,r:.62,far:24,gap:.05}],['tyrant-slam',{w:0,g:.4,r:1.1,far:22,gap:.05}],['hog-breath',{voice:0,g:.5,r:.6,far:14,wait:.35}]],
 plates_wind:[['club-scrape',{g:.85,r:1.15,far:18,wind:1}]],claps:[['club-horn',{w:0,g:.9,r:1.05,far:20,gap:.05}],['hl-dry',{g:.6,r:1.1,far:16,gap:.05}]],
 head_wind:[['club-scrape',{g:.9,r:.7,far:22,wind:1}],['hog-breath',{voice:1,g:.6,r:.55,far:18,wind:1,wait:.3}]],head:[['club-air',{g:1.1,r:.85,far:22,gap:0}]],lands:[['tyrant-slam',{w:0,g:.8,r:1.0,far:26,gap:.06}],['club-horn',{w:0,g:.4,r:.8,far:18,gap:.06}]],
 breaks:[['club-crack',{w:0,g:1.0,r:.9,far:28,gap:0}],['club-horn',{w:0,g:.7,r:1.3,far:22,wait:.10}],['club-crack',{w:0,g:.7,r:1.25,far:24,wait:.16}]],plate:(k)=>[['club-horn',{w:0,g:.35*k+.08,r:.9+Math.random()*.4,far:14,gap:.04,most:4}]],
 's:stagger':[['hl-dry',{g:.8,r:.8,far:18}]],die:[['hog-breath',{voice:4,g:.9,r:.45,far:22}],['hl-dry',{g:.9,r:.5,far:20,wait:.6}],['tyrant-slam',{w:0,g:.45,r:.9,far:20,wait:1.3}]],
 hit:(k)=>[['tyrant-flesh',{gap:.03,far:16,r:1.05,g:(.55+.25*k)*behind()}]],horn:(k)=>[['club-horn',{w:0,gap:.03,far:16,r:1.35,g:(.45+.2*k)*behind()}]],hits:[['club-horn',{w:0,g:.4,r:.9}]]};
export class PlatedSound extends GreatSound{
 constructor(ear){super(ear,LIST,SAYS)}
 cue(n,o={}){super.cue(n,o);if(n==='hit'||n==='horn')this.met(o.x===undefined?o.at??null:[o.x,o.z],{},.35,.85,n==='horn'?'horn':'hide')}
 BEDS(){return null}
}
