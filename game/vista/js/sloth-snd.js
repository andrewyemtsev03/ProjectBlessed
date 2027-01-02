// How the Moss Sloth sounds (id: sloth): slow breath through a wide nose, a groan that comes up from the belly, claws through earth. THE FIRST WARNING IS THAT THE BREATH STOPS. Never musical. EVERY RECORDING IN HERE IS BORROWED, until the sound engineer has real ones; what is wanted stands beside each line. Words and rules of loudness: great-snd.js
import {GreatSound,behind} from './great-snd.js';
export const LIST={
 'tyrant-sleep':2,     // wanted: sloth-breath 6, in and out by themselves, 2.2 s each: a very large sleeping animal through a wide wet nose, near; the last one is cut off and held (sloth-holds 2)
 'tyrant-breath':5,    // wanted: sloth-snuff 6: the same awake, shorter, blowing
 'tyrant-inhale':3,    // wanted: THE WARNING OF THE PULL: sloth-inhale 3: one long deep breath in, 1.4 s, the belly fills
 'tyrant-grunt':5,     // wanted: sloth-groan 5: a groan that comes up from the belly while it gets up, 2 s, low, no roar in it; sloth-hurt 6: the same, short, surprised
 'club-scrape':3,      // wanted: sloth-claws 5: three claws as long as a forearm are drawn through forest earth, roots tear; sloth-stuck 3: they are pulled at and do not come
 'club-air':3,         // wanted: sloth-mow 3: a very long hairy arm goes by, much air, .3 s
 'club-thud':3,        // wanted: sloth-hand 6: a heavy hand set down on its side in leaves; sloth-foot 6
 'tyrant-slam':2,      // wanted: sloth-pull 3: two hands come down and go a forearm deep into earth, .2 s, heavy, soft; sloth-sits 3: two tons of it sit down
 'tyrant-fall':1,      // wanted: sloth-falls 1: it lies down for good, slowly, and breathes out
 'ape-leaves':3,       // wanted: sloth-moss 6: a wet cushion of moss as large as a shield tears off and lands, soft, roots and crumbs after it; sloth-hair 4: long dry hair slides
 'tyrant-flesh':5};    // wanted: sloth-hit 6: a blade through long matted hair into thick hide
const moss=(g,r,o={})=>['ape-leaves',{g,r,far:15,gap:.05,most:4,...o}];
export const SAYS={
 in:[['tyrant-sleep',{voice:0,g:.55,r:.92,far:12}]],out:[['tyrant-sleep',{voice:0,g:.42,r:.72,far:12}]],holds:[['tyrant-inhale',{voice:0,g:.5,r:.8,far:14}]],
 's:wake':[['tyrant-grunt',{voice:1,g:.9,r:.55,far:26}],['club-scrape',{g:.6,r:.7,far:20,wait:.7}],moss(.6,.8,{wait:.4})],
 mow_wind:[['tyrant-breath',{voice:1,g:.8,r:.75,far:22,wind:1}],moss(.5,.85,{wait:.35,wind:1})],mow2_wind:[['tyrant-breath',{voice:1,g:.9,r:.85,far:22,wind:1}]],mow:[['club-air',{g:1.3,r:.72,far:24,gap:0}],['club-scrape',{g:.7,r:.85,far:20,gap:0,wait:.1}]],mow2:[['club-air',{g:1.3,r:.78,far:24,gap:0}],['club-scrape',{g:.7,r:.9,far:20,gap:0,wait:.1}]],
 pull_wind:[['tyrant-inhale',{voice:1,g:1.1,r:.75,far:26,made:1,wind:1}]],pull:[['club-air',{g:1.1,r:.65,far:24,gap:0}]],
 sit_wind:[moss(.8,.7,{wind:1}),['tyrant-grunt',{voice:1,g:.6,r:.6,far:20,wait:.25,wind:1}]],
 lands:[['tyrant-slam',{w:0,g:.85,r:.85,far:28,gap:.06}],['club-scrape',{g:.5,r:.7,far:20,gap:.06,wait:.12}]],
 moss:[moss(.9,.72),['club-thud',{w:0,g:.35,r:.7,far:14,gap:.05}]],sets:[['club-thud',{w:0,foot:1,g:.34,r:.72,far:14}]],step:[['club-thud',{w:0,foot:1,g:.30,r:.62,far:14}]],
 's:stagger':[['tyrant-grunt',{voice:2,g:.9,r:.75,far:24}]],die:[['tyrant-breath',{voice:4,g:1,r:.5,far:28}],['tyrant-fall',{w:0,g:.8,r:.8,far:28,wait:.7}]],hit:(k,S)=>[['tyrant-flesh',{gap:.03,far:16,r:.85,g:(.55+.25*k)*behind()}],moss(.3,1.1),...S.aches(k,'tyrant-grunt')],horn:[['club-thud',{w:0,g:.5,r:1.2}]],hits:[['club-thud',{w:0,g:.7,r:.9}]]};
export class SlothSound extends GreatSound{
 constructor(ear){super(ear,LIST,SAYS)}
 cue(n,o={}){super.cue(n,o);if(n==='hit')this.met(o.x===undefined?o.at??null:[o.x,o.z],{},.35,.85,'hide')}
 // awake it blows through its nose between what it does; asleep the body itself says when (sloth.js: breathes)
 BEDS(m){return/^(hunt|home)$/.test(m.f.state)?[[['tyrant-breath',{g:.42,r:.72}],['tyrant-breath',{g:.36,r:.66}]],[.8,1.6]]:null}
}
