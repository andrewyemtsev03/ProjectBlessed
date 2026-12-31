// THE LOST SHORE, with nobody on it: the hero alone on the beach (js/place-shore.js), with everything he carries. The fight needs someone to fight; this is no one. He never wakes, never shows a bar, and no stroke finds him.
// The packs, the lone beasts and the chests come from the rules of the open places, on the anchors of assets/shore/anchors.json (start, pack, lone, chest). Whoever writes them puts them here, or his own file in the line `shore` of fight-foes.js.
import * as THREE from 'three';import {Foe} from './fight-foe.js';import {stage} from './fight-cast.js';
const FAR=-90;
export async function cast({place}){const root=new THREE.Group();root.name='nobody';root.position.y=FAR;place.root.add(root);stage.enemy={root,radius:.3,height:1.8,clips:[],play(){return 1},update(){},onEvent(){}};stage.real.enemy=true;stage.size=1;stage.spots=place.spots;return[]}
export class Mind extends Foe{
 constructor(F){super(F);this.words={over:['',''],dead:['The tide takes you','Press R']}}
 reset(){this.F.f={x:0,y:FAR,z:0,r:.3,face:0,state:'sleep',st:0,dead:false,hp:this.max}}
 step(dt){this.f.st+=dt}
 solid(){return false}targets(){return[]}shown(){return false}afire(){}
 bulk(){return{parts:[],alive:true}}}
