/* WHERE EVERY PLANT OF THE SHORE STANDS, by hand. node plants.mjs writes assets/shore/plants.json and says what stands where one walks and what would hide him from the camera.
   A line is one plant: C cycad size, height of its trunk | T tree fern size, height | F fern size | B bush half its width, height | U round leaves size | S young cycad size | D dry frond lying on the sand, turn | R boulder size (1: 2.6 m wide), turn, how far it leans (degrees)
   H a stand of horsetails, in wet ground and in the shallows: how high, how far it reaches
   ^ behind a plant: it grows on top of the sculpt that stands there (things.mjs), not on the ground under it
   K the roof of an old tree: size of its leaves, half its width, height of its lowest leaves. The trees one sees the trunk of stand in things.mjs (oldtree) and get their roof here by themselves
   Along the jungle they stand in groups. Each was put together by hand (GROUPS: right along the edge, out toward the open sand) and is set by hand: G name x z turn (degrees: where its front looks; 0 the sea, 90 east) size. No two that lie within one picture are the same */
import fs from 'node:fs';import {fileURLToPath} from 'node:url';import {at} from './land.mjs';import {read,placed} from './things.mjs';import {above} from './stamp.mjs';
const GROUPS=`
= lean: a cycad steps out of the wood, ferns at its foot, a stone beside it
C .2 -.7 1.15 1.15 | F -1.5 .05 1.0 | F -.5 .5 .75 | F 1.3 .2 .9 | U 2.4 -.6 1.0 | S -2.9 -.3 .95 | B -2.1 -2.1 1.25 1.6 | B .9 -2.6 1.3 1.8 | B 3.1 -2.3 1.2 1.6 | F -3.7 -1.4 1.0 | R -1.2 1.15 .30 40 | R -.55 1.35 .13 200
= bank: low, the wood stands back
F -2.9 -.3 1.0 | F -1.7 .15 .85 | U -.4 -.4 1.05 | F .8 .2 .95 | F 1.9 -.2 1.1 | S 3.0 -.4 .9 | B -2.2 -1.9 1.2 1.3 | F -.6 -1.7 1.15 | B .9 -1.9 1.25 1.5 | B 2.9 -2.0 1.2 1.6
= treefern: a tree fern over a bed of ferns
T 0 -1.7 1.2 2.9 | F -1.1 0 .95 | F 0 .35 .8 | U 1.2 -.3 1.1 | F 2.4 0 1.0 | B -2.2 -1.6 1.25 1.7 | B 2.3 -2.0 1.3 1.8 | F -2.6 -.2 1.05 | B .5 -3.4 1.35 2.1 | B -2.0 -3.6 1.3 1.9
= pair: two cycads, a small one before a tall one
C -1.1 -.9 1.05 .8 | C 1.3 -1.8 1.2 1.7 | F .2 .1 .9 | F -2.5 -.1 1.0 | F 2.5 -.2 1.0 | F 1.2 .45 .7 | U 3.2 -1.1 1.0 | B -2.7 -2.0 1.25 1.6 | B -.4 -3.0 1.3 1.9 | B 3.0 -2.8 1.25 1.8 | R 1.9 .75 .22 120
= round: the great round leaves
U -1.3 -.2 1.15 | U .3 -.5 1.2 | F 1.7 .05 .95 | F -2.5 .05 .9 | F -.5 .5 .75 | U 2.8 -.7 1.05 | B -.7 -2.1 1.3 1.6 | B 1.6 -2.2 1.25 1.7 | F -3.0 -1.3 1.1 | B -3.0 -2.9 1.3 1.8
= roots: what grows between the roots of an old tree; its trunk stands at 0 -3.2
F -1.9 -.1 1.0 | F -.7 .3 .8 | F 1.5 .1 .95 | U 2.6 -.6 1.0 | S .4 -.4 .85 | B -3.0 -1.8 1.2 1.5 | B 3.2 -2.2 1.25 1.6 | F -1.5 -1.3 1.0 | F 1.7 -1.4 1.0
= low: nothing over one's hip, for the side the camera looks from
F -2.7 -.2 1.0 | F -1.5 .1 .85 | F -.3 -.3 1.05 | S .9 -.1 .8 | F 2.0 0 .95 | F 3.0 -.4 1.0 | U -2.0 -1.4 .9 | F -.8 -1.6 1.1 | F .5 -1.3 1.0 | U 1.8 -1.5 .95 | F 3.0 -1.7 1.05
= thick: the wood behind the first row
B -2.4 0 1.35 2.0 | B .1 .4 1.35 2.1 | B 2.5 -.1 1.35 2.0 | F -1.2 -1.4 1.2 | B 1.4 -2.2 1.35 2.1 | B -1.9 -2.5 1.3 1.9 | F 3.4 -1.9 1.2 | U 0 -3.6 1.15
= fernery: tree ferns, one over the other
T -1.6 -.4 1.15 2.7 | T 1.7 .2 1.2 3.3 | F -.1 .9 1.1 | F -3.0 .7 1.05 | F 3.2 1.2 1.0 | B 0 -1.6 1.3 1.9 | B -2.9 -1.8 1.3 1.8 | B 2.9 -1.9 1.3 2.0 | U .4 -.1 1.05`;
const LIST=`
# THE ARRIVAL COVE. Where the rock of the cape ends the green begins, low at first
G round -92.9 -5.4 48 .92 | G lean -89.9 -8.3 42 | G bank -85.9 -11.4 24 | G roots -81.6 -13.5 16 | G treefern -76.0 -13.4 -4 | G pair -70.4 -12.7 3 | G round -65.4 -13.6 4
F -95.6 -4.3 .85 | F -94.9 -5.4 1.0 | S -94.0 -4.5 .8
# the crown of the cape (plan.mjs: TIDE): the wood comes up to the back of the rock and looks over it
G round -110.3 -9.1 -2 | G lean -105.6 -9.9 8 | G bank -100.9 -9.5 20 .95 | F -112.4 -7.6 1.0 | F -108.0 -8.2 .9 | U -106.9 -8.7 .9 | F -103.1 -9.0 .95 | F -98.9 -7.6 1.0 | B -97.5 -7.3 1.1 1.2 | F -98.3 -5.9 .9 | S -97.5 -5.0 .8 | U -98.3 -4.7 .8
# and behind that it closes
G fernery -111.3 -12.7 -14 | G thick -113.0 -11.2 -30 .95 | G thick -106.4 -13.5 0 | G treefern -101.7 -13.5 14 | G thick -97.3 -11.8 30 .95 | K -113.3 -16.0 1.05 3.4 4.2 | K -108.3 -17.8 1.1 3.5 4.6 | K -102.7 -18.0 1.05 3.4 4.4
G round -113.4 -11.0 -20 | G thick -115.2 -12.9 -10 | G fernery -116.6 -16.4 -16 | G thick -111.9 -16.0 0 | K -118.0 -19.4 1.1 3.5 4.4 | K -113.0 -21.0 1.05 3.4 4.6
# on the rock itself: what has found a crack
F -111.1 -3.6 .75 ^ | F -110.5 -4.6 .95 ^ | B -109.7 -5.5 .9 .9 ^ | F -108.4 -6.7 .85 ^ | F -106.4 -6.5 .7 ^ | U -105.0 -7.5 .8 ^ | F -103.8 -6.6 .9 ^ | F -102.6 -7.6 .85 ^ | S -101.4 -6.5 .75 ^ | F -100.6 -4.6 .6 ^ | F -108.7 -2.6 .5 ^ | F -104.6 -3.2 .5 ^ | F -104.1 -4.0 .65 ^
# stones before the cape, the sea has rolled them round
R -97.4 2.9 .46 120 -5 | R -109.6 1.5 .80 20 4 | R -108.3 3.3 .34 250 | R -110.6 3.5 .52 140 -6 | R -94.3 -2.2 .52 30 6 | R -93.5 -1.5 .27 200 | R -93.0 -2.5 .16 90 | R -93.7 7.6 .38 140 -6 | R -92.9 8.5 .20 20 | R -94.6 8.6 .60 250 5
# behind the first row
G thick -90.6 -13.0 40 | G thick -86.0 -15.8 20 | G thick -77.9 -18.3 0 | G thick -71.6 -17.0 0 | G low -67.0 -17.6 0
# the wood beside the path to the glade, low on the side one looks from
G low -62.1 -15.6 58 | G lean -63.9 -13.9 30 .9 | G low -61.4 -18.7 98 | G low -65.7 -23.4 146 | B -63.9 -17.8 1.1 1.1 | F -64.6 -20.6 1.1 | F -66.0 -21.8 1.2 | F -67.0 -23.2 1.0 | F -64.7 -23.6 1.0 | B -68.6 -20.6 1.2 1.1 | F -70.4 -22.8 1.1 | U -69.9 -21.4 1.0 | B -72.6 -20.2 1.2 1.3
G pair -54.9 -15.7 -47 | G treefern -55.5 -19.4 -78 | G round -58.0 -23.3 -66
# THE FERN GLADE (plan.mjs: SPRING): a round of trodden earth under the open sky, and at its back the rock over which the stream comes down. Low in the south, where one looks over it
G low -71.7 -26.6 128
G bank -73.5 -30.9 92
G treefern -75.1 -34.0 62
# the corner of the chest: a fallen trunk before it (things.mjs), cycads and the great leaves behind
G pair -71.7 -39.9 34 .95
# the arm of the pool runs off under them, between boulders
U -67.7 -39.8 1.05 | U -68.7 -40.8 1.15 | U -69.4 -42.2 1.1 | U -70.2 -43.3 1.2 | U -66.8 -42.5 1.0 | U -68.1 -43.6 1.15 | U -69.2 -45.5 1.1 | H -66.2 -40.3 1.5 .5 | H -67.9 -41.5 1.7 .6 | F -67.8 -38.8 .85 | F -70.6 -44.7 1.1
R -66.4 -38.8 .40 40 6 | R -65.9 -41.3 .52 210 | R -65.3 -38.4 .20 130 | R -67.1 -40.9 .24 300
# the slope left of the rock, and the wood on the hill
T -66.0 -45.0 1.15 1.9 | F -66.0 -43.4 .95 | F -67.0 -44.1 1.0 | F -67.6 -45.2 1.05 | S -65.0 -45.7 .9 | B -65.9 -47.1 1.2 1.5 | B -68.0 -47.0 1.25 1.7
G fernery -69.5 -47.8 14 | G thick -73.4 -45.9 52 | G thick -75.5 -40.0 50 | G fernery -74.0 -43.5 46 1.05 | G thick -64.2 -50.8 -8 | G thick -70.2 -52.0 24 | G thick -65.5 -55.0 0 | G thick -75.7 -51.4 30
F -62.5 -48.4 .85 | F -63.1 -47.7 .8 | U -62.6 -49.3 .8 | F -64.4 -47.0 .9 | F -64.0 -48.0 1.0 | U -63.6 -48.7 .95 | F -65.4 -47.0 1.0 | F -64.6 -48.7 1.05 | U -63.7 -49.5 1.0 | F -66.2 -48.8 1.1 | B -65.7 -50.1 1.2 1.5 | F -63.2 -50.7 1.0 | U -64.0 -51.8 1.1 | F -66.9 -49.9 1.0 | F -67.5 -48.3 1.05 | U -67.2 -46.5 1.0 | F -68.4 -49.2 1.1
# on the rock, both banks of the stream
F -61.5 -44.1 .75 ^ | F -61.9 -45.8 .95 ^ | U -62.1 -47.3 .8 ^ | F -60.2 -47.0 .8 ^ | T -60.9 -48.9 1.1 1.5 ^ | F -58.5 -48.4 .85 ^ | B -59.3 -49.6 1.0 1.1 ^ | F -56.0 -41.7 .7 ^ | F -54.8 -40.6 .9 ^ | C -53.4 -42.2 .9 .6 ^ | F -54.4 -43.2 .75 ^ | T -51.7 -43.9 1.15 1.9 ^ | F -53.1 -44.7 .9 ^ | U -53.3 -46.3 .8 ^ | F -52.9 -40.6 .7 ^ | F -63.1 -44.9 .6 ^ | F -60.9 -42.9 .55 ^ | F -57.7 -40.8 .5 ^ | F -54.8 -39.5 .65 ^ | F -63.6 -46.1 .7 ^
# where it comes out of the wood: from under leaves, nobody sees it begin
U -56.4 -48.5 .85 ^ | F -55.4 -48.3 .9 ^ | F -54.5 -47.7 .95 ^ | U -53.6 -47.0 .85 ^ | F -57.3 -48.6 .8 ^ | F -53.5 -47.8 1.0 ^ | F -54.7 -48.7 1.0 ^
F -55.1 -50.0 1.0 | F -53.6 -49.6 1.05 | F -52.6 -48.5 1.0 | U -54.0 -50.5 1.1 | U -52.5 -49.8 1.1 | F -56.0 -51.0 1.0 | F -51.3 -48.4 1.05 | B -54.5 -51.9 1.25 1.6 | B -52.1 -51.0 1.3 1.8 | B -50.3 -49.5 1.3 1.8
T -57.5 -52.5 1.2 2.6 | T -50.2 -47.8 1.15 2.3 | T -48.2 -45.0 1.2 3.0 | T -62.3 -52.9 1.15 2.7
G thick -57.2 -55.1 0 | G thick -51.2 -53.4 -20 | G thick -46.8 -48.6 -34
# the right side, up from the pool to the hill
H -57.6 -36.6 1.6 .5 | H -58.6 -35.5 1.3 .4 | F -57.0 -35.2 .9 | F -55.9 -36.2 1.0 | U -55.6 -34.9 1.05 | F -54.5 -36.2 1.05 | R -56.3 -38.0 .55 70 | R -55.7 -37.3 .26 190 | R -58.3 -34.3 .34 250 5 | R -57.9 -33.7 .17 20
F -52.5 -36.9 1.0 | T -51.5 -38.1 1.15 2.2 | F -52.7 -37.8 .95 | B -49.7 -39.2 1.25 1.6 | F -51.5 -39.4 1.0 | F -50.7 -40.6 .95 | U -49.6 -40.7 1.05 | F -50.2 -37.7 1.0 | F -49.7 -42.3 1.0 | B -48.2 -41.5 1.2 1.6 | U -49.0 -38.3 1.1 | F -48.4 -42.8 1.05
G treefern -54.2 -33.4 -96 | G lean -56.3 -30.3 -108 .95 | G bank -58.1 -27.0 -116 .9 | G fernery -49.7 -36.4 -64 | G thick -51.0 -32.1 -100 | G thick -52.8 -27.8 -104 .95 | G thick -46.4 -40.5 -50
# between the glade and the lair
T -52.4 -30.2 1.2 3.0 | T -53.3 -26.0 1.15 2.8 | T -48.7 -32.8 1.2 3.1 | G thick -49.6 -29.4 -100 | G thick -47.1 -34.5 -80
T -50.2 -23.1 1.2 2.4 | T -48.0 -21.8 1.2 2.6 | T -47.6 -25.5 1.2 2.8 | G thick -48.5 -23.7 -104
# the crest of the hill, closed: behind it the place ends
T -61.4 -57.3 1.2 3.2 | T -65.1 -57.3 1.15 2.8 | T -69.4 -57.0 1.2 3.3 | T -57.6 -57.4 1.2 3.0 | T -73.2 -56.9 1.15 2.9 | T -51.2 -55.0 1.2 3.0 | T -48.4 -52.5 1.15 2.6
G thick -61.9 -58.0 -6 | G thick -67.2 -58.1 20 | G thick -72.2 -58.2 30
# the roof over it: none between the sun and the fall. Low at the crest and toward the lair
K -59.6 -58.3 1.1 3.5 3.0 | K -64.2 -58.4 1.1 3.5 3.0 | K -68.9 -58.3 1.1 3.5 2.8 | K -73.6 -58.1 1.1 3.5 2.8 | K -54.6 -58.2 1.1 3.5 3.2 | K -50.0 -57.4 1.1 3.5 3.2 | K -50.6 -29.1 1.1 3.5 3.0 | K -47.0 -34.6 1.05 3.4 3.0 | K -48.7 -23.3 1.1 3.5 2.8 | K -48.1 -26.7 1.1 3.5 4.0
K -76.5 -48.4 1.05 3.4 5.0 | K -75.1 -43.5 1.1 3.5 5.4 | K -67.4 -50.1 1.05 3.4 5.4 | K -70.0 -55.3 1.1 3.5 5.0 | K -60.5 -53.7 1.05 3.4 5.0 | K -52.9 -52.1 1.1 3.5 5.2 | K -54.6 -57.0 1.05 3.4 5.2 | K -81.8 -44.8 1.05 3.4 5.2 | K -47.3 -53.7 1.1 3.5 5.4
# THE LONG BEACH, as far as the open mouth of the lair
G bank -50.6 -14.2 -6 | G roots -45.6 -13.8 2 | G lean -40.2 -14.3 4 | G bank -36.4 -14.9 4 .85 | G low -36.3 -18.0 131 .9
G thick -51.4 -18.2 0 | G thick -41.3 -17.6 10 .9 | G thick -53.0 -23.0 0 | B -42.0 -21.9 1.2 1.4 | F -40.7 -21.9 1.0
R -43.1 -12.5 .46 70 5 | R -42.2 -12.3 .22 240 | R -52.9 -13.0 .34 160 | R -34.0 -14.0 .40 300 -5 | R -33.2 -14.6 .18 80 | R -78.7 -12.5 .42 110 | R -79.5 -12.2 .17 30 8 | R -67.8 -11.9 .26 210
# the roof of the wood
K -98.6 -15.5 1.0 3.2 5.2 | K -94.6 -20.6 1.1 3.5 5.8 | K -87.6 -20.8 1.05 3.4 5.3 | K -80.2 -23.0 1.1 3.5 5.9 | K -90.6 -27.2 1.0 3.3 5.4 | K -84.0 -29.2 1.15 3.6 6.0 | K -99.4 -24.6 1.0 3.2 5.5 | K -96.0 -31.6 1.1 3.4 5.7 | K -89.0 -35.0 1.05 3.4 5.6 | K -81.6 -36.6 1.1 3.5 5.9
K -55.0 -27.8 1.0 3.2 5.3 | K -49.8 -24.6 1.1 3.4 5.8 | K -53.2 -34.6 1.1 3.5 5.8 | K -48.4 -31.0 1.0 3.2 5.2 | K -49.2 -39.4 1.1 3.5 5.7
#
# THE LAIR. The rock at its gate, before which it can be made to run (plan.mjs: STOPS), and smaller ones by it
R -18.9 -26.2 1.12 205 -4 | R -17.5 -24.9 .46 40 6 | R -19.9 -24.6 .24 130
# its north, behind the fallen giant: old trees whose trunks one sees, the wood close and dark between them
G lean -39.9 -46.3 52 | G roots -34.3 -49.3 24 | G bank -29.4 -51.0 2 | G roots -24.6 -51.1 0 | G pair -20.4 -49.6 -26 | G roots -17.0 -43.9 -62 .95
G thick -43.2 -49.4 50 | G thick -38.6 -54.4 20 | G thick -29.8 -54.8 0 | G thick -20.4 -54.4 -14 | G fernery -14.8 -50.6 -40 | G thick -33.0 -58.0 0 | G thick -25.0 -58.4 0
# its east, as far as the passage
G treefern -13.0 -40.2 -84 | G round -12.6 -36.0 -96 .95 | G thick -9.4 -42.6 -70 | G fernery -8.6 -37.6 -80 | G thick -9.8 -33.4 -70 .95
# its west, in the shade of the wood: low where one looks over it
G treefern -44.2 -41.4 64 | G round -44.5 -36.6 80 | G low -45.0 -32.0 92 | G bank -44.5 -27.4 102 .95 | G low -43.0 -23.4 122 | G low -39.9 -20.0 134
G thick -48.6 -43.0 60 | G thick -48.6 -37.4 80 | G thick -48.8 -31.6 90 | G thick -48.2 -25.8 104 | G thick -45.2 -20.6 126 .95
# along the passage to the forecourt: low on the side one looks from
G round -11.6 -31.0 -52 .95 | G treefern -10.0 -27.2 -66 | G bank -9.8 -23.6 -84 .9 | F -17.4 -26.1 .9 | F -16.3 -26.3 .8 | U -15.5 -25.7 .9 | F -16.7 -25.0 1.0 | G low -14.9 -25.0 118 .85
G thick -6.6 -30.0 -60 | G thick -5.6 -25.2 -80 .95
# the roof over all that
K -41.4 -51.0 1.05 3.4 5.7 | K -30.0 -56.0 1.1 3.5 5.9 | K -19.2 -52.8 1.05 3.4 5.6 | K -9.4 -45.8 1.1 3.5 5.9 | K -7.0 -39.2 1.0 3.2 5.4 | K -6.2 -32.4 1.05 3.3 5.6 | K -3.4 -26.6 1.0 3.2 5.4
K -47.2 -47.4 1.05 3.4 5.7 | K -38.4 -58.4 1.1 3.5 5.9 | K -22.6 -58.6 1.05 3.4 5.6 | K -14.2 -56.0 1.1 3.5 5.8 | K -7.6 -52.0 1.05 3.4 5.7 | K -50.6 -44.4 1.05 3.3 5.6
#
# THE RIVER. At the beach it lies open. Stones lie at the head and at the foot of its island and on the bend of the west bank, horsetails stand with their feet in the water
R 31.75 -13.55 .62 20 4 | R 32.75 -12.9 .38 140 | R 30.95 -13.15 .25 250 -6 | R 31.05 -5.75 .34 80 | R 30.5 -6.3 .18 10
R 27.55 -6.7 .80 205 -5 | R 26.5 -7.75 .46 60 | R 28.6 -5.75 .38 130 7 | R 27.25 -5.25 .20 300 | R 36.5 -10.9 .55 70 | R 37.3 -10.1 .26 190 8 | R 35.6 -9.3 .30 330
H 32.45 -11.3 1.8 .75 | H 32.5 -8.2 1.6 .6 | H 30.65 -7.6 1.3 .45 | H 26.7 -10.3 1.9 .8 | H 27.1 -12.2 1.9 .75 | H 26.9 -9.0 1.4 .5 | H 35.2 -12.9 1.85 .8 | H 34.6 -14.6 1.6 .6
# up the valley, its west bank: low at the water, tree ferns behind, the great trees stand back so that the sun comes in
H 26.9 -16.4 1.7 .6 | H 26.5 -20.3 1.9 .8 | H 27.0 -21.9 1.5 .5 | H 26.0 -27.9 2.0 .85 | H 25.9 -33.4 1.9 .7 | H 26.6 -37.2 2.0 .8 | H 27.9 -38.4 1.6 .55
G bank 24.2 -24.6 90 .95 | G treefern 24.3 -30.2 88 | G pair 25.0 -35.9 80 | G round 26.3 -40.9 54 .95
G thick 20.6 -25.8 90 | G thick 20.4 -31.6 90 | G fernery 21.2 -37.2 80 | G thick 22.2 -42.2 64 | G thick 12.4 -25.4 0 | G thick 17.0 -24.2 30 | G thick 16.6 -29.6 90 | G thick 16.4 -35.6 90 | G thick 17.6 -41.4 70
# its east bank, a tongue of wood between the river and the nests
G round 35.3 -21.4 -90 .95 | G low 34.7 -26.7 -86 .9
F 38.6 -27.4 .95 | F 39.3 -26.0 .9 | U 40.1 -24.9 .95 | F 41.0 -23.4 1.0 | S 38.2 -24.0 .8 | F 39.3 -22.2 .95 | F 37.8 -20.6 1.0 | U 37.2 -19.5 .95 | F 37.5 -17.5 .9
T 36.5 -22.9 1.15 2.8 | B 37.0 -26.6 1.25 1.5 | B 38.4 -25.2 1.2 1.4 | B 39.4 -23.2 1.25 1.5 | B 38.6 -21.9 1.25 1.6 | B 36.8 -20.8 1.3 1.9 | C 36.4 -18.9 1.15 1.5 | B 35.9 -17.9 1.25 1.7
F 35.9 -16.8 .95 | F 35.9 -15.3 .9 | S 36.6 -14.5 .9 | F 37.6 -13.8 .85 | C 37.0 -15.3 1.1 .9 | F 38.5 -12.9 .85 | U 38.6 -14.3 .85 | B 36.9 -16.4 1.1 1.3 | R 36.9 -12.9 .42 64 | R 37.7 -12.6 .19 200 | R 41.0 -14.2 .28 30 6
H 33.1 -22.7 1.8 .6 | H 33.9 -17.4 1.9 .8 | H 32.9 -29.0 1.9 .7 | H 36.7 -35.0 1.9 .8 | H 36.9 -36.9 1.7 .6
# where one climbs out of the valley to the nests: what stands on this side of the way looks down to the river
G roots 39.1 -32.8 -56 | G lean 38.1 -36.3 -78 .95 | G treefern 41.5 -29.3 -52 .95 | G pair 42.6 -30.6 -24 .85 | G roots 37.6 -40.8 -60 .95
G thick 41.8 -38.6 -60 | G thick 45.6 -35.2 -40 | G fernery 45.4 -31.6 -30 | G thick 47.6 -32.8 -10 | G thick 49.6 -36.8 -20 | G thick 44.4 -42.8 -50
# stones in the run of the water and round the pool
R 29.0 -17.2 .64 30 6 | R 30.3 -18.2 .38 200 | R 28.1 -24.4 .66 110 -5 | R 29.2 -25.4 .36 40 | R 31.0 -27.4 .58 250 5 | R 31.9 -26.5 .30 90 | R 34.9 -39.4 .76 15 -4 | R 35.7 -38.2 .40 160 | R 28.6 -40.2 .82 220 6 | R 29.6 -41.4 .46 75 | R 28.2 -38.8 .34 310
# beside the fall and above it
T 27.2 -46.6 1.15 2.6 | F 28.1 -45.1 1.0 | F 27.0 -44.5 1.05 | U 26.0 -45.5 1.05 | B 26.4 -47.9 1.3 1.8 | B 29.0 -48.8 1.3 1.7 | G roots 24.6 -44.0 40
F 31.3 -47.4 1.1 | F 32.8 -46.9 1.0 | F 35.0 -45.7 1.0 | U 33.9 -46.8 1.05 | C 36.2 -45.9 1.1 .9 | T 31.0 -49.2 1.2 2.6 | T 37.9 -45.4 1.15 2.4 | F 37.2 -44.6 1.0 | F 38.8 -44.0 1.05 | B 33.2 -49.0 1.3 1.8 | B 35.4 -48.2 1.3 1.8 | B 39.6 -46.0 1.3 1.8 | B 37.4 -47.6 1.3 1.9 | B 30.2 -50.8 1.35 2.0 | B 33.4 -51.2 1.35 2.0 | B 41.8 -45.2 1.3 1.9
# the roof over the valley
K 17.4 -26.8 1.0 3.2 5.4 | K 16.8 -33.4 1.05 3.3 5.6 | K 17.8 -40.0 1.1 3.5 5.8 | K 12.0 -29.6 1.05 3.4 5.6 | K 11.4 -36.8 1.1 3.5 5.9 | K 15.6 -46.0 1.05 3.4 5.6 | K 29.4 -53.4 1.05 3.4 5.7 | K 35.8 -52.0 1.1 3.5 5.9 | K 42.2 -49.4 1.05 3.4 5.6 | K 46.6 -44.6 1.1 3.5 5.8 | K 46.4 -38.8 1.0 3.2 5.4 | K 51.4 -39.8 1.05 3.4 5.7 | K 47.9 -35.8 1.0 3.2 5.4 | K 21.6 -52.4 1.1 3.5 5.8
#
# THE FORECOURT
# the tip of the wood west of the stair: the first green one sees, as in the approved picture
C -15.8 -9.9 1.12 .95
F -17.0 -9.2 1.10 | F -14.7 -9.3 .95 | F -15.8 -8.5 .70 | F -18.1 -10.2 1.15 | F -14.0 -10.6 1.0 | U -16.9 -10.7 1.0 | S -18.9 -10.9 .9
B -17.3 -12.0 1.25 1.7 | B -14.7 -12.0 1.1 1.5 | B -19.9 -12.1 1.15 1.4 | U -18.6 -11.9 1.05
T -16.0 -13.0 1.12 2.7
# its western edge toward the lair, its eastern along the passage
F -20.9 -12.4 1.05 | B -21.6 -13.6 1.2 1.6 | F -22.8 -13.8 1.1 | C -22.0 -14.9 1.05 1.2 | F -23.4 -15.2 .95 | B -21.4 -16.6 1.2 1.5
F -14.0 -13.7 1.05 | F -14.0 -15.4 1.0 | U -14.3 -16.9 1.0 | F -13.9 -18.6 1.1 | B -15.2 -15.8 1.15 1.7 | B -15.1 -18.6 1.2 1.8 | F -14.2 -20.6 1.05 | B -15.4 -21.6 1.2 1.7
# inside
T -20.4 -14.8 1.15 3.1 | B -18.2 -14.4 1.3 2.0 | U -19.6 -13.6 1.1 | B -17.3 -16.4 1.3 1.9 | B -20.9 -16.9 1.35 2.1 | F -19.0 -16.2 1.2 | T -17.6 -18.9 1.1 3.4 | B -18.6 -19.4 1.3 2.0 | B -19.0 -17.7 1.3 1.7 | F -18.9 -21.6 1.2 | B -18.0 -21.4 1.35 2.1 | U -16.4 -20.2 1.1
# between the passage and the temple: a cycad leans over the flank of the stair
C -9.7 -10.3 1.0 1.25
F -9.8 -8.9 1.0 | F -8.7 -9.1 .80 | U -9.3 -9.6 .9 | F -9.4 -12.0 1.05 | B -8.7 -13.6 1.0 1.6 | F -9.6 -14.6 1.0 | B -8.6 -16.0 1.1 1.8 | F -9.7 -17.4 1.05 | T -8.4 -18.3 1.1 3.2 | B -9.4 -19.8 1.15 1.8 | F -10.1 -21.4 1.0 | B -8.4 -21.8 1.2 1.9
# on the bank against the west wall of the house: one looks up at it from the passage
F -7.9 -10.4 .8 | F -7.9 -11.6 .95 | U -7.7 -12.8 .85 | F -7.9 -14.3 1.0 | B -7.5 -15.5 1.0 1.4 | F -7.2 -16.8 .95 | F -6.9 -18.3 1.1 | S -8.6 -11.1 .75 | F -8.7 -14.9 .95
# east of the gate, behind the great beast of stone: where the wood closes round the hidden nook
T 5.3 -11.6 1.18 3.1
F 3.9 -9.6 1.0 | F 5.0 -9.3 .85 | F 6.1 -9.9 1.05 | U 4.8 -10.4 1.0 | F 7.4 -10.7 1.0 | F 8.8 -10.9 .95 | U 10.1 -10.8 1.0 | F 11.4 -10.3 1.05 | F 12.6 -9.8 .90
B 6.9 -12.2 1.25 1.9 | B 8.8 -12.4 1.3 2.1 | B 10.9 -12.0 1.2 1.7 | B 12.7 -11.2 1.15 1.5
C 14.6 -10.4 1.18 1.7
# the edge from the statue to the river
F 13.9 -8.8 1.0 | F 15.4 -8.8 .80 | U 15.9 -9.6 1.0 | C 17.6 -9.3 1.05 .75 | F 16.6 -8.7 .75 | F 18.8 -8.8 .95 | F 19.7 -9.4 1.1 | S 21.0 -9.6 1.0 | B 16.3 -11.3 1.25 1.8 | B 19.1 -10.9 1.25 1.7 | B 21.4 -11.1 1.15 1.5 | F 22.6 -10.7 1.05 | U 22.5 -12.0 1.05 | F 23.9 -11.6 1.0
C 24.0 -13.0 1.1 1.5 | F 24.9 -12.7 .85 | B 23.0 -14.4 1.2 1.7 | F 24.8 -14.6 1.05 | B 24.1 -16.6 1.2 1.7 | F 25.0 -18.2 1.0 | B 23.9 -19.4 1.25 1.8 | F 24.6 -21.2 1.05
# the wood behind that edge
T 10.0 -14.2 1.2 3.5 | T 18.0 -12.8 1.15 2.9 | T 21.4 -14.8 1.2 3.4 | T 13.9 -14.6 1.1 3.1
B 6.2 -14.4 1.3 2.1 | F 8.1 -14.3 1.2 | B 12.0 -13.8 1.3 2.0 | F 14.3 -12.6 1.2 | B 16.1 -13.9 1.3 2.1 | F 19.8 -13.2 1.2 | B 19.7 -15.0 1.3 2.0
B 7.6 -16.6 1.35 2.2 | U 9.4 -16.4 1.15 | B 11.6 -16.4 1.35 2.1 | F 13.4 -16.6 1.2 | B 15.4 -16.6 1.35 2.2 | F 17.6 -15.7 1.2 | B 18.2 -17.6 1.35 2.2 | F 21.6 -17.2 1.2 | B 21.9 -19.6 1.3 2.0
T 6.6 -19.2 1.15 3.3 | B 9.4 -19.0 1.35 2.2 | T 14.6 -19.6 1.2 3.6 | B 12.4 -19.4 1.35 2.1 | B 17.0 -20.2 1.35 2.2 | F 19.6 -20.0 1.2 | B 5.2 -17.0 1.3 2.1 | F 10.9 -21.4 1.2 | B 7.6 -21.8 1.35 2.1
# behind the house of the gate, for whoever pulls the camera far out
B -6.6 -19.4 1.3 2.1 | B -4.4 -18.4 1.35 2.2 | T -2.4 -19.0 1.2 3.6 | B -.6 -17.8 1.35 2.2 | B 1.6 -17.3 1.35 2.2 | T 3.2 -18.2 1.15 3.4 | B 3.4 -16.0 1.25 2.0 | B -5.2 -21.2 1.35 2.1 | F -2.8 -20.9 1.2 | B .2 -20.3 1.35 2.2 | B 2.4 -20.6 1.35 2.1
# and the wood straight behind the house, over which one looks from its landing
G thick -2.2 -24.2 0 | G fernery 3.8 -24.4 0 | G thick 9.0 -25.6 10 | G fernery -1.2 -29.2 0 1.05 | G thick 5.0 -29.6 0 | G thick .2 -34.0 0 | G fernery 6.4 -35.0 0 1.05 | G thick 1.8 -39.4 0 | G thick 7.6 -40.4 0
K .6 -26.8 1.05 3.4 5.2 | K 6.6 -26.6 1.05 3.4 5.4 | K 3.2 -32.8 1.1 3.5 5.2 | K -1.2 -37.6 1.05 3.4 5.2 | K 5.0 -39.8 1.1 3.5 5.4 | K -.6 -44.6 1.1 3.5 5.2 | K 8.0 -46.6 1.1 3.5 5.4
# stones along the foot of the wood, always two or three together, never in the open sand
R -18.7 -9.5 .40 35 | R -19.4 -9.7 .19 210 -8 | R -14.1 -8.3 .24 130 6 | R -10.6 -8.4 .33 75 | R -10.95 -7.75 .15 250 10
R -9.15 -5.75 .20 15 | R -9.05 -5.1 .11 300 -8
R 3.7 -8.85 .30 20 5 | R 3.45 -8.2 .14 190 | R 9.7 -10.0 .36 100 | R 10.4 -9.6 .18 320 -6
R 13.0 -8.45 .38 62 | R 12.35 -8.25 .16 200 8 | R 16.5 -8.25 .21 140 | R 20.2 -8.75 .52 250 4 | R 21.2 -8.9 .26 30 | R 20.75 -8.1 .13 100 -10 | R 23.6 -10.5 .33 205
R 9.95 -2.05 .15 80 | R 10.1 -1.6 .08 10
#
# THE HEADLAND. The wood comes up to it from the nests in one tongue, low where one goes past it
F 68.9 -12.5 .9 | F 69.5 -12.1 .8 | U 70.2 -12.9 .95 | F 69.0 -14.0 1.0 | S 71.3 -13.3 .8 | C 70.5 -14.6 1.1 1.2 | B 69.9 -15.3 1.15 1.4 | F 72.3 -15.3 .95 | T 71.9 -16.4 1.1 2.6 | F 70.2 -16.4 .9 | F 69.8 -22.0 1.0 | F 67.4 -22.9 .95 | B 68.9 -23.3 1.25 1.7 | T 68.4 -24.9 1.15 2.9 | F 66.9 -24.0 .95 | U 67.0 -25.1 1.0 | B 67.2 -26.9 1.25 1.7 | B 68.0 -28.1 1.3 1.9
R 68.1 -11.6 .34 70 5 | R 67.5 -11.3 .16 210
# between its floor and the wall behind it
B 73.3 -17.4 1.1 1.2 | F 74.7 -16.5 1.0 | U 73.9 -15.8 .85 | F 76.1 -15.8 .8 | R 77.2 -15.6 .44 60 4 | R 76.6 -15.2 .18 190
R 82.1 -15.9 .74 120 -5 | R 83.2 -15.3 .34 250 | F 81.1 -16.6 .9 | F 80.5 -17.8 1.0 | T 82.3 -18.2 1.15 2.5 | B 80.9 -19.2 1.15 1.4 | U 83.6 -17.4 1.05 | B 84.4 -18.9 1.3 1.7 | B 86.4 -18.3 1.3 1.6 | F 85.5 -17.0 1.1 | F 87.5 -16.7 1.05
F 85.9 -9.2 .85 | S 86.6 -8.0 .8 | F 86.8 -10.1 .95 | R 85.9 -7.7 .30 20 6
# on top of the cliffs (^: on the rock that stands there), where the roots find hold
F 71.2 -21.2 0.95 ^ | B 72.5 -21.3 1.15 1.3 ^ | F 72.7 -20.0 0.9 ^ | U 74.1 -20.6 1.0 ^ | F 74.8 -19.2 0.8 ^ | B 76.4 -19.8 1.2 1.5 ^ | F 76.8 -17.8 0.95 ^ | S 77.8 -18.0 0.8 ^ | B 78.7 -18.3 1.1 1.2 ^ | F 79.0 -16.9 0.9 ^
F 79.9 -21.8 1.0 ^ | B 81.1 -22.8 1.2 1.5 ^ | T 82.9 -22.5 1.05 1.7 ^ | F 82.3 -21.4 0.9 ^ | F 84.6 -21.4 0.85 ^ | U 85.6 -22.2 1.05 ^ | B 86.9 -22.2 1.25 1.6 ^ | F 86.9 -20.8 0.9 ^ | F 88.5 -21.0 1.0 ^ | B 88.7 -22.0 1.1 1.3 ^
F 88.2 -8.6 0.95 ^ | B 89.4 -7.6 1.15 1.3 ^ | F 88.5 -6.3 0.85 ^ | U 89.6 -5.3 1.0 ^ | F 89.1 -3.7 0.9 ^ | S 89.5 -1.8 0.8 ^ | F 90.1 -0.8 1.0 ^
F 87.9 -0.2 0.9 ^ | U 88.9 -0.4 0.95 ^ | F 90.1 0.3 0.8 ^
# between the stack and the wall beside it
F 86.9 -10.9 1.0 | F 87.7 -11.6 1.05 | B 88.3 -10.5 1.2 1.4 | U 87.6 -9.9 .95
# the wood behind the two cliffs
G thick 75.2 -23.8 0 | G thick 81.0 -26.2 0 | G thick 71.0 -28.0 -10 | G thick 76.8 -29.2 0 | G fernery 83.6 -30.6 -10 | G thick 86.6 -27.4 -30
K 72.0 -24.6 1.0 3.2 5.0 | K 77.8 -24.6 1.05 3.4 5.5 | K 83.6 -26.6 1.1 3.5 5.9 | K 68.0 -30.2 1.05 3.4 5.6 | K 74.6 -31.0 1.1 3.5 5.9 | K 80.8 -32.6 1.05 3.4 5.6 | K 86.0 -35.4 1.1 3.5 5.0 | K 79.0 -38.8 1.05 3.4 5.7 | K 71.6 -37.4 1.05 3.4 5.6 | K 85.0 -42.6 1.1 3.5 5.4
# its edge where the nests end
G lean 62.0 -31.2 -24 .95 | G thick 66.4 -30.6 -40 | G thick 61.6 -33.8 -15 | G fernery 66.8 -35.0 -20 | K 63.6 -33.6 1.05 3.4 5.5 | K 64.8 -40.0 1.1 3.5 5.8
# THE WOOD ROUND THE NESTS. Behind the last of them the sand runs in under the trees to where the chest stands; the great old tree over it, ferns between its roots (things.mjs: oldtree)
F 52.6 -35.0 1.0 | F 54.3 -35.9 1.05 | U 56.2 -35.5 1.05 | F 57.9 -35.1 1.0 | S 51.3 -33.8 .95 | F 59.6 -33.8 1.0 | F 60.3 -32.3 .9 | U 61.2 -33.2 1.05 | F 60.3 -30.6 .85 | R 59.4 -31.6 .34 70 5 | R 59.0 -32.3 .20 200 | G roots 53.0 -37.6 10 1.05
G treefern 49.9 -35.0 44 .95 | G fernery 61.6 -36.2 -18 1.05 | G lean 48.6 -30.0 20 .9 | F 50.4 -31.6 1.0 | F 50.2 -29.9 .85 | U 50.3 -33.0 .95 | F 51.2 -32.6 .8
# its second and third row: higher and higher toward the back, so that one looks at a wall of leaves and not at the floor
G thick 53.0 -38.4 20 | G thick 58.6 -41.0 0 | G fernery 54.6 -42.6 12 1.05 | G thick 62.8 -41.6 -10 | G thick 69.6 -41.6 -8 | G fernery 66.0 -41.0 -14 1.05
G thick 49.6 -44.0 0 | G thick 55.6 -46.6 0 | G thick 61.4 -46.0 0 | G thick 67.2 -46.4 0 | G thick 73.4 -45.2 0
K 53.8 -45.6 1.1 3.5 5.0 | K 59.8 -44.6 1.05 3.4 5.2 | K 66.0 -46.6 1.1 3.5 5.0 | K 72.2 -44.0 1.05 3.4 5.2 | K 48.4 -50.6 1.1 3.5 5.0 | K 56.4 -51.8 1.1 3.5 4.8 | K 63.4 -52.8 1.1 3.5 4.8 | K 70.4 -51.0 1.05 3.4 4.8
# behind the headland, as far as the step to the high ground in the east, whose foot and slope lie under trees as well
G thick 74.6 -34.2 -5 | G fernery 72.6 -37.4 0 | G thick 79.0 -35.0 0 | G fernery 79.8 -39.6 0 1.05 | G thick 75.6 -40.6 0 | G thick 83.8 -35.2 -20 | G thick 84.8 -40.8 -40 | G fernery 83.4 -45.2 -30 1.05 | G thick 79.2 -45.6 0 | G thick 85.2 -50.0 -40 | G thick 83.6 -55.0 -40 | G thick 78.4 -51.0 0
G treefern 86.8 -31.2 -62 | G fernery 86.6 -37.8 -70 | G fernery 87.0 -47.6 -70 | G thick 86.8 -54.6 -70
K 77.6 -47.6 1.1 3.5 5.0 | K 84.2 -48.8 1.1 3.5 4.8 | K 86.6 -41.8 1.05 3.4 3.8 | K 87.6 -51.6 1.1 3.5 3.6 | K 86.4 -57.0 1.05 3.4 3.8 | K 78.6 -56.0 1.1 3.5 4.8 | K 88.4 -35.8 1.05 3.3 3.4
# THE ROCK EAST OF IT, as far as the end of the land (x 86 to 112): jungle on top of the sandstone. From the headland and from the bay one looks at it from the side, hardly from above: so it stands close from the ground up, its roofs hang low, and at its rim the first ones lean out over the edge
# the rim toward the headland and the wood, from the south to the north
G fernery 90.2 -13.6 -50 | G thick 90.8 -18.2 -40 | G treefern 89.8 -23.2 -72 | G bank 89.4 -28.6 -85 | G round 89.6 -34.0 -88 | G thick 90.2 -39.4 -90 | G thick 90.0 -45.6 -90 | G thick 90.6 -52.0 -90
K 92.6 -16.0 1.0 3.1 3.0 | K 93.4 -22.0 1.05 3.3 3.4 | K 92.8 -28.0 1.0 3.2 3.2 | K 93.6 -34.2 1.05 3.3 3.5 | K 92.8 -40.6 1.05 3.3 3.3 | K 93.6 -47.2 1.1 3.4 3.6 | K 92.6 -54.4 1.05 3.3 3.4
# the rim above the cave, toward the sea
G round 97.2 -14.4 4 .95 | G bank 102.4 -14.0 -14 .95 | G thick 95.6 -18.2 0 | G thick 101.2 -18.0 -8 | G fernery 106.6 -14.6 -30
# three boughs of the old tree beside the hall of the sea cave (things.mjs: shade_tree). Their leaves begin higher than the eye that looks in there (js/shore-eye.js): they are never in the picture, only their shade. It lies twelve metres east of them and four north: the first bough's on the carved stone, the second's on the landing and the lower steps, and the third's goes there as the sun sinks
K 91.0 -6.3 1.05 3.3 13.5 | K 88.4 -4.2 1.05 3.3 13.5 | K 86.3 -4.8 1.05 3.3 13.2
K 98.4 -20.4 1.05 3.3 3.6 | K 104.6 -19.0 1.05 3.3 3.5 | K 110.2 -15.2 1.0 3.2 3.2
# on its walls: ferns on the hollow rock and on both shoulders of the gateway, never before the sign over it nor on the arch: the eye swings over that one, close by (js/shore-eye.js)
F 90.7 -8.2 .9 ^ | U 91.6 -10.0 .95 ^ | F 94.6 -11.7 .85 ^ | F 97.0 -12.3 .95 ^ | U 97.9 -13.3 .9 ^ | F 105.0 -7.9 .9 ^
# and on and behind its east wall
F 103.9 -4.0 .9 ^ | U 104.9 -2.4 .95 ^ | F 103.4 .2 .85 ^ | B 105.2 -.9 1.15 1.5 | F 105.0 1.0 1.0 | F 106.0 -2.6 1.0 | B 104.4 2.5 1.15 1.4 | U 105.9 -5.9 1.0 | F 103.6 1.9 1.05 | U 102.9 2.9 1.0 | F 104.5 1.1 .9 | F 102.4 3.6 .85
# the rim above the bay, toward the west: it goes back and forth, and so do they
G bank 106.8 -9.2 -72 .95 | G treefern 106.3 -4.0 -86 .95 | G round 105.4 1.0 -74 .9 | G low 104.8 5.2 -98 .95 | G lean 107.2 10.2 -100 .95 | G bank 107.9 15.6 -96 | G round 109.4 20.8 -92 .95 | G treefern 110.4 26.4 -90 .95 | G bank 111.2 31.8 -88 .9
G thick 110.2 -6.8 -90 | G thick 109.8 -.6 -90 | G thick 109.4 5.6 -90 | G thick 111.0 11.8 -90 | G thick 111.4 18.4 -90
K 109.6 -9.8 1.05 3.3 3.3 | K 109.0 -3.2 1.0 3.1 3.0 | K 108.6 3.4 1.05 3.2 3.3 | K 110.4 9.2 1.0 3.1 3.0 | K 110.9 16.0 1.05 3.3 3.3 | K 111.6 23.2 1.0 3.1 3.0
# on the walls round the bay (^), from the cave out to the sea: something green hangs over every edge, and between lies bare rock
F 101.7 3.5 .95 ^ | U 101.9 5.1 .95 ^ | B 103.5 5.9 1.2 1.5 ^ | F 103.2 7.7 1.0 ^ | F 102.9 4.4 .85 ^ | B 105.0 8.6 1.25 1.7 ^ | S 104.5 10.2 .85 ^ | F 106.1 10.4 1.1 ^ | U 104.6 7.2 1.0 ^
F 104.2 13.2 .9 ^ | F 105.3 14.3 1.05 ^ | B 106.4 13.2 1.25 1.6 ^ | U 104.5 16.3 .95 ^ | F 105.7 17.4 .85 ^ | B 106.9 16.6 1.2 1.5 ^ | F 105.1 19.2 1.0 ^ | T 107.4 18.9 1.1 1.9 ^ | S 106.3 20.5 .8 ^ | U 107.3 20.9 1.0 ^
F 107.1 23.0 1.0 ^ | F 107.0 25.0 .85 ^ | B 108.5 24.3 1.2 1.5 ^ | U 108.3 26.4 1.0 ^ | F 107.8 28.3 .95 ^ | C 109.4 28.6 1.1 .9 ^ | F 108.6 31.2 1.0 ^ | B 109.6 31.0 1.2 1.4 ^ | F 109.4 34.2 1.0 ^ | F 110.0 36.6 .95 ^ | B 110.9 34.9 1.2 1.5 ^
# and inside, where only whoever pulls the camera far out looks over the first ones
K 99.6 -27.0 1.1 3.5 3.9 | K 106.4 -25.4 1.05 3.4 3.7 | K 111.4 -21.6 1.05 3.3 3.5 | K 100.4 -34.0 1.05 3.4 3.8 | K 107.4 -32.8 1.1 3.5 4.0 | K 98.8 -41.6 1.1 3.5 4.0 | K 105.8 -40.4 1.05 3.4 3.8 | K 111.4 -38.6 1.05 3.4 3.7 | K 100.6 -49.0 1.05 3.4 3.9 | K 107.8 -48.2 1.1 3.5 4.0 | K 98.6 -56.2 1.1 3.5 4.0 | K 105.4 -55.6 1.05 3.4 3.8 | K 111.2 -55.0 1.05 3.4 3.8
#
# what the wind has thrown down, at the gate
D -13.2 -8.0 70 | D 18.9 -7.5 205
# what the mothers have lost on the way from the wood to the great nest
D 50.6 -28.2 118 | D 52.3 -25.0 64 | D 59.7 -27.3 196 | D 53.2 -20.9 12`;
const KIND={C:['cycad','s','h'],T:['treefern','s','h'],F:['fern','s'],B:['broad','r','h'],U:['umbrella','s'],S:['sago','s'],D:['dry','turn'],R:['rock','s','turn','tip'],K:['crown','s','r','h'],H:['horsetail','s','r']},plants=[],bad=[],r2=v=>+v.toFixed(2);
const num=(q,l)=>l.map(v=>{if(!Number.isFinite(+v))throw Error('cannot read: '+q);return+v}),add=(q,to)=>{const up=/\^\s*$/.test(q),[k,...l]=q.replace(/\^\s*$/,'').trim().split(/\s+/),[x,z,...n]=num(q,l),[kind,...names]=KIND[k],o={};names.forEach((a,i)=>{if(n[i]!==undefined)o[a]=n[i]});if(up)o.y=1;to.push([kind,x,z,o])};
const groups={};{let g;for(const l of GROUPS.split('\n')){if(!l.trim())continue;if(l[0]==='='){groups[l.slice(1).split(':')[0].trim()]=g=[];continue}for(const q of l.split('|'))add(q,g)}}
for(const l of LIST.split('\n')){if(!l.trim()||l[0]==='#')continue;for(const q of l.split('|')){if(q.trim()[0]!=='G'){add(q,plants);continue}/* a group, turned and set down; a little larger or smaller as a whole */const [,name,...w]=q.trim().split(/\s+/),[x,z,turn=0,k=1]=num(q,w);if(!groups[name])throw Error('no such group: '+q);const a=turn*Math.PI/180,c=Math.cos(a),s=Math.sin(a);for(const [kind,u,v,o] of groups[name]){const p={...o};for(const e of ['s','r','h'])if(p[e]&&kind!=='rock')p[e]=r2(p[e]*k);if(p.turn!==undefined)p.turn=r2(p.turn+turn);plants.push([kind,r2(x+(u*c+v*s)*k),r2(z+(-u*s+v*c)*k),p])}}}
/* the old trees whose trunks stand there (things.mjs) */for(const t of read())if(t.kind==='oldtree'&&t.id!=='dead_giant'){const k=t.size[0];plants.push(['crown',t.x,t.z,{s:r2(1.12*k),r:r2(3.5*k),h:r2(5.62*t.size[1]-(t.foot||0)-.35+/* one that stands up on a rock */(t.y===undefined?0:t.y-at(t.x,t.z).H))}])}
/* what grows on a rock. rock: does a sculpt stand in the way there, so that nobody can (below, hidden) */let rock=()=>false;{const all=placed((x,z)=>at(x,z).H),had=new Map();rock=(x,z,y)=>{for(const [t,A] of had)if(Math.hypot(t.x-x,t.z-z)<9&&A.top(x,z)>y+.6&&A.low(x,z)<y+1.8)return true;return false};for(const [kind,x,z,o] of plants){if(!o.y)continue;let y=-99;for(const t of all){if(Math.hypot(t.x-x,t.z-z)>9)continue;if(!had.has(t))had.set(t,await above(t));y=Math.max(y,had.get(t).top(x,z))}if(y<-9)throw Error(`${kind} ${x} ${z}: no rock stands there`);if(y<at(x,z).H)delete o.y;/* the land is higher there than the rock */else o.y=r2(y-.03)}}
/* ferns may stand on the edge itself: whoever goes there brushes through them */for(const [kind,x,z,o] of plants){const w=at(x,z).W;if(kind==='crown'&&o.h>8)continue;/* a bough far over his head */if(o.y===undefined&&!/dry|rock|horsetail/.test(kind)&&w>(/fern$|sago|umbrella/.test(kind)&&kind!=='treefern'?.45:-.1))bad.push(`${kind} ${x} ${z}: ${w.toFixed(2)} m inside the ground one walks on`)}
/* what stands on the camera's side of him, and too high: the line from his chest to the camera rises 1.19 m a metre, toward -.5 .866 (js/camera.js, 50 degrees down). top: how high it is, wide: how far round its middle it is that high, low: what lies under it is seen */
const TALL={cycad:o=>[(o.h??1)+.85*o.s,1.1*o.s],treefern:o=>[o.h+.9*o.s,1.3*o.s],fern:o=>[.75*o.s,.5*o.s],umbrella:o=>[.95*o.s,.7*o.s],sago:o=>[.7*o.s,.5*o.s],broad:o=>[o.h*.92,o.r*.75],crown:o=>[o.h+1.9*o.s,o.r*.8],horsetail:o=>[o.s*.85,(o.r??.8)*.7]},hidden=[];
for(const [kind,x,z,o] of plants){if(!TALL[kind]||kind==='crown'&&o.h>8)continue;const [top,wide]=TALL[kind](o),y=(o.y??at(x,z).H)+top;let worst=0,where;for(let e=-1;e<=1;e+=.5)for(let t=0;t<11;t+=.4){const px=x+e*wide*.866+t*.5,pz=z+e*wide*.5-t*.866,q=at(px,pz);if(q.W<.35||q.L-q.H>.6||rock(px,pz,q.H))continue;const d=Math.max(0,t-wide*Math.sqrt(1-e*e)),over=y-q.H-1.15-1.19*d;if(over>worst){worst=over;where=[px,pz]}}if(worst>(kind==='horsetail'?.75/* thin as they are one sees him through them */:.25))hidden.push([worst,`${kind} ${x} ${z}: hides him at ${where.map(v=>v.toFixed(1))} by ${worst.toFixed(1)} m`])}
const out=fileURLToPath(new URL('../../../game/vista/assets/shore/plants.json',import.meta.url));fs.writeFileSync(out,'{"note":"written by tools/vista/shore/plants.mjs: change it there","plants":[\n'+plants.map(p=>JSON.stringify(p)).join(',\n')+'\n]}\n');const c={};for(const p of plants)c[p[0]]=(c[p[0]]||0)+1;console.log(plants.length,'plants',JSON.stringify(c));for(const b of bad)console.log('NOT GOOD:',b);hidden.sort((a,b)=>b[0]-a[0]);for(const [,t] of hidden)console.log('IN THE WAY:',t);
