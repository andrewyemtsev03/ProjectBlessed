// Stable expedition identities. No dependency on a renderer, input scheme or skill tree.
export const weapons = {
  penitent: { name: 'Penitent', kind: 'Iron longsword', color: '#e5c692', trail: [.96,.44,.14],
    lore: 'The watch filed off the names of deserters. One still catches under your thumb.',
    effects: ['Standard reach and tempo', 'No cost to strike'] },
  bloodletter: { name: 'Bloodletter', kind: 'Chaos  ·  Greatsword', color: '#ff7764', trail: [1,.06,.11],
    lore: 'The red line runs from the grip to the point. It flows the wrong way.',
    effects: ['Spend 3 life on first contact for +45% damage to every target in that attack.', '−15% attack speed', 'No cost or bonus below 4 life. Uses ward with Vessel.'],
    speed: .85, cost: 3, power: 1.45 },
  vesper: { name: 'Vesper', kind: 'Bless  ·  Sunblade', color: '#ffc461', trail: [1,.68,.16],
    lore: 'They melted down the evening bell. Somewhere in the steel, the last note is still ringing.',
    effects: ['Restore 2 life on first contact per attack.', '+12% reach', '−10% damage'],
    heal: 2, reach: 1.12, power: .9 },
  thread: { name: 'Widow’s Thread', kind: 'Fate  ·  Twin needle', color: '#aebeff', trail: [.41,.51,1],
    lore: 'A single silver hair spans the gap. When it snaps, someone else dies.',
    effects: ['Every fifth attack deals double damage.', '+16% attack speed', '−18% damage'],
    repeat: 5, speed: 1.16, power: .82 }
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
    this.count = Number.isInteger(saved?.count) && saved.count >= 0 && saved.count < 5 ? saved.count : 0;
  }
  get weapon() { return weapons[this.primary]; }
  save() { return { primary: this.primary, count: this.count }; }
  // One token per committed attack. A miss advances the cadence but has no life cost.
  attack() {
    const w = this.weapon;
    let power = w.power ?? 1;
    if (w.repeat && ++this.count === w.repeat) { this.count = 0; power *= 2; }
    return { power, cost: w.cost || 0, heal: w.heal || 0, landed: false };
  }
  hit(attack, life) {
    if (attack.landed) return { power: attack.power, spent: 0, heal: 0 };
    attack.landed = true;
    if (attack.cost && life < attack.cost + 1) { attack.cost = 0; attack.power = 1; }
    return { power: attack.power, spent: attack.cost, heal: attack.heal };
  }
  kill(level) { return 4 * stacks(level, 'heart'); }
  critical(level) { return .15 * stacks(level, 'fang'); }
  afterDodge(level) { return 12 * stacks(level, 'hour'); }
}
