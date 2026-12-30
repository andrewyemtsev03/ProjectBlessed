// stand-in while the real one is being made
import {FightSound} from './fight-snd.js';
export class DoorSound extends FightSound{
 constructor(ear){super(ear,{dir:'',list:{...Object.fromEntries(Object.entries({hinge:3,gate:2,shut:3,pound:3,latch:1,light_out:1,draught:1,topple:1}).map(([k,n])=>['door/'+k,n])),'wheel/oak':3}})}
 cue(){}
}
