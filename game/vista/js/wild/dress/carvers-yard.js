/* THE CARVERS' YARD, piece 5 of the build sheet: the Foreman's ground (js/foreman-rules.js; the floor he was tried on: js/place-sundial-foreman.js). A white floor of stone chips, giants half in the rock, the two straight tracks of a sledge. How such a file is written: js/wild/README.md
   Everything here is set as the player sees it: U(u,v) is u metres to the right and v metres up the picture from the middle of the floor [-308,1856]. The track from the camp comes in from the right, crosses the floor and leaves it up the left side. So the cut rock stands at the top, the workers' things at the right, and toward the eye (v below 0) only what is low.
   The sheet has its two half guardians at the top left, where the two tracks leave the floor: there they would stand on the way, and the land falls away under them. They stand side by side in the cut rock instead
   THE FOREMAN stands in the middle on his sledge, in the two old tracks, and looks down them toward the eye, so that the eight who draw him (up to ten metres before him) stand on open floor and one sees his mask.
   KEPT FREE for him, and nobody may take it: level ground 21 m round the middle; the sledge's own middle goes up to 12.5 m from it and its men nine metres farther. On the floor stand only the four dressed blocks, 1.4 m high, 12 to 16 m from the middle: against these he is led (js/wild/footing.js: top), and his chain is broken on them. Nothing hangs over it: with his fan he stands 4.8 m high.
   THE CHEST lies at the foot of the face with one arm and not on the sheet's spot [-284,1877], which is four metres under the floor on the slope behind it. It stays shut until he is dead (after) */
import {R,AXIS} from './quarry.js';
const H=Math.SQRT1_2,C=[-308,1856],U=(u,v)=>[C[0]-(u+v)*H,C[1]+(v-u)*H],y=(kind,u,v,h={})=>[kind,'at',...U(u,v),h],g=(kind,u,v,h)=>[kind,...U(u,v),h],P=(u,v)=>['at',...U(u,v)];
/* a face of it that looks to the eye, turned a little: + to the right */const eye=(d=0)=>({face:135+d});
/* something laid square to the beds of the floor (quarry.js): b metres across the sledge's grooves, a along them */const sq=(kind,b,a,t=0,h={})=>y(kind,...R(b,a),{face:Math.atan2(-AXIS[0],-AXIS[1])*57.29578+t,...h});
/* a spoil heap: what the chisels have left, thrown out at the edge: broken pieces on a low bank */const spoil=(u,v,s=1,t=0)=>[y('rockfall',u,v,{s:.34*s,turn:t}),y('rock',u+1.5*s,v-.5*s,{s:.42*s}),y('rock',u-1.4*s,v-.3*s,{s:.34*s}),y('rock',u+.5*s,v-1.4*s,{s:.27*s}),y('rock',u-.7*s,v-1.2*s,{s:.2*s}),y('rock',u+2.3*s,v+.4*s,{s:.24*s}),y('fern',u-2.1*s,v+.7*s,{s:.6})];
export default{id:'carvers-yard',way:'yard',long:460,
 sheet:['yard'],packs:{/* the lone one is called as his kill is told */yard_foreman:{id:'foreman',yaw:1.84},/* his own eight come with him */foreman_team:null},
 chests:[{id:'half_guard',at:U(-1.3,20.4),yaw:135,after:'foreman',word:'It will not open while the Foreman stands',gold:[60,90],chance:1}],
 groups:{/* it would stand in the way the track comes in */'lowfern -318,1832':null,/* on the eye's side of the track: nothing tall */'fernbank -372,1790':{without:['treefern-8','treefern']}},
 marks:{half_1:[],half_2:[],quarry_wall:[]},
 level:[{at:C,r:21.5,y:66.95,soft:7},{at:U(23,9),r:5.6,y:66.95,soft:7},/* where the second sledge waits */{at:U(-17.2,16),r:5,y:66.95,soft:6},/* where one block still hangs in the floor */{at:U(-24.3,-4.6),r:4.2,y:66.95,soft:4}],
 /* THE CUT ROCK: the hill behind it, steep to the floor; and the low banks of chips */
 humps:[{line:[P(-4,32),P(8,34),P(20,32),P(29,27)],r:12.5,h:7.5},{line:[P(-3,27),P(8,28),P(21,26)],r:6,h:2.2},...[[-17,-13,4.5,.9],[-7,-21,5,1.0],[8,-20.5,4.5,.8],[19,-12,4.5,.9],[25,3.5,4,.7],[-23,-1,4.5,.8]].map(([u,v,r,h])=>({line:[P(u,v)],r,h}))],
 /* sharp: its edge is drawn over seven metres (a point of that picture), not ten and more; so it reaches six metres farther than the floor */ground:[{kind:'chips',sharp:true,ring:Array.from({length:28},(_,i)=>{const a=i/28*6.2832,r=25.5+1.6*Math.sin(a*3+1)+1.1*Math.sin(a*5+.4);return U(Math.cos(a)*r,Math.sin(a)*r-2)})},{kind:'chips',sharp:true,ring:[U(16,15),U(28,15),U(29,5),U(17,4)]},{kind:'reef',sharp:true,ring:[U(-7,21),U(28,20),U(31,31),U(10,37),U(-9,33)]}],
 grass:[{ring:Array.from({length:24},(_,i)=>{const a=i/24*6.2832;return U(Math.cos(a)*50,Math.sin(a)*50)}),thick:.8,high:.46,dry:.16,flowers:.08,soft:6},
  {ring:Array.from({length:24},(_,i)=>{const a=i/24*6.2832,r=21.4+1.5*Math.sin(a*3+1)+Math.sin(a*5+.4);return U(Math.cos(a)*r,Math.sin(a)*r)}),thick:0,high:.1,soft:1.5},
  /* what comes up again where nobody has swept for a while: at the edge only */...[[-18.2,-9.4,1.5],[-11.4,17.2,1.5],[19.4,-5.4,1.3]].map(([u,v,r],i)=>({ring:Array.from({length:10},(_,k)=>{const a=k*.6283,q=r*(1+.3*Math.sin(k*2.3+i));return U(u+Math.cos(a)*q*1.5,v+Math.sin(a)*q)}),thick:.55,high:.24,dry:.5,flowers:.05,soft:1.4}))],
 /* the tracks of the sledge, the beds the blocks came out of, chisel lines and wedge holes: quarry.js, painted by gpu/wild/hewn.js. Here only where feet have worn through to the earth, before the workers' roof */
 torn:[{line:[P(20,6.4),P(21.4,8.2)],half:.9}],
 things:[
  /* no higher than four metres: the picture ends there, and a face that is cut off is none */
  /* ---- the wall, from left to right: raw rock, the face with one arm, the straight steps where blocks were cut, the back with a foot, raw rock ---- */
  y('cliff',-5.2,23.4,{...eye(-14),s:.72}),y('half_guardian',3.6,21.5,{...eye(6),s:.76,y:-.45}),
  y('block',10.4,20.6,{...eye(0),y:-.1}),y('block',10.9,22.6,{...eye(0),y:1.1}),y('block',9.9,24.6,{...eye(0),y:2.4,level:69.4}),
  y('cliff',10.6,28,{...eye(4),s:1,level:68.6}),y('half_guardian_back',18.3,20,{...eye(-10),s:.86,y:-.3}),y('cliff',26.6,20.2,{...eye(-26),s:.7}),
  y('scaffold',12.8,18.2,{...eye(8),s:.96}),
  y('fern',-3.4,20.6,{s:.8}),y('fern',7.4,19.3,{s:.66}),y('fern',22.9,18.3,{s:.9}),y('fern',14.9,24.5,{s:.9,y:.2}),y('fern',1,26.4,{s:1.1}),y('broad',5,28.5,{h:1.4,r:1}),y('fern',14,30,{s:1.2}),y('broad',19,26.5,{h:1.5,r:1.1}),y('fern',-3,29,{s:1.2}),y('fern',23,25.5,{s:1.1}),
  /* ---- the workers' place at the right, its open side to the eye ---- */
  y('leaf_roof',22.6,11.4,{...eye(8)}),y('camp_kit',23.4,4.6,{...eye(20)}),y('block',26.8,7.4,{...eye(40),s:.45}),
  /* ---- stones on their way out, at the left edge and toward the eye ---- */
  /* THE FOUR HE IS LED INTO, dressed and left standing where the sledge comes by */y('block',-13.8,4.0,{...eye(64),s:.88,y:-.06}),y('block',13.6,-5.4,{...eye(-58),s:.88,y:-.06}),y('block',1.2,14.2,{...eye(-8),s:.84,y:-.06}),y('block',-12.6,-8.6,{...eye(34),s:.84,y:-.08}),
  /* one is going out on rollers, one is being split */y('block_rollers',-17.4,-15.0,{...eye(38)}),y('split_block',15.6,-15.5,{...eye(-28),y:-.04}),
  /* THE SECOND SLEDGE, loaded and lashed, for the day after: outside his ground */...['sledge','sledge_lashing'].map(k=>y(k,-17.2,16,{...eye(47),s:.74,level:66.95})),y('block',-17.2,16,{...eye(47),s:.74,level:66.95+1.35*.74}),
  /* a block still in its trench at the foot of the slope, and one only drawn on the rock */y('half_block',-9.4,20.4,{...eye(-8)}),
  /* THE WORKED FLOOR (the kit's group 11): all of it under fifteen centimetres, nobody is stopped. The two grooves of his sledge, worn into the rock from one edge of the floor to the other, as far apart as its beams are; both ends closed *//* two centimetres over one another */...[-11.97,-3.99,3.99,11.97].map(a=>sq('rock_track',0,a,90)),sq('rock_track_end',0,17.94,90),sq('rock_track_end',0,-17.94,-90),
  /* left of them three small beds, one a quarter turned, with the next block bored and the one after it drawn; on the right, beyond the great opening, the same */sq('cut_bed',-6.4,6.4),sq('cut_bed',-6.6,2.3),sq('cut_bed',-11.5,4.6,90),sq('wedge_line_long',-7.4,-1.0),sq('mason_marks',-7.6,-4.6),sq('wedge_line',15.0,-4.1),sq('wedge_line_long',8.3,4.3),sq('mason_marks',7.6,7.6),
  /* rollers and levers, by the workers' roof */y('roller_stack',17.4,14.8,{...eye(-12)}),y('block',-22.4,3.4,{...eye(-35),s:.5,y:-.05}),
  /* THE BLOCK STILL IN THE FLOOR, at the left rim, outside the Foreman's 21 m (its nearest corner 21.3): free on three sides, by its back it hangs on the rock; a row of wedges is in, and the levers lie ready behind it. The bed it was first set in, the last on the right, is an empty one: that block has gone */sq('block',-18.6,-15.6,90,{s:.9,y:-.30}),sq('half_freed',-18.6,-15.6,90),sq('levers',-21.3,-14.4,96),
  /* CHIPS: swept into heaps at the edge, and what the broom has not reached yet, flat, by the beds */y('chip_heap',-18.9,6.4),y('chip_heap',4.2,-19.8,{s:1.05}),...[[-15.6,-12.6,40],[12.6,-16.4,110],[14.4,12.9,10],[-13.9,13.6,70]].map(([u,v,t])=>y('chip_spill',u,v,{s:.85,turn:t})),/* two tips grown into a bank, clear of the way the sledge goes out */y('chip_heap_l',-3.9,-22.3,{...eye(14),s:.92,y:-.06}),y('chip_heap_l',.9,-23.2,{...eye(200),s:.84,y:-.08}),y('chip_bank',18.2,-10.2,{...eye(-50)}),y('chip_heap',20.6,.6,{s:.8}),...[[8.6,-15.2,0],[11.2,-4.8,70],[-9.7,8.4,20],[6.2,3.3,0],[17.6,-12.2,160],[-7.6,.9,100]].map(([b,a,t],i)=>sq('chip_spill',b,a,t,{s:[1,.8,.9,.7,1,.8][i]})),
  ...spoil(9.4,-19.4,1,70),...spoil(20.4,-8.8,.9,210),...spoil(-22.4,8.4,1,300)],
 more:[/* on the hill, and to both sides up the picture */g('canopy',2,40),g('canopy',17,39),g('canopy',30,30),g('canopy',-30,26,{s:.9}),g('fernbank',-22,22),g('canopy',36,12),g('fernbank',31,13),g('lowfern',31,-10),g('cycads',28,20.5),
  /* toward the eye: nothing over a hip */g('lowfern',-20,-19),g('lowfern',-4,-26),g('lowfern',13,-24),g('lowfern',23,-16),g('lowfern',-27,-9),g('lowfern',-28,3),g('lowfern',4,-29),g('lowfern',28,-3.5),g('cycads',24,-22,{s:.8})],
};
