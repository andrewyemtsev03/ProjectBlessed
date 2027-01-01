// THE EDIT: every shot of the trailer in its order. [take, from second, seconds, what it shows, {…}]
//   quiet: a place, heard softly     gain: dB on top of the level cut.mjs finds by itself     tail: seconds its sound goes on under the next shot     lead: its sound begins so much earlier     hit: an extra blow under its first picture (dB)     in/out: fade of the picture     mute: no sound     under: other game sound laid beneath, [take, from, seconds, second of the shot, dB]
//   ['card','GRACE.',seconds,...] letters on black      ['black',0,seconds] nothing at all
export const EDIT=[
['d_open',1.0,4.0,'Snow, wind, the shrine far off',{quiet:1,in:1.4,tail:.1,gain:3}],
['e_shrine',.4,2.0,'The shrine, its fire',{quiet:1,tail:0}],
// first hard cut, on a blow
['d_sword',.50,1.15,'Sword and torch among the skeletons',{hit:0}],
['p_swords',.72,.95,'Two swords: the whirl'],
['d_sword',2.02,1.0,'They burst',{tail:.5}],
// the places
['e_court',.3,1.8,'The red court',{quiet:1,hit:-3}],
['e_sundial',.6,1.7,'The sun arena',{quiet:1,hit:-5}],
['e_field',.5,1.8,'The burning field',{quiet:1,hit:-3}],
['e_glass',.6,1.7,'The glassworks and the Last Door',{quiet:1,hit:-5}],
['e_ossuary',.6,1.6,'The ossuary and its jars',{quiet:1,hit:-3}],
['e_ringers',.6,1.5,'The ringers\' gallery',{quiet:1,hit:-5}],
['e_choir',.6,1.9,'The drowned crypt, the Lady waits',{quiet:1,hit:-3,tail:0}],
['s_gate',.9,3.2,'Out into the light: surf, the temple gate',{quiet:1,lead:.35,gain:5}],
// the packs
['s_stalk',1.45,1.25,'Surf stalker burns in the surf'],
['s_hud',.28,1.9,'The runners, as the player sees it',{hud:1}],
['s_flyers',2.15,1.25,'Cliff flyer burns in the air'],
['s_packlow',.68,.85,'Torch into the pack'],
['s_stalk',5.75,1.05,'Fire on the water',{tail:.05}],
// the bell turns it
['g_bell2',.55,1.15,'The Bellwraith strikes his bell',{tail:1.6,gain:3}],
['g_bell2',2.32,1.35,'Blow after blow on the bell-head'],
['g_lady',3.72,1.0,'Our Lady turns, the pillar breaks'],
['g_wheel',1.30,1.25,'The Wheel takes fire'],
['g_beast',1.15,1.35,'The Sting-Tailed Beast'],
['g_door',1.92,1.25,'The Last Door claps shut, fire'],
['s_club',.45,1.3,'The Club-tail brings the club down'],
['g_serpent2',0,1.35,'The serpent, both heads',{gain:2}],
['g_serpent2',3.35,1.5,'He strikes the head that bit'],
['s_rex',.95,1.75,'The Tyrant roars',{gain:3,tail:.5}],
// the arsenal
['card','GRACE.',.5,'Card',{hit:0}],
['card','GRACE. CHAOS.',.5,'Card',{hit:0}],
['card','GRACE. CHAOS. FATE.',.95,'Card',{hit:2}],
['p_torch',.68,.85,'Two torches: the wheel of fire'],
['w_storm',1.28,.85,'Mjolnir: lightning'],
['w_reapd',1.72,.85,'The Chaos Harvester\'s great scythe'],
['w_fate',.33,.6,'Severance, the Fate gun'],
['p_guns',2.86,.62,'Two Cinder Maws'],
['w_hook',.50,.8,'Widow\'s Hook: the dash'],
['w_hook',1.85,.9,'Widow\'s Hook: the fire sweep'],
['w_freeze',.32,.6,'Still Heart: frozen'],
['w_freeze',1.66,.6,'Shattered'],
['w_bone',3.85,.85,'The Giant\'s Bone'],
['w_thorn',.95,.85,'Thorn-iron, let go'],
['p_swords',2.85,.85,'Two swords: the leap'],
['w_chest',2.35,1.9,'The gold chest',{tail:.5}],
// the Tyrant last
['s_plough',.95,1.75,'The Tyrant ploughs, he is through'],
['s_run',.75,1.55,'The Tyrant charges',{gain:3,tail:0,under:[['s_rex',1.05,1.05,.5,1]]}],
['black',0,1.3,'Silence'],
['card','UNBLESSED',4.2,'UNBLESSED',{title:1,out:1.0}],
];
