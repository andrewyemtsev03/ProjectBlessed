// world.js: THE LAYOUT. Everything about the valley and what lies under it, as plain numbers in metres. No pictures, no models:
// whatever the game is drawn with later, painting or 3D, it is drawn from this.
// x runs right on the screen, z towards the viewer, h is up. Later shapes lie on top of earlier ones.
import { rect, disc, blob, strip, land, slope, stairs, rough, crag } from './shapes.js';

const no = { walk: false };
const V = { name: 'valley', title: 'The Valley', box: [-134, -118, 134, 112], view: [-126, -112, 130, 112] };

/* ---- the ground ---- */
const soft = (P, a = 1.5, k = 1) => rough(blob(P, 2), a, k), wood = (P, h, k) => land(rough(blob(P, 1), 1.2, k), h, 'woods', no), rock = (P, h, k, a = 1.8) => land(crag(P, a, k), h, 'rock', no);
V.land = [
  land(rect(0, 0, 1100, 1000), -2, 'water', no),
  // the mountains shut the valley in from the west and the north, in three steps
  rock([[-330, -300], [330, -300], [330, -46], [150, -34], [126, -24], [116, -10], [60, -40], [-40, -40], [-104, 0], [-112, 40], [-110, 78], [-104, 100], [-118, 122], [-150, 190], [-330, 190]], 10, 1, 3),
  rock([[-330, -300], [330, -300], [330, -70], [150, -62], [132, -72], [122, -104], [66, -116], [8, -114], [-34, -118], [-84, -112], [-126, -100], [-132, -50], [-126, 6], [-128, 60], [-134, 110], [-170, 190], [-330, 190]], 18, 2, 3.5),
  rock([[-330, -300], [330, -300], [330, -104], [140, -112], [100, -132], [20, -128], [-40, -134], [-100, -126], [-142, -108], [-150, -20], [-144, 50], [-168, 130], [-190, 190], [-330, 190]], 28, 3, 4),
  land(strip([[-62, -300], [-54, -120], [-52, -98]], [10, 7]), 9, 'water', no), // the river comes down from the mountains and falls

  land(soft([[-118, 10], [-60, 8], [-44, 12], [-20, 30], [10, 36], [44, 38], [62, 47], [62, 84], [44, 94], [22, 92], [2, 92], [-24, 100], [-72, 100], [-108, 88], [-120, 50]], 2, 5), 1, 'grass'), // south bank
  land(soft([[-46, -70], [-20, -84], [70, -84], [118, -64], [124, 0], [116, 34], [86, 40], [40, 36], [4, 40], [-28, 26], [-46, 4]], 2, 6), 2, 'grass'), // the meadows north of the river
  land(crag([[-124, -98], [-96, -104], [-62, -99], [-46, -84], [-43, -40], [-47, 0], [-56, 11], [-78, 14], [-122, 17]], 1.6, 7), 6, 'woods', no), // the forest plateau
  land(soft([[56, 40], [112, 36], [126, 60], [122, 98], [84, 104], [54, 97], [48, 74], [50, 54]], 2, 8), -.35, 'shallow'), // the marsh: knee-deep, one may wade
  land(strip([[-52, -99], [-50, -88], [-47, -70], [-43, -48], [-45, -28], [-46, -8], [-40, 8], [-26, 23], [-6, 33], [14, 36], [36, 36], [56, 41], [84, 43], [150, 44]], [9, 12]), -2, 'water', no), // the river

  /* start: the ferry landing, the way up through the rocks, and two quiet ways along the water for those who look */
  land(soft([[-6, 87], [24, 85], [32, 96], [14, 108], [-10, 104]], 1.4, 9), .2, 'sand'),
  land(strip([[24, 100], [38, 102], [50, 98], [60, 92]], 5), -.35, 'shallow'), land(strip([[-6, 100], [-20, 105], [-36, 106], [-46, 102]], 4.5), .2, 'sand'), slope([-44, 103], [-50, 97], 4.5, .2, 1),
  rock([[-30, 75], [-8, 71], [-4, 83], [-12, 98], [-26, 101], [-42, 99], [-44, 88]], 5, 11), rock([[-28, 80], [-13, 77], [-12, 88], [-24, 95], [-36, 92]], 9, 12),
  rock([[16, 73], [30, 69], [44, 72], [54, 84], [44, 96], [27, 97], [18, 87]], 4, 13), rock([[24, 78], [38, 76], [45, 85], [36, 91], [25, 88]], 8, 14),
  slope([6, 91], [6, 80], 7.5, .2, 1), land(rect(18, 106, 3.2, 14, -.25), .5, 'wood'),

  /* toll bridge */
  slope([5.4, 49.5], [5, 44], 7, 1, 2.2), land(strip([[5, 44.2], [3.6, 25]], 5.6, false), 2.2, 'stone'),

  /* the mill ford and the way up to the forest */
  slope([-33, -4], [-39.5, -4.5], 7, 2, -.4), land(strip([[-39, -4.5], [-52.5, -5.5]], 7, false), -.4, 'shallow'), slope([-52, -5.5], [-57, -6], 7, -.4, 1.2),
  land(crag([[-56, -13], [-66, -15], [-71, -7], [-68, 2], [-56, 2]], 1, 15, 4), 1.2, 'grass'), slope([-64, -9], [-70, -21], 5.5, 1.2, 6),

  /* forest: rooms and ways cut out of the wood */
  land(strip([[-78, 5], [-80, -4], [-92, -7], [-104, -14], [-109, -28], [-102, -36]], 6), 6, 'grass'), land(soft([[-111, -12], [-106, -16], [-101, -10], [-104, -3], [-110, -5]], .6, 16), 6, 'grass'), // the west way and a nook
  land(strip([[-79, -2], [-73, -12], [-70, -22], [-76, -30]], 6), 6, 'grass'), // the east way
  slope([-76, 20], [-78, 4], 6.5, 1, 6),
  land(rough(disc(-88, -36, 18.5, 16.5, 24), 1.4, 17), 6, 'grass'), land(crag(disc(-88, -36, 14.4, 12.8, 18), .7, 18), 4.8, 'dirt'), // the stone ring lies a little lower
  slope([-74.4, -31.2], [-79.4, -33], 5, 6, 4.8), slope([-104, -36.6], [-98.6, -36.6], 5, 6, 4.8), slope([-86.6, -53], [-87, -46.4], 5, 6, 4.8),
  land(strip([[-86.5, -51], [-86, -60], [-78, -66], [-72, -66]], 6), 6, 'grass'), land(soft([[-82, -70], [-76, -76], [-64, -75], [-61, -66], [-66, -57], [-78, -57]], 1.2, 19), 6, 'grass'), // the hunter's clearing
  land(strip([[-86, -58], [-96, -64], [-102, -72]], 5), 6, 'grass'), land(crag([[-112, -84], [-102, -88], [-94, -82], [-95, -72], [-106, -69], [-114, -75]], 1, 20, 4), 6, 'dirt'), // the den
  land(strip([[-70, -70], [-66, -80], [-60, -84.5]], 5.5), 6, 'grass'), land(crag([[-67, -78], [-57, -80], [-56, -88.5], [-66, -89]], .5, 21), 6, 'grass'), // the lookout over the falls

  /* the graveyard, two steps up from the meadow */
  land(soft([[-38, -70], [-37, -46], [-24, -37], [-4, -39], [3, -50], [-2, -64], [-14, -76], [-28, -80]], 1.2, 22), 4, 'grass'),
  land(crag([[-37, -77], [-35, -62], [-22, -59], [-11, -64], [-12, -76], [-24, -81]], .7, 23), 5.4, 'grass'),
  slope([-7, -32.5], [-10, -42.5], 5.5, 2, 4), stairs([-21, -56], [-21.6, -61.4], 4.5, 4, 5.4),

  /* the shelf at the foot of the falls: one leaps down to it, and leaves it through the cave */
  land(crag([[-63, -91], [-55, -90.5], [-49, -92], [-49.5, -97.5], [-61, -98.5]], .5, 24), -.4, 'sand'),

  /* the abbey hill: the forecourt, and above it the abbey */
  land(crag([[-34, -94], [-32, -80], [-14, -80], [-6, -62], [12, -59], [56, -60], [71, -72], [71, -100], [16, -107], [-32, -103]], 1.6, 25), 7, 'grass'),
  land(rect(24, -69, 36, 17), 7, 'stone'),
  land(crag([[-14, -80], [2, -79], [52, -79], [58, -86], [57, -106], [-14, -107]], .6, 26, 8), 11, 'stone'),
  stairs([15.5, -47], [19, -61.4], 8, 2, 7), stairs([25, -73], [25, -82], 9, 7, 11), stairs([-28, -88.6], [-11, -89], 5, 7, 11),
  stairs([-9, -58], [-1.5, -66.5], 4, 4, 7), // the postern way from the graves
  land(rect(4, -92, 15, 13), 10.7, 'grass'), // cloister garth
  land(strip([[-59, -85], [-31, -86]], 3.6, false), 6.4, 'wood'), slope([-61.5, -85], [-58, -85], 3.6, 6, 6.4), slope([-32, -86], [-28.6, -86.2], 3.6, 6.4, 7), // the rope bridge

  /* the ridge with the watchtower */
  land(crag([[78, -98], [96, -104], [118, -98], [120, -76], [116, -58], [98, -55], [86, -62], [77, -76]], 1.6, 27), 12, 'rockfloor'),
  land(rect(99, -83, 9, 9, .2), 25, 'stone'), // the watchtower: one climbs inside and stands on top
  stairs([66, -82], [82, -82], 5, 7, 12), stairs([104, -42.5], [104.5, -60], 5, 4, 12),

  /* the quarry: cut down step by step, every step with its own way down */
  land(crag([[48, -46], [62, -52], [84, -54], [114, -48], [121, -20], [119, 4], [102, 14], [58, 12], [45, -8]], 1.8, 28), 4, 'rockfloor'),
  land(crag([[56, -28], [64, -40], [80, -43], [98, -41], [111, -30], [112, -12], [102, 2], [84, 5], [66, 1], [57, -10]], 1.2, 29), 1, 'rockfloor'),
  land(crag([[63, -26], [72, -35], [88, -37], [102, -28], [104, -14], [94, -4], [78, -2], [65, -10]], 1, 30), -2, 'rockfloor'),
  land(crag([[74, -27], [84, -32], [96, -27], [99, -16], [90, -8], [77, -8], [71, -17]], .8, 31), -5, 'dirt'),
  slope([53, -4.5], [62.5, -15], 5, 4, 1), slope([108.6, -24], [99.6, -28], 5, 1, -2), slope([65.4, -21], [74.6, -19.6], 4.5, -2, -5),
  slope([92, 9], [90, 22], 6, 4, 2), // the south road out of it

  /* the marsh: islands and planks */
  land(soft([[67, 54], [84, 51], [94, 61], [89, 75], [74, 78], [64, 67]], 1.2, 32), .1, 'grass'), land(soft([[92, 70], [112, 65], [118, 86], [102, 94], [89, 85]], 1.2, 33), .1, 'grass'), land(soft([[58, 82], [72, 81], [76, 93], [61, 96]], 1, 34), .1, 'grass'), land(soft([[99, 46], [112, 45], [117, 56], [104, 62], [97, 55]], .8, 35), .1, 'grass'),
  slope([46, 63], [53, 63.5], 5, 1, .4), land(strip([[52, 63.4], [60, 62], [69, 62.5]], 3.4), .4, 'wood'), land(strip([[88, 66], [94, 73]], 3.2, false), .4, 'wood'), land(strip([[70, 75], [67, 84]], 2.8, false), .4, 'wood'),
  land(strip([[82, 54], [84, 46], [86, 37.5]], 3.6), .4, 'wood'), slope([86, 38.5], [87.5, 31], 4.5, .4, 2), land(strip([[86, 56], [94, 52], [102, 52.5]], 2.6), .4, 'wood'),

  /* the drawbridge between the farm and the village */
  land(strip([[-37.5, 27.5], [-22, 12.5]], 4, false), 1.6, 'wood', { gate: 'drawbridge' }), slope([-40.5, 30.5], [-36.8, 26.8], 4, 1, 1.6), slope([-22.8, 13.2], [-19.5, 10], 4, 1.6, 2),

  /* the open ground, made into rooms: hollows, knolls and copses */
  land(crag([[27, -43], [40, -46], [46, -36], [41, -27], [30, -26], [23, -34]], .9, 36, 4), .6, 'dirt'), slope([24.4, -22], [28.6, -29], 5, 2, .6), slope([19.4, -38.4], [26, -37], 4.5, 2, .6), // gallows hollow
  land(crag([[62, 19], [79, 19], [83, 28], [72, 34], [60, 29]], .8, 37, 4), 4.4, 'grass'), slope([54, 20.5], [63, 23], 4, 2, 4.4), // the knoll
  land(soft([[-110, 30], [-98, 26], [-94, 40], [-98, 60], [-110, 64]], 1, 38), 2.8, 'grass'), slope([-88, 58.5], [-97.4, 54.5], 4, 1, 2.8), // the upper field
  land(soft([[-80, 64], [-46, 64], [-44, 88], [-60, 93], [-80, 89]], .7, 39), .5, 'dirt'), // the black field lies a step down
  wood([[22, -51], [36, -55], [50, -50], [47, -47], [34, -49.5]], 2.2, 41), wood([[58, -56], [78, -60], [82, -55], [64, -50]], 2.2, 42), wood([[100, 16], [120, 4], [120, 30], [106, 33], [99, 25]], 2.2, 43), wood([[-32, 40], [-16, 38], [-9, 45], [-16, 51], [-31, 50]], 1.2, 44), wood([[-60, 20], [-48, 17], [-43, 24], [-46, 33], [-58, 32]], 1.2, 45), wood([[-120, 18], [-94, 18], [-90, 25], [-112, 29], [-120, 40]], 1.2, 46), wood([[-112, 68], [-92, 72], [-86, 80], [-88, 94], [-106, 92]], 1.2, 47), wood([[28, 66.5], [44, 67], [48, 72], [32, 72]], 1.2, 48), wood([[50, 30], [60, 32], [58, 36], [48, 35]], 2.2, 49), wood([[-42, -62], [-39.5, -40], [-41, -22], [-43, -40]], 2.2, 50), wood([[-26, 60], [-16, 62], [-14, 68], [-28, 70]], 1.2, 51),
];

/* ---- roads lie flat on whatever is there ---- */
V.roads = [
  strip([[6, 80.6], [4.6, 77], [2, 71], [6, 62], [5.6, 48]], 4.5), strip([[6, 61], [-12, 56], [-36, 57], [-54, 57], [-69, 56]], 4), strip([[6, 61], [22, 60], [36, 64], [50, 63.4]], 4),
  strip([[3.4, 25], [3, 14], [2, 2], [-2, -12], [-4, -26], [-3, -34], [4, -38], [12, -42], [15.6, -48]], 4), strip([[-4, -31], [-7.5, -34]], 4),
  strip([[2, 0], [-14, -2], [-34, -4]], 4), strip([[2, 0], [18, -3], [37, -5]], 4), strip([[-70, 54], [-75, 36], [-76, 18]], 4), strip([[48, -7], [53, 4], [70, 8.6], [91, 9]], 4), strip([[49, -8], [52.6, -20], [54, -34], [64, -46], [84, -48.5], [104, -44]], 4),
  strip([[88, 31], [90, 22]], 4), strip([[37, -5], [38, 4], [43, 12], [46, 24]], 3), strip([[84, -78], [92, -74], [96, -78]], 3.5), strip([[41, -68], [54, -69], [61, -74], [67, -82]], 3.5), strip([[47, 14], [54, 20]], 2.6), strip([[-3, -31], [8, -34], [21, -38]], 2.6),
];

/* ---- buildings. door: side (n e s w, before turning), place along it. enter: one can go in, the roof lifts away ---- */
const B = (name, x, z, w, d, r, h, o = {}) => ({ name, x, z, w, d, r, h, ...o });
V.buildings = [
  // the village
  B('The Inn', -14, -13, 14, 9.5, .38, 4.6, { enter: true, doors: [['s', 2.5]], inner: [[1, -4.75, 1, -1.2], [1, 1.6, 1, 4.75]], stuff: [[-4.6, -2.6, 3, 1.2, 1], [-3.6, 2.2, 1.4, 1.4, .8], [-5.6, 1.4, 1.2, 1.2, .8], [5.6, -3.2, 2, 1.6, 1.1]] }),
  B('The Chapel', 11.5, -17.5, 8.5, 14, -.12, 6, { enter: true, doors: [['s', 0]], tower: [0, -8.6, 4.6, 11], stuff: [[-2, 1, 2.2, .8, .8], [2, 1, 2.2, .8, .8], [-2, 3.2, 2.2, .8, .8], [2, 3.2, 2.2, .8, .8], [0, -4.4, 2.6, 1.2, 1.1]] }),
  B('The Smithy', 23.5, -13, 9.5, 8, -.5, 3.8, { enter: true, doors: [['s', 0, 4.4]], stuff: [[-3, -2.2, 2, 2, 1.4], [2.6, -2.4, 2.4, 1.1, 1]] }),
  B('Healer’s House', -13.5, 6.2, 9, 7.5, -.32, 3.8, { enter: true, doors: [['n', 1]], stuff: [[-2.8, 2, 2, 1.2, .9], [2.8, 1.6, 1.4, 2.4, .8]] }),
  B('The Shut House', 14.5, 13.5, 8.5, 7.5, .25, 4.2, { enter: true, doors: [['w', 0]], lock: 'village', stuff: [[2.4, -2, 2, 1.4, 1]] }),
  B('Store', 22.5, 4.5, 8, 6.5, .1, 3.8), B('House', -7, 19, 8, 5.6, -.2, 3.6), B('House', 1, -26 + 6.5, 5, 5.6, .1, 3.4, { off: true }),
  // the land around it
  B('Toll House', 15, 50.5, 8.5, 7, -.12, 4.2, { enter: true, doors: [['w', .6]], stuff: [[2.4, -2, 2.4, 1.2, 1]] }),
  B('The Mill', -33, -15.5, 9.5, 9, .12, 6.5, { enter: true, doors: [['s', 1.5]], wheel: true, stuff: [[-1.6, -1.2, 3, 3, 1.3], [3.4, -3, 1.6, 1.6, 1.2]] }),
  B('Farmhouse', -88, 48, 12, 8.5, .22, 4.4, { enter: true, doors: [['s', -2]], inner: [[1.5, -4.25, 1.5, .8]], stuff: [[-3.4, -2.6, 2.4, 1.2, 1], [4.2, -2.8, 2.2, 1.6, .8]] }),
  B('The Barn', -58, 43, 19, 12, -.16, 6.5, { enter: true, doors: [['s', -3, 4], ['e', 1, 3]], stuff: [[7.4, -4, 3, 3, 1.8], [7.6, 3.8, 2.6, 2.6, 1.6], [-1, -4.8, 3.4, 1.4, 1.2]] }),
  B('Silo', -72, 40, 5, 5, .3, 8), B('Hunter’s Hut', -72, -69.5, 7.5, 6, .15, 3.6, { enter: true, doors: [['s', 0]], stuff: [[-2.2, -1.4, 1.6, 1.6, .8]] }),
  B('Quarry Office', 60, 4, 8, 6.5, -.1, 3.8, { enter: true, doors: [['n', 1]], stuff: [[-2, 1.6, 2.6, 1.1, 1]] }),
  B('Boathouse', 47, 29, 8, 6, .1, 3.4, { enter: true, doors: [['n', 0, 3]], stuff: [[2.4, 1.2, 2, 2.6, .9]] }),
  B('Tent', 30.8, 53.6, 4, 5, .5, 2.2), B('Tent', 41.6, 55, 4, 5, -.2, 2.2), B('Tent', 34.6, 45.2, 4.4, 4, .1, 2.2),
  B('Stilt House', 74, 58, 7, 5.6, .3, 3.6), B('Stilt House', 85, 71, 6.5, 5.4, -.4, 3.6), B('Net Loft', 71, 70.5, 6, 5, .1, 3.4),
  B('The Sunken Church', 103, 78, 12.5, 21, .3, 7.5, { enter: true, doors: [['s', 0, 3.2], ['w', -3, 2.6]], tower: [0, -12.6, 5.2, 14], stuff: [[-4.4, -5, 1.2, 1.2, 5], [4.4, -5, 1.2, 1.2, 5], [-4.4, 1, 1.2, 1.2, 5], [4.4, 1, 1.2, 1.2, 5]] }),
  B('Fisher’s Hut', 67, 90, 5.4, 4.6, .2, 3.2),
  B('The Abbey', 32, -95, 32, 14, 0, 11, { enter: true, doors: [['s', -6, 4], ['w', 1.5, 2.6]], tower: [12.5, -1, 9, 20], inner: [[8, -7, 8, -2.4], [8, 2.4, 8, 7]], stuff: [[-10, -3.6, 1.3, 1.3, 7], [-10, 3.6, 1.3, 1.3, 7], [-4, -3.6, 1.3, 1.3, 7], [-4, 3.6, 1.3, 1.3, 7], [2, -3.6, 1.3, 1.3, 7], [2, 3.6, 1.3, 1.3, 7]] }),
  B('Gatehouse Lodge', 46, -64.5, 7, 6, 0, 4), B('The Crypt', -25, -72, 6, 6.5, .1, 4, { solidDoor: 's' }),
];

/* ---- walls and fences: points, thickness, height ---- */
const W = (p, t = .7, h = 2.6, k = 'wall') => ({ p, t, h, k });
V.walls = [
  // village palisade, four gates
  W([[7, 22], [18, 20.5], [28, 11], [29.5, 1]], .6, 2.8, 'wood'), W([[29, -7.5], [30, -18], [22, -24], [15, -27.5]], .6, 2.8, 'wood'), W([[7, -28], [-.5, -28]], .6, 2.8, 'wood'), W([[-8, -27.5], [-22, -21.5], [-29.5, -13]], .6, 2.8, 'wood'), W([[-29, .5], [-25, 6.5]], .6, 2.8, 'wood'), W([[-17, 16.5], [-12, 23.5], [0, 23.5]], .6, 2.8, 'wood'),
  // toll bridge
  W([[2.6, 43.5], [1.3, 25.5]], .5, 1), W([[7.5, 43.5], [6.2, 25.5]], .5, 1),
  // graveyard
  W([[-33.5, -57], [-33, -47], [-24, -40.5], [-14.5, -41]], .6, 1.4), W([[-5, -41.5], [-1.5, -48], [-3, -56]], .6, 1.4),
  // abbey
  W([[6, -61.2], [14.2, -61.2]], .8, 3), W([[24, -61.2], [41, -61.2]], .8, 3), W([[1.5, -80], [19.8, -80]], .7, 1.1), W([[30.2, -80], [51, -80]], .7, 1.1),
  W([[-4, -99], [12, -99]], .6, 3), W([[-4, -85], [-4, -87]], .6, 3), W([[-4, -91], [-4, -99]], .6, 3), W([[-4, -85], [2, -85]], .6, 3), W([[6, -85], [12, -85]], .6, 3), // cloister
  // farm: hedges make the yard, the lane and the field
  W([[-42, 62], [-24, 57.5]], 1.2, 1.5, 'hedge'), W([[-40, 53], [-22, 52.6]], 1.2, 1.5, 'hedge'), W([[-84, 30], [-83, 40]], 1.2, 1.5, 'hedge'), W([[-68, 24], [-67, 33]], 1.2, 1.5, 'hedge'),
  W([[-81, 63], [-81.5, 74]], 1.2, 1.5, 'hedge'), W([[-81, 80], [-80.6, 90], [-66, 93.6]], 1.2, 1.5, 'hedge'), W([[-57, 93.8], [-44, 89.5], [-43, 78]], 1.2, 1.5, 'hedge'), W([[-43, 71], [-45, 62.6], [-57, 62.4]], 1.2, 1.5, 'hedge'), W([[-65, 62.4], [-81, 63]], 1.2, 1.5, 'hedge'),
  // the camp
  W([[28, 57], [27, 48], [31, 42.5]], .5, 2, 'wood'), W([[38, 43], [44, 47], [45.5, 53]], .5, 2, 'wood'),
  // the broken arch
  W([[31.6, 11], [31, 18]], 1.1, 3), W([[40.5, 24], [46, 23]], 1.1, 1.6),
  W([[95.6, -79.6], [94.9, -86.5]], .3, 1), W([[103, -86.3], [102.6, -79.8]], .3, 1),
  // ridge
  W([[88, -92], [104, -95], [112, -88]], .7, 1.1), W([[113, -82], [113, -70]], .7, 1.1),
];

/* ---- single solid things: x, z, w, d, height, turn, kind ---- */
const S = (x, z, w, d, h, r = 0, k = 'stone') => ({ x, z, w, d, h, r, k }), O = (x, z, R, h, k = 'stone') => ({ x, z, R, h, k });
V.things = [
  O(2, -1.5, 1.3, 1, 'stone'), S(9, 6, 3, 1.4, 1.1, .4, 'wood'), S(-5, 6.5, 2.6, 1.3, 1.1, -.3, 'wood'), S(18, -4 + 9.2, .1, .1, .1), // well, carts
  S(9.8, 61, 1.4, 1.4, 3, .2), S(-1, 67.5, 3.4, 1.6, 1.2, .5, 'wood'), O(12, 67, 1, .5, 'wood'), // signpost, overturned cart, camp
  ...[50, 80, 110, 145, 212, 240, 300, 332].map((g, i) => { const a = g / 57.3; return S(-88 + Math.cos(a) * 12.2, -36 + Math.sin(a) * 10.6, 1.5, 1, 3.6 + (i % 3) * .6, a); }), // the stone ring
  ...[[-28, -53], [-24, -53.4], [-28, -48.5], [-23.5, -48.8], [-14, -47], [-9.5, -47.4], [-14, -52], [-9.6, -52.6], [-29, -66], [-16, -66.5], [-16, -71]].map(([x, z], i) => S(x, z, 1.1, 2.1, .9 + (i % 3) * .35, (i % 2) * .16 - .08)), S(-19, -44.5, 1.6, 1.6, 4),
  S(8.5, -75.5, 1.6, 1.6, 3.4), S(15.5, -75.5, 1.6, 1.6, 3.4), S(34.5, -75.5, 1.6, 1.6, 3.4), S(41, -75.5, 1.6, 1.6, 3.4), // the statue on the forecourt
  O(4, -92, 1.2, .9), // cloister well
  O(-62, 89, .5, 5, 'wood'), S(-80, 56.4, 3, 1.5, 1.2, .3, 'wood'), S(-104, 34, 3, 2, 1.6, .2, 'wood'), O(-78, 45, 1.2, 1), // the scarecrow in the black field
  S(82, -19, .1, .1, .1), S(68, -31, 2.6, 2, 1.4, .4, 'rock'), S(99.6, -9.6, 2.2, 2.4, 1.2, 1, 'rock'), S(108.6, -4, 2, 2, 8, .2, 'wood'), S(116, -34, 3.4, 2, 1.6, .5, 'rock'), S(101, 8, 4, 2, 1.4, -.3, 'wood'),
  S(76, 74, 2.4, 1.2, .9, .3, 'wood'), S(112, 47.6, 1.8, 1.8, 2.6, .3), O(62, 86, .9, .8, 'wood'),
  S(39.6, -42.6, .6, .6, 5, .2, 'wood'), S(42.4, -41, .6, .6, 5, .2, 'wood'), S(71, 27, 1.4, 1.4, 3.6, .3), O(37, 45.4, .7, .5, 'wood'), S(94, -66, 2.4, 1.8, 1.2, .7, 'rock'), S(-103, -82, 2.6, 2, 1.6, .5, 'rock'), S(-62, -88, 1.6, 1.6, 1.2, .2, 'rock'),
];
// the old aqueduct: stands across the whole meadow, from the abbey hill to the river. What is left of its spans is overhead, one walks below
const AQ = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [58.4 - i * 3.29, -51.7 + i * 10.6]); V.things.push(...AQ.map(([x, z], i) => S(x, z, 2.2, 2.2, [8, 8.4, 8, 6, 8, 8, 4.6, 6.6][i] - (i > 1 && i < 4 ? 0 : 0), .3))); V.spans = [[0, 1], [1, 2], [4, 5]].map(([a, b]) => ({ a: AQ[a], b: AQ[b], y: 9.4, w: 2, h: 1.3 })); V.things.push(S(41.6, 16.4, 3.4, 1.6, 1.3, 1.1), S(49, -25.6, 2.6, 1.6, 1.2, .7));
V.trees = [[33, -12], [50, 16], [44, 28.5], [30, 28], [-20, 34], [-37, 48], [-101, 48], [-107, 56], [-86, 36], [-92, 66], [-36, -30], [-20, -33], [52, -66], [64, -92], [56, -71], [109, 62], [97, 90], [114, 88], [90, 60], [-34, 66], [-37, 76], [50, 57], [-64, 36], [96, 28], [78, 32], [12, -36], [-3, 52], [16, 66], [-9.6, 100], [116, -70], [-24, 32], [66, 73]].concat([0, 1, 2].flatMap(i => [0, 1, 2, 3].map(k => [-37 + k * 5 + i * .8, 34 + 0 * i + i * 4.6 - k * .6]))).filter(([x, z]) => !(z > 38 && x > -33 && x < -9));

/* ---- shortcuts: shut until you come from the right side ---- */
V.gates = [
  { id: 'drawbridge', name: 'The Drawbridge', a: [-37.6, 27.6], b: [-22, 12.5], type: 'bridge', from: [-39.5, 29.5], text: 'The bridge comes down. The farm and the village are one minute closer.' },
  { id: 'postern', name: 'The Postern', at: [-2, -66], w: 4.4, r: .72, from: [1.4, -69.6], text: 'Unbolted. The graves lead straight to the abbey now.' },
  { id: 'village', name: 'The Shut House', at: [10.4, 12.45], w: 2.6, r: .25 + Math.PI / 2, key: 'house', text: 'The key from the mill fits.' },
];
/* ---- one-way leaps down ---- */
V.drops = [
  { name: 'Leap to the falls', a: [-60.6, -87.2], r: 1.2, to: [-58, -94] }, { name: 'Leap into the ford', a: [-66.5, -14.6], r: 0, to: [-62, -6] },
  { name: 'Leap off the ridge', a: [88.4, -59.4], r: 1.4, to: [85, -48] }, { name: 'Leap from the court', a: [52.6, -61.6], r: 1.4, to: [52.6, -56.4] },
];
V.drops = V.drops.filter(d => d.r);

/* ---- doors to other levels ---- */
V.doors = [
  { at: [-10.2, -14.6], to: ['smugglers', [0, 2.2]], name: 'Cellar' }, { at: [47.6, 30.2], to: ['smugglers', [42, 14]], name: 'Trapdoor' },
  { at: [-25, -67.6], to: ['crypt', [0, 1.4]], name: 'The Crypt' }, { at: [4, -97.2], to: ['crypt', [0, -48.6]], name: 'Crypt stairs' },
  { at: [84.5, -29.6], to: ['mine', [0, 3.2]], name: 'The Iron Mine' }, { at: [111.6, -44], to: ['mine', [43.4, -60]], name: 'Mine shaft' },
  { at: [-51, -95.4], to: ['falls', [0, 5.6]], name: 'Behind the Falls' },
  { at: [44.4, -95], to: ['undercroft', [0, 33.6]], name: 'The Undercroft', seals: 3 }, { at: [37, -70], to: ['undercroft', [0, -78.6]], name: 'Back stair', exitOnly: true },
  { at: [98.2, -77.6], to: ['valley', [99, -82]], name: 'Up the tower', arch: true },
];

/* ---- places: name, where, how far it reaches, what it is for ---- */
const P = (name, x, z, r, kind, note, o = {}) => ({ name, x, z, r, kind, note, ...o });
V.places = [
  P('The Ferry Landing', 9, 94, 13, 'quiet', 'Where you start. One way on, nothing to fear yet.'),
  P('The Crossroads', 6, 61, 11, 'quiet', 'Your first choice: farm, village or marsh.'),
  P('The Toll Bridge', 5, 40, 11, 'way', 'The front door of the valley. Narrow, so a good first real fight.'),
  P('The Village', 2, -2, 28, 'safe', 'Safe. Inn, smith, healer, chapel. Roads leave on all four sides.'),
  P('The Mill', -32, -12, 11, 'explore', 'Hides the key to the shut house.'),
  P('The Black Farm', -72, 52, 26, 'danger', 'Farmhouse, barn, and a wide field with something standing in it.'),
  P('The Old Forest', -84, -34, 30, 'danger', 'Two ways in, two ways out, all meeting at the stone ring.'),
  P('The Hunter’s Clearing', -71, -66, 10, 'safe', 'A hut and a place to rest before the high bridge.'),
  P('The Falls', -60, -86, 9, 'secret', 'Leap down and look behind the water.'),
  P('The Graveyard', -18, -56, 20, 'danger', 'Two terraces of graves and a crypt that comes out inside the abbey.'),
  P('The Abbey', 22, -80, 30, 'goal', 'The end of the valley. The door below opens with three of the four seals.'),
  P('The Ridge', 100, -76, 18, 'explore', 'Climb the watchtower and see everything you have not visited.'),
  P('The Quarry', 82, -18, 28, 'danger', 'Three rings down to the mine. The mine comes out on the ridge road.'),
  P('The Broken Arch', 38, 18, 11, 'explore', 'Where the old aqueduct ends.'), P('Gallows Hollow', 34, -35, 11, 'danger', 'A dip beside the abbey road. Easy to walk into, hard to leave.'), P('The Lost Camp', 36, 50, 9, 'danger', 'Three tents, no soldiers.'), P('The Knoll', 71, 26, 9, 'quiet', 'A standing stone, a view, nothing else.'),
  P('The Drowned Village', 82, 66, 26, 'danger', 'Planks, islands, knee-deep water, and a church that sank.'),
];

/* ---- where one can fight: name, x, z, radius that is free, size ---- */
const F = (name, x, z, r, size) => ({ name, x, z, r, size });
V.fights = [
  F('Rocks above the landing', 2, 75, 4.5, 's'), F('Toll bridge head', 4, 20, 0, 's'), F('Broken arch', 36.4, 17, 4, 's'), F('Farmyard', -73, 52, 5, 'm'), F('Barn floor', -61, 43.8, 4.4, 's'), F('The black field', -62, 77, 11, 'boss'), F('Ford landing', -61, -6, 4.5, 's'),
  F('The stone ring', -88, -36, 9.5, 'boss'), F('The den', -104, -77, 6, 'm'), F('Lower graves', -19, -50, 3.8, 'm'), F('Upper graves', -23, -65, 4, 's'), F('The forecourt', 24, -67.4, 5.6, 'l'), F('Quarry floor', 85, -19, 9, 'l'), F('Quarry ledge', 107, -14, 3, 's'),
  F('Drowned green', 81, 64.5, 5, 'm'), F('Sunken nave', 103, 78, 4, 'm'), F('Reed island', 107, 53, 4.4, 's'), F('Ridge camp', 92, -69, 5, 's'), F('Gallows hollow', 34, -35.5, 6, 'm'), F('Lost camp', 36.4, 50.2, 3.4, 's'),
].filter(f => f.r);

/* ---- chests: c common, r good, s hidden, k holds a seal, h holds the house key ---- */
const C = (x, z, t, note) => ({ x, z, t, note });
V.chests = [
  C(-1.5, 96.5, 'c', 'Behind the start, for those who look back'), C(17.4, 48.6, 'c', 'Toll house'), C(-35.6, -13, 'h', 'Mill: the house key'), C(17, 15.4, 'r', 'The shut house'), C(-19.2, -14.6, 'c', 'Inn, back room'),
  C(35.6, 13.6, 'c', 'Broken arch'), C(-83.6, 46.4, 'c', 'Farmhouse'), C(-52.6, 45.4, 'r', 'Barn, behind the hay'), C(-107, 60, 's', 'Upper field'), C(-62, 86.4, 'k', 'The black field: seal of straw'), C(-88, -28.6, 'k', 'The stone ring: seal of wood'), C(42.6, -33, 'c', 'Gallows hollow'), C(40.6, 46, 'c', 'The lost camp'), C(44, 100, 's', 'Under the rocks, along the water'), C(-38, -52, 's', 'Behind the graves') ,
  C(-108.5, -80, 'r', 'The den'), C(-69.8, -71, 'c', 'Hunter’s hut'), C(-106.6, -8, 's', 'Off the west way'), C(-32.5, -72.5, 'c', 'Upper graves'), C(18.4, -99.6, 'c', 'Abbey, side aisle'),
  C(61, -34, 'c', 'Quarry, first ring'), C(80, -4.4, 'c', 'Quarry, second ring'), C(62.4, 5.4, 'c', 'Quarry office'), C(109, -92, 'r', 'End of the ridge'), C(72.6, 90, 's', 'Fisher’s island'), C(108, 50.4, 'c', 'Reed island'), C(105.6, 69.6, 'k', 'The sunken church: seal of salt'), C(76, 28, 'c', 'The knoll'), C(-7.5, 95 - 23, 's', 'Ledge by the crossroads'),
];
V.rests = [[13, 89, 'Ferry'], [-3, -6.4, 'Village'], [-66.5, -63, 'Forest'], [12, 58, 'Crossroads'], [88.6, 57.6, 'Marsh'], [30.6, -70.6, 'Abbey'], [93.6, -84.6, 'Ridge']];
V.views = [[5, 50, 9, 1.35], [17, -53, 9, 1.5], [99, -83, 5, 5], [-59, -84, 7, 1.6], [57, -9, 9, 1.6]];
V.doors.push({ at: [101.6, -85], to: ['valley', [97.4, -75]], name: 'Down' });
V.start = [9, 97];

/* ================= under the ground ================= */
const room = (x, z, w, d, h, r = 0, k = 'stone') => land(rect(x, z, w, d, r), h, k), round = (x, z, a, b, h, k = 'stone') => land(disc(x, z, a, b), h, k), hall = (p, w, h, k = 'stone') => land(strip(p, w, false), h, k);

const U = { name: 'undercroft', title: 'The Undercroft', under: true };
U.land = [
  room(0, 32, 9, 9, 0), stairs([0, 28.5], [0, 19.8], 4, 0, -1), room(0, 14, 15, 13, -1), // the hall one comes back to
  hall([[-7, 14], [-16, 14]], 3.6, -1), room(-23, 14, 14, 14, -1), stairs([-24, 8], [-25, -2], 3.6, -1, -3), room(-26, -10, 13, 18, -3), // west: bone store, flooded gallery
  hall([[-20, -14], [-14, -18]], 3.4, -3), room(-11, -20.5, 8, 7, -3), hall([[-8, -23], [-5, -26]], 3.4, -3),
  hall([[7, 14], [15, 14]], 3.6, -1), room(23, 14, 17, 11, -1), room(19, 22.4, 4.4, 5, -1), room(26.5, 22.4, 4.4, 5, -1), hall([[19, 19], [19, 21]], 2.2, -1), hall([[26.5, 19], [26.5, 21]], 2.2, -1), // east: cells
  stairs([27, 9], [27, -7], 4, -1, -4), hall([[27, -6], [25, -14]], 4, -4), round(22, -21, 9.5, 8.5, -4), hall([[14, -24], [7, -27]], 3.8, -4), hall([[31, -23], [38, -25]], 2, -4), room(41, -26, 6.5, 6, -4), // ossuary and the walled-up room
  stairs([-5.5, -25.6], [-3.6, -27], 3.6, -3, -4), room(1, -29, 13, 9, -4), stairs([0, 8], [0, -12], 3.6, -1, -4), hall([[0, -11.6], [0, -25]], 3.6, -4), // the short way back
  stairs([1, -32.5], [1, -43], 5, -4, -7), round(1, -56, 16.5, 14.5, -7), hall([[1, -69], [1, -75]], 3.4, -7), room(1, -78, 9, 8, -7),
];
U.things = [...[0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * 6.283 + .52; return O(1 + Math.cos(a) * 11.6, -56 + Math.sin(a) * 9.8, .9, 5); }), S(-20, 18, 2.4, 1, 1.2), S(-27, 17, 1, 2.4, 1.2), S(-26, 10, 2.2, 1, 1), O(-4.4, 17.6, .7, 4.4), O(4.4, 17.6, .7, 4.4), O(-4.4, 10.4, .7, 4.4), O(4.4, 10.4, .7, 4.4), O(15.4, -17, .9, 3.4), O(28.6, -17, .9, 3.4), O(15.4, -25, .9, 3.4), S(-31.2, -8, 1.8, 6, .8), S(-21, -6, 1.6, 5, .8)];
U.gates = [{ id: 'back', name: 'The Short Way', at: [0, -22], w: 3.8, r: 0, from: [0, -24.5], text: 'The gate lifts. The way in is ten seconds long now.' }];
U.places = [P('First Hall', 0, 14, 8, 'way', 'Three ways on. One is shut from the other side.'), P('Bone Store', -23, 14, 8, 'danger', ''), P('Flooded Gallery', -26, -10, 9, 'danger', ''), P('The Cells', 23, 14, 9, 'explore', ''), P('Ossuary', 22, -21, 10, 'danger', ''), P('Antechamber', 1, -29, 7, 'safe', 'Rest here. The short way back opens from this side.'), P('The Well', 1, -56, 16, 'boss', 'The last fight of the valley.'), P('Relic Room', 1, -78, 5, 'goal', '')];
U.fights = [F('Bone store', -23, 14, 4, 'm'), F('Flooded gallery', -26, -11, 4.2, 'm'), F('Ossuary', 22, -21, 6.5, 'm'), F('The Well', 1, -56, 8.6, 'boss')].filter(f => f.r);
U.chests = [C(-28, 19, 'c', 'Bone store'), C(-31, -17, 'c', 'Flooded gallery'), C(19, 23.6, 'c', 'Cell'), C(26.5, 23.6, 'r', 'Cell'), C(42.6, -27, 's', 'Walled-up room'), C(1, -80, 'r', 'The relic')]; U.rests = [[4.6, -31, 'Antechamber']];
U.doors = [{ at: [0, 35.6], to: ['valley', [40.6, -95]], name: 'Up to the abbey' }, { at: [4, -80.4], to: ['valley', [34.4, -68.4]], name: 'Up to the forecourt' }];

const M = { name: 'mine', title: 'The Iron Mine', under: true };
const cave = (P0, h) => land(blob(P0, 2), h, 'dirt');
M.land = [
  cave([[-6, 6], [6, 6], [7, -5], [-6, -6]], 0), slope([0, -4], [-1, -13], 4, 0, -1, 'dirt'), cave([[-12, -12], [10, -11], [12, -26], [0, -31], [-13, -27]], -1), // cart hall
  slope([-10, -21], [-18, -25], 4, -1, -2, 'dirt'), cave([[-32, -20], [-18, -18], [-16, -32], [-28, -36], [-34, -30]], -2), slope([-24, -33], [-19, -41], 4, -2, -4, 'dirt'), cave([[-26, -39], [-10, -38], [-6, -50], [-16, -56], [-27, -51]], -4),
  land(strip([[-9, -46], [2, -50], [12, -50]], 4), -4, 'dirt'), cave([[8, -40], [28, -38], [36, -48], [30, -62], [12, -62], [6, -52]], -4), // the seam: the big room
  slope([9, -20], [17, -24], 4, -1, -1.5, 'dirt'), cave([[15, -30], [16, -18], [28, -17], [31, -28], [24, -33]], -1.5), slope([23, -30], [22, -41], 4, -1.5, -4, 'dirt'),
  slope([30.5, -51.5], [39.4, -57], 4, -4, -1, 'dirt'), cave([[38, -53], [48, -55], [48, -65], [39, -64]], -1),
];
M.things = [S(-2, -20, 2.6, 1.6, 1.4, .3, 'wood'), S(5, -16, 1.8, 1.4, 1.4, .8, 'wood'), S(-30, -25, 2, 2, 1.6, .3, 'rock'), S(-21, -50, 2.4, 2, 1.8, .5, 'rock'), S(12, -45, 2, 2, 2, .2, 'rock'), S(29, -46, 2, 1.6, 1.6, .9, 'rock'), O(26, -22, .5, 3, 'wood'), O(20, -27, .5, 3, 'wood')];
M.places = [P('Pit Mouth', 0, 0, 6, 'way', ''), P('Cart Hall', 0, -20, 11, 'danger', 'Two ways on, and they meet again.'), P('West Digging', -25, -27, 8, 'explore', ''), P('Low Digging', -17, -47, 9, 'danger', ''), P('The Seam', 20, -50, 14, 'boss', 'The seal of iron lies here.'), P('The Shaft', 44, -60, 5, 'way', 'Up to the ridge road.')];
M.fights = [F('Cart hall', 4, -22, 4, 'm'), F('Low digging', -15, -45, 4, 's'), F('The seam', 20, -51, 9, 'boss')]; M.chests = [C(-30.4, -30, 'c', 'West digging'), C(-22.6, -45, 'r', 'Low digging'), C(27, -26, 'c', 'East digging'), C(20, -60, 'k', 'The seam: seal of iron')]; M.rests = [];
M.doors = [{ at: [0, 5], to: ['valley', [84.5, -26.4]], name: 'Out to the quarry' }, { at: [45.6, -61.6], to: ['valley', [109, -42.4]], name: 'Up to the ridge road' }];

const K = { name: 'crypt', title: 'The Crypt', under: true };
K.land = [room(0, 0, 7, 7, 0), stairs([0, -3], [0, -9], 3.4, 0, -1.5), room(0, -17, 9, 17, -1.5), hall([[-4, -17], [-10, -17]], 2.8, -1.5), room(-14, -17, 9, 8, -1.5), hall([[4, -21], [10, -21]], 2.8, -1.5), room(14, -21, 8.5, 9, -1.5), hall([[0, -25], [0, -29]], 3.4, -1.5), round(0, -36, 8.5, 8, -1.5), stairs([0, -43], [0, -48], 3.4, -1.5, 0), room(0, -50, 7, 6, 0)];
K.things = [S(-3, -13, 1.2, 2.4, .9), S(3, -13, 1.2, 2.4, .9), S(-3, -21.5, 1.2, 2.4, .9), S(3, -17, 1.2, 2.4, .9), S(-14, -19.4, 2.6, 1.3, 1), S(15.6, -23.6, 2, 2, 1.4, .4, 'rock')];
K.places = [P('Crypt Stairs', 0, 0, 5, 'way', ''), P('Hall of Names', 0, -17, 8, 'danger', ''), P('The Round Tomb', 0, -36, 8, 'danger', ''), P('Under the Cloister', 0, -50, 4, 'way', 'Comes out inside the abbey.')];
K.fights = [F('The round tomb', 0, -36, 6, 'm')]; K.chests = [C(-16.4, -16, 'c', 'West tomb'), C(15.6, -19, 'r', 'East tomb')]; K.rests = [];
K.doors = [{ at: [0, 2.9], to: ['valley', [-24.8, -65.4]], name: 'Out to the graves' }, { at: [0, -52], to: ['valley', [4, -95.2]], name: 'Up to the cloister' }];

const T = { name: 'smugglers', title: 'The Smugglers’ Way', under: true };
T.land = [room(0, 0, 9, 7, 0), slope([4, 1], [10, 5], 2.8, 0, -1.4, 'dirt'), land(strip([[9.4, 4.6], [14, 8], [18, 8]], 3.4), -1.4, 'dirt'), cave([[14, 2], [26, 1], [30, 10], [24, 17], [14, 15]], -1.4), land(strip([[27, 9], [33, 14], [39, 13.5]], 3), -1.4, 'dirt'), cave([[36, 9], [46, 9], [47, 18], [37, 18]], -1.4)];
T.things = [O(-3, -2, .7, 1.2, 'wood'), O(-1.4, -2.2, .7, 1.2, 'wood'), O(20, 8, 1.6, 2.6, 'rock')]; T.places = [P('Inn Cellar', 0, 0, 5, 'way', ''), P('The Dry Cave', 21, 9, 8, 'explore', ''), P('River Door', 42, 14, 5, 'way', 'Under the boathouse.')]; T.fights = [F('Dry cave', 24, 12.4, 2.6, 's')]; T.chests = [C(22, 3.6, 'r', 'Smugglers’ store')]; T.rests = [];
T.doors = [{ at: [-3, 2.4], to: ['valley', [-11.4, -11.6]], name: 'Up to the inn' }, { at: [44.4, 15.6], to: ['valley', [46.6, 27.8]], name: 'Up to the boathouse' }];

const A = { name: 'falls', title: 'Behind the Falls', under: true };
A.land = [cave([[-5, 8], [5, 8], [10, -2], [6, -12], [-6, -12], [-10, -2]], 0), slope([5, -7], [16, -14], 3.4, 0, 2.4, 'dirt'), cave([[14, -12], [23, -13], [25, -20], [17, -22]], 2.4)]; A.things = [O(-4, -4, 1, 2.4, 'rock'), O(4.6, -6, 1.2, 2, 'rock')]; A.places = [P('Behind the Falls', 0, 0, 9, 'secret', '')]; A.fights = []; A.chests = [C(0, -8, 'r', 'Behind the falls')]; A.rests = []; A.doors = [{ at: [0, 7], to: ['valley', [-54.6, -94.4]], name: 'Out' }, { at: [21, -17.4], to: ['valley', [-33, -73]], name: 'Up to the graves' }];

for (const L of [U, M, K, T, A]) { L.roads ||= []; L.buildings ||= []; L.walls ||= []; L.trees ||= []; L.gates ||= []; L.drops ||= []; L.views ||= []; L.things ||= []; L.spans ||= []; const Q = L.land.flatMap(l => l.p); L.box = [Math.min(...Q.map(q => q[0])) - 4, Math.min(...Q.map(q => q[1])) - 4, Math.max(...Q.map(q => q[0])) + 4, Math.max(...Q.map(q => q[1])) + 4]; }
V.buildings = V.buildings.filter(b => !b.off); V.things = V.things.filter(t => (t.w ?? 1) > .2);
export const LEVELS = { valley: V, undercroft: U, mine: M, crypt: K, smugglers: T, falls: A };
