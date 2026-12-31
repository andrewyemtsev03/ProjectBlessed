// THREE OF THE DINOSAURS AS NUMBERS (design/shore/DINOSAURS.md, sections 2 to 5) on the body of a skeleton: a trial of what the rules can carry, no creature. ?roam=1&kind=runner|flyer|stalker
// Who builds the real one takes his table from here (tables: no page needed, tools/vista/roam/bots.mjs runs them in Node) and gives it clips, a body and `load`.
const PI=Math.PI;
export const RUNNER={id:'runner',name:'Carrion runner (trial)',r:.42,h:1.43,hp:28,light:true,apart:.8,varies:.06,back:1.2,bowls:14,lies:8,sinks:1.5,down:.7,
 pace:{walk:1.6,run:7,turn:7,quick:22},stride:{walk:1.6,run:7},sight:{far:9,arc:1.5,near:3},alert:.5,
 pack:{size:[4,12],leash:24,patience:3.5,turns:n=>n>4?3:2,together:.2,apart:[1.1,1.6],hold:{many:4,at:[2.2,3.2]},circle:{at:[4.5,6]},open:1.3,flinch:{within:2.5,sec:.4,back:.6},call:[14,.3],seat:1.3},
 attacks:[{name:'nip',clip:'swipe',times:[.60,.18,.10,.70],from:2.9,inner:.5,reach:2.5,arc:.35,step:.5,dmg:5,push:.25,graze:.7,aim:.7},
  {name:'leap',clip:'swipe',times:[.75,.25,.40,.80],shape:'spot',near:3,from:5,r:1,high:.9,slides:1,dmg:8,push:.5,single:true,aim:.7}]};
export const FLYER={id:'flyer',name:'Cliff flyer (trial)',r:.55,h:1.75,hp:62,light:true,apart:1.4,back:1.5,tips:.9,open:true,lies:10,sinks:1.5,down:.9,
 pace:{walk:2.6,run:2.6,turn:4,quick:9},stride:{walk:2.6,run:2.6},sight:{far:10,arc:1.5,near:3},alert:.8,
 fly:{height:3,most:.5,lame:.5,stays:6,up:.6,down:.7,lies:1.6,pace:8,dips:.6,reach:1.8,ring:6.5},
 pack:{size:[4,6],leash:26,patience:3,turns:{air:1,foot:1},together:0,apart:[1.2,1.8],ring:[4,5]},
 attacks:[{name:'dive',clip:'swipe',air:true,times:[1.00,.40,.72,.90],shape:'lane',near:3.5,from:10,length:11.6,half:1.1,nose:1.5,dmg:14,push:1.2,parry:false,aim:2.6},
  {name:'stab',clip:'swipe',times:[.70,.25,.10,.90],shape:'lane',from:3.2,length:3.4,half:.4,nose:3.3,dmg:12,push:.5,aim:.5},
  {name:'wing',clip:'swipe',times:[.80,.28,.16,.60],from:2.5,inner:0,reach:3.3,arc:1.3,dmg:6,push:2,parry:false,aim:1.3}]};
export const STALKER={id:'stalker',name:'Surf stalker (trial)',r:.8,h:1.55,hp:170,apart:2.2,open:true,down:1.2,lies:9,sinks:2,
 bodies:[{ahead:1.1,r:.8,h:1.55},{ahead:-.4,r:.8,h:1.55}],
 pace:{walk:2.2,run:3.4,wade:5.5,turn:2.4,quick:9,dry:{beyond:3,turn:1.6}},stride:{walk:2.2,run:3.4},sight:{far:8,arc:1.6,near:3},alert:.9,
 pack:{size:[3,5],from:'water',leash:12,patience:2,turns:n=>n>4?2:1,together:.2,apart:[1.4,2],sides:1,circle:{at:[5,7],wet:1}},
 attacks:[{name:'snap',clip:'swipe',times:[.85,.30,.14,1.00],from:4.4,inner:1.4,reach:4.4,arc:.6,dmg:16,push:.9,firm:true,aim:.6},
  {name:'surge',clip:'swipe',times:[.95,.35,.48,1.20],shape:'lane',near:4.6,from:7.6,length:8.1,half:.8,nose:3.3,wet:3,dmg:20,push:1.3,parry:false,firm:true,aim:.4},
  {name:'slap',clip:'swipe',times:[.80,.30,.22,.90],turned:PI,from:3.9,inner:1.2,reach:3.9,arc:1.2,dmg:12,push:1.2,parry:false,aim:1.1}]};
const body=t=>({...t,moves:{idle:'idle',walk:'shamble',run:'shamble',hurt:'flinch',up:'rise',die:'sink'},attacks:t.attacks.map(a=>({...a})),async load(o){return(await import('./roam-dead.js')).default.load(o)}});
export const runner=body(RUNNER),flyer=body(FLYER),stalker=body(STALKER);
