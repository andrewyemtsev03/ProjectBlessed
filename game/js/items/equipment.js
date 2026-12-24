import { PIECES } from './worn.js';
import { MODELS } from '../models.js';
// Stable expedition identities. No dependency on a renderer, input scheme or skill tree.
export const weapons = {
  penitent: { origin: 'town', name: 'Penitent', kind: 'Iron longsword', color: '#e5c692', trail: [.96,.44,.14],
    lore: 'The watch filed off the names of deserters. One still catches under your thumb.',
    effects: ['Standard reach and tempo', 'No cost to strike'] },
  bloodletter: { origin: 'town', name: 'Bloodletter', kind: 'Chaos  ·  Greatsword', color: '#ff7764', trail: [1,.06,.11],
    lore: 'The red line runs from the grip to the point. It flows the wrong way.',
    effects: ['Left click: cleave \u2192 rising cut \u2192 overhead slam. Each connecting swing pays 3 life for +45% damage and stores one drop (max 3).',
      'Right click / E: Rupture splits a 6.5 m line. Hit to reclaim 3 life per drop. Walls stop it. 2.6 s cooldown.',
      'No payment below 4 life. Vessel pays and recovers ward instead.'],
    combo:'blood', secondary:{name:'Rupture', cooldown:2.6,
      move:{ stage:4, dir:1, wind:.193, hit:.326, dodge:.413, again:.593, end:.93, travel:.85, reach:6.5, width:.54, power:2.95, secondary:true } },
    speed:.95, cost:3, power:1.45 },
  vesper: { origin: 'town', name: 'Vesper', kind: 'Bless  ·  Sunblade', color: '#ffc461', trail: [1,.68,.16],
    lore: 'They melted down the evening bell. Somewhere in the steel, the last note is still ringing.',
    effects: ['Restore 2 life on first contact per attack.', '+12% reach', '−10% damage'],
    heal: 2, reach: 1.12, power: .9 },
  thread: { origin: 'town', name: 'Widow’s Thread', kind: 'Fate  ·  Twin needle', color: '#aebeff', trail: [.41,.51,1],
    lore: 'A single silver hair spans the gap. When it snaps, someone else dies.',
    effects: ['Every fifth attack deals double damage.', '+16% attack speed', '−18% damage'],
    repeat: 5, speed: 1.16, power: .82 },
  camellia: { origin: 'ink', name: 'Red Camellia', kind: 'Japanese  ·  Katana', color: '#ff8a70', trail: [1,.19,.12],
    lore: 'A red silk knot for every duel. The last one is still loose.',
    effects: ['+20% attack speed', '−12% damage', '−8% reach'], speed: 1.2, power: .88, reach: .92 },
  sunrise: { origin: 'ink', name: 'First Sun', kind: 'Japanese  ·  Tachi', color: '#ffd68a', trail: [1,.75,.31],
    lore: 'The long edge catches daylight a moment before the horizon.',
    effects: ['+18% reach', '+12% damage', '−14% attack speed'], reach: 1.18, power: 1.12, speed: .86 },
  heron: { origin: 'ink', name: 'Heron', kind: 'Japanese  ·  Split katana', color: '#b4e1ff', trail: [.45,.82,1],
    lore: 'The two points leave one reflection on still water.',
    effects: ['+35% damage on the return cut', '−10% damage on the opening cut'], power: .9, back: 1.35 },
  iris: { origin: 'nouveau', name: 'Black Iris', kind: 'Art Nouveau  ·  Rapier', color: '#d5a1ff', trail: [.67,.24,1],
    lore: 'The petals close around the hand. A thread of violet runs from the flower to the point.',
    effects: ['Needle thrust → rising cut → piercing lunge.', 'The cut catches nearby foes. The lunge deals double damage in a line.'],
    combo: 'iris' },
  dusk: { origin: 'cosmic', name: 'Eventide', kind: 'Cosmic  ·  Scythe', color: '#ff91c7', trail: [1,.17,.54],
    lore: 'The last six minutes of a sunset, stretched along the edge of a crescent.',
    effects: ['Reap → rising return → Total Eclipse.', 'The final spin strikes all around you for 2.4× damage. Walls block the blade.'],
    combo: 'dusk' },
  railgun: { origin: 'retro', name: 'Blue Shift', kind: 'Retro  ·  Railgun', color: '#8deaff', trail: [.12,.82,1],
    lore: 'The station clock loses a second every time the rails discharge.',
    effects: ['Pierces targets in a line. Solid walls stop the shot.', '82 damage  ·  18 m range', 'Hold to fire every 0.62 seconds. Each additional target takes 20% more damage, up to +60%.'],
    shot: { damage: 82, range: 18, interval: .62, pierce: true, barrel: 1.57 } },
  shotgun: { origin: 'retro', name: 'Undertow', kind: 'Retro  ·  Pressure shotgun', color: '#ff9484', trail: [1,.21,.17],
    lore: 'Designed for clearing ice from the intake valves beneath the city.',
    effects: ['Five pellets in a fan. Get close to land all five.', '16 damage per pellet  ·  8 m range', 'One shot every 0.78 seconds'],
    shot: { damage: 16, range: 8, interval: .78, fan: [-.20,-.10,0,.10,.20], barrel: 1.21 } },
  carbine: { origin: 'retro', name: 'Daybreak', kind: 'Retro  ·  Solar carbine', color: '#ffdb88', trail: [1,.75,.21],
    lore: 'It ran for years after they shut off the sun.',
    effects: ['Hold fire for a steady stream of pulses.', '17 damage  ·  13 m range', 'One shot every 0.23 seconds'],
    shot: { damage: 17, range: 13, interval: .23, barrel: 1.34 } }
};
export const relics = {
  heart: { name: 'Caged Heart', kind: 'Bless  ·  Relic', color: '#ffc461', level: 2, effect: 'Recover 4 life per kill.',
    lore: 'It only beats when another heart stops.' },
  fang: { name: 'Hound’s Due', kind: 'Chaos  ·  Relic', color: '#ff9377', level: 3, effect: '+15% critical damage.',
    lore: 'Two teeth from the same wound. Only one belonged to the hound.' },
  hour: { name: 'Stolen Hour', kind: 'Fate  ·  Relic', color: '#aebeff', level: 4, effect: '+12% damage for 3 seconds after dodging.',
    lore: 'Turn it over and the grains fall towards yesterday.' }
};
// The town prototype grants a copy every three levels. Future drops can supply counts directly.
export const stacks = (level, id) => Math.min(3, Math.max(0, 1 + Math.floor((level-relics[id].level)/3)));

export class Equipment {
  constructor(saved) {
    this.primary = typeof saved?.primary === 'string' && Object.hasOwn(weapons, saved.primary) ? saved.primary : 'penitent';
    this.worn = new Set(Array.isArray(saved?.worn) ? saved.worn.filter(k => PIECES.includes(k)) : []); // he begins with nothing on
    this.model = Object.hasOwn(MODELS, saved?.model) ? saved.model : 'silk';
    this.count = Number.isInteger(saved?.count) && saved.count >= 0 && saved.count < 5 ? saved.count : 0;
  }
  get weapon() { return weapons[this.primary]; }
  save() { return { primary: this.primary, count: this.count, worn: [...this.worn], model: this.model }; }
  // One token per committed attack. A miss advances the cadence but has no life cost.
  attack(returning = false) {
    const w = this.weapon;
    let power = returning && w.back ? w.back : (w.power ?? 1);
    if (w.repeat && ++this.count === w.repeat) { this.count = 0; power *= 2; }
    return { power, cost: w.cost || 0, heal: w.heal || 0, landed: false };
  }
  hit(attack, life) {
    if (attack.landed) return { power: attack.power, spent: 0, heal: 0 };
    attack.landed = true;
    if (attack.cost && life < attack.cost + 1) { attack.cost = 0; attack.power = attack.basePower ?? 1; }
    return { power: attack.power, spent: attack.cost, heal: attack.heal };
  }
  kill(level) { return 4 * stacks(level, 'heart'); }
  critical(level) { return .15 * stacks(level, 'fang'); }
  afterDodge(level) { return 12 * stacks(level, 'hour'); }
}
