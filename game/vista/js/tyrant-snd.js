// How the Tyrant sounds (id tyrant, files snd/fight/shore/tyrant-*): twelve metres of a plain animal. Feet that are felt, a great deal of air, a chest that beats under it. Words and rules of loudness: great-snd.js.
// FOR WHO ANIMATES IT. Seven words are wanted from its clips, onEvent(word,{x,z,v}), v 0..1 how hard:
//   foot_down (every step)   body_down (it falls)   snap (the jaws meet, at the beginning of `bite`)   breath   sniff   growl   sleep (one breath in sleep)
// All else the fight says by itself: every move and its wind-up, the stamp landing, roar, knee, death. What both say in one moment is heard once.
import {GreatSound,behind} from './great-snd.js';
export const LIST={'tyrant-step':4,'tyrant-breath':5,'tyrant-sleep':2,'tyrant-sniff':2,'tyrant-growl':5,'tyrant-jaw':2,'tyrant-snap':3,'tyrant-lunge':4,'tyrant-plough':2,'tyrant-claws':3,'tyrant-lift':2,'tyrant-stamp':2,'tyrant-tail':2,'tyrant-slam':2,'tyrant-crash':2,'tyrant-flesh':5,'tyrant-pain':6,'tyrant-stagger':4,'tyrant-dazed':3,'tyrant-wake':1,'tyrant-grunt':5,'tyrant-inhale':3,'tyrant-roar':5,'tyrant-fall':1,'tyrant-die':5,'runner-body':3/* it has struck him, and he falls in sand */};
const foot=[['tyrant-step',{foot:1,far:18}]],V=(n,o)=>['tyrant-'+n,{voice:1,...o}],S=(n,o)=>['tyrant-'+n,{far:26,...o}],stamp=[S('stamp',{far:32})],fall=[S('fall',{far:34})],jaw=V('jaw',{voice:0,wind:1,far:26}),claws=o=>S('claws',{wind:1,gap:.12,...o});
export const SAYS={
 foot_down:foot,step:foot,stamp:[V('grunt')]/* the word of the fight: the leg comes down; `lands`: it is there */,lands:stamp,body_down:fall,fall,snap:[S('snap',{gap:.5})],jaw:[jaw],lift:[V('lift',{voice:0,wind:1})],claws:[claws()],breath:[V('breath',{voice:0})],sniff:[V('sniff',{voice:0})],growl:[V('growl',{voice:0})],sleep:[V('sleep',{voice:0,far:14})],
 bite_wind:[['tyrant-jaw',{voice:0,wind:1,far:26,made:1}]],bite:[S('snap',{gap:.5,wait:.11})]/* the jaws meet .112 s into the blow */,
 plough_wind:[claws({wait:.12}),claws({g:.8,at:.45,gap:0}),V('growl',{voice:0,r:1.2,wind:1})],plough:[S('plough'),V('lunge')],
 stamp_wind:[['tyrant-lift',{voice:0,wind:1,far:26,made:.95}]],
 tail_wind:[V('growl',{voice:0,r:1.35,wind:1})],tail:[S('tail'),V('grunt')],
 run_wind:[claws({at:.12}),claws({at:.52,gap:0}),V('sniff',{voice:0,g:1,r:.85,wind:1})],run:[V('lunge',{r:.92,far:28})],
 slam_wind:[claws({g:.7,r:.85,at:.1}),V('growl',{voice:0,r:1.25,wind:1})],slam:[V('grunt',{r:.9}),S('slam',{wait:.14})],
 roar_wind:[V('inhale',{voice:3,wind:1,made:.74,far:30})],roar:[V('roar',{voice:3,far:46,w:.08})],
 hit:(k,Q)=>[S('flesh',{gap:.03,far:16,g:(.8+.2*k)*behind()}),...Q.aches(k,'tyrant-pain')],hits:[['runner-body',{g:.8}]],
 crash:[S('crash',{far:34})],'s:dazed':[V('dazed',{voice:2,wait:.5})],kneels:[V('stagger',{voice:2,far:26})],'s:stagger':[V('stagger',{voice:2,far:26})],die:[V('die',{voice:4,far:34})],
 's:wake':[V('wake',{voice:1,far:28})],'s:home':[V('roar',{voice:3,g:.7,r:.92,far:46,w:.08})]/* he has left: it roars after him, once */};
export class TyrantSound extends GreatSound{
 constructor(ear){super(ear,LIST,SAYS)}
 cue(n,o={}){super.cue(n,o);if(n==='hit')this.met(o.x===undefined?o.at??null:[o.x,o.z],{},.35,.8,'hide')}
 // asleep it is a bellows; on the side where it cannot see it growls and smells for him
 BEDS(m){const S=m.f.state;return S==='sleep'?[[['tyrant-sleep',{far:14}]],[.5,1]]:S==='hunt'&&m.hung>.3?[[['tyrant-growl',{}],['tyrant-growl',{}],['tyrant-sniff',{}]],[.1,.6]]:['hunt','home','rest','kneel'].includes(S)?[[['tyrant-breath',{}],['tyrant-breath',{}],['tyrant-growl',{g:.8}]],[.4,1.8]]:null}
}
export {TyrantSound as Sound};
