// The moves of both buttons together, and the plain blows of dagger and torch: name, left hand, right hand, what is pressed at which picture (both: the two buttons at once, blow: somebody strikes at him), words (pair-set.mjs, pair-film.mjs)
const P=(name,l,r,title,says,does,long)=>({name,l,r,title,says,does:[does],long});
export const PAIRS=[
 P('brand_tl','torch','longsword','Brand','torch left, sword right: both buttons together',[[6,'both']]),
 P('brand_tr','longsword','torch','Brand','sword left, torch right: both buttons together',[[6,'both']]),
 P('gout_tl','torch','dagger','Gout of fire','torch left, dagger right: both buttons together',[[6,'both']],140),
 P('gout_tr','dagger','torch','Gout of fire','dagger left, torch right: both buttons together',[[6,'both']],140),
 P('mill','longsword','longsword','Double cut','two swords: both buttons together',[[6,'both']]),
 P('shears','dagger','dagger','Double cut','two daggers: both buttons together',[[6,'both']]),
 P('torches','torch','torch','Joint strike','two torches: both buttons together',[[6,'both']]),
 P('parry_sword','dagger','longsword','Cross-parry','dagger left, sword right: both buttons, then answer with the sword',[[6,'both'],[17,'blow'],[25,'r']],110),
 P('parry_dagger','dagger','longsword','Cross-parry','dagger left, sword right: both buttons, then answer with the dagger',[[6,'both'],[17,'blow'],[25,'l']],110),
 P('parry_sword_l','longsword','dagger','Cross-parry','sword left, dagger right: both buttons, then answer with the sword',[[6,'both'],[17,'blow'],[25,'l']],110),
 P('parry_dagger_l','longsword','dagger','Cross-parry','sword left, dagger right: both buttons, then answer with the dagger',[[6,'both'],[17,'blow'],[25,'r']],110),
 P('parry_none','dagger','longsword','Cross-parry','nobody strikes: the guard comes down again',[[6,'both']]),
 P('dagger_r','longsword','dagger','Dagger','the plain blows, right hand',[[6,'r'],[26,'r'],[46,'r']],110),
 P('dagger_l','dagger','longsword','Dagger','the plain blows, left hand',[[6,'l'],[26,'l'],[46,'l']],110),
 P('torch_r','longsword','torch','Torch','the plain blows, right hand',[[6,'r'],[30,'r'],[56,'r']],120),
 P('torch_l','torch','longsword','Torch','the plain blows, left hand',[[6,'l'],[30,'l'],[56,'l']],120)];
// two of a kind, hand after hand (js/hero-flow.js): sixteen clicks
const turns=(a,n,step)=>[...Array(n)].map((_,i)=>[6+i*step,i%2?a==='l'?'r':'l':a]);
PAIRS.push({...P('flow_l','dagger','dagger','Two daggers','left, right, left, right, without end',turns('l',30,16),480),every:5,pics:96},{...P('flow_r','dagger','dagger','Two daggers','right, left, right, left, without end',turns('r',30,16),480),every:5,pics:96},{...P('flow_near','dagger','dagger','Two daggers','the first eight',turns('l',30,16),400),after:80,every:2,pics:160});
