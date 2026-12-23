// Three complete trees share a topology, never an allocation. Dark Fantasy uses the
// original authored clusters in tree.json. Each other school has five routes,
// a minor stat cycle, three major rewards per route and four capstones.
const retro = [
  ['Med Station', 'Pulse|Nano|Rescue|Plasma|Bio', 'Pack|Field|Cell|Pump|Injector|Gel|Patch|Core',
    ['hp he lh', 'hr hp lk', 'he lk hpp', 'wd hp hr', 'lh lk he'],
    ['Life Support hp45 hr2', 'Nanite Cloud he35 lh3', 'Field Surgeon lk16 hp30', 'Second Battery hpp12 wd35']],
  ['Deadeye', 'Tracer|Target|Laser|Eagle|Vector', 'Lock|Scope|Focus|Sight|Scan|Optics|Array|Signal',
    ['cc fu cd', 'fu hs cc', 'cd op lo', 'cc cd ad', 'fu cc lo'],
    ['Cold Start fu70 cc20', 'Zero Spread cc55 cd35', 'Thermal Imaging hs65 fu30', 'Confirmed Kill lo70 xp10']],
  ['Slipstream', 'Jet|Turbo|Rocket|Ion|Hyper', 'Skates|Trail|Jump|Dash|Burst|Thruster|Drift|Boost',
    ['ms rc rl', 'ev ms rd', 'rl rc cc', 'qt hs ms', 'ms fk ev'],
    ['Jump Jets rd25 rc20', 'Afterimage ev9 rl30', 'Vacuum Tunnel ms10 qt30', 'Exit Velocity fk45 ms8']],
  ['Ballistics', 'Rail|Gauss|Proton|Helix|Arc', 'Chamber|Barrel|Slug|Driver|Cannon|Rifle|Bolt|Round',
    ['ad cc fu', 'op cd ad', 'lo fu cc', 'fk ad cd', 'rl lo ad'],
    ['Breach Charge op65 ad12', 'Armour Piercer fu40 cd45', 'Double Tap cc35 lo55', 'Mass Accelerator ad26 fk35']],
  ['Hardlight', 'Flux|Nova|Matrix|Vector|Echo', 'Screen|Plating|Barrier|Shell|Dome|Wall|Shield|Guard',
    ['wd wr hp', 'dr kn wd', 'bl th dr', 'wr wd ev', 'wd hp bl'],
    ['Bubble Shield wd50 wr40', 'Reactive Armour th35 fh30', 'Anchor Field kn60 dr5', 'Emergency Power hpp8 bl10']],
  ['Overdrive', 'Nitro|Reactor|Volt|Shock|Disco', 'Rush|Loop|Fuse|Coil|Surge|Spark|Drive|Mode',
    ['fk lk xp', 'cd cc fk', 'ad fh lk', 'lo fk ms', 'ev rl fk'],
    ['Combo Meter fk60 xp8', 'Hot Streak lk12 cc45', 'Feedback Loop fh60 he20', 'Maximum Voltage cd60 ad16']]
];
const ink = [
  ['Lotus Spring', 'Lotus|Crane|Willow|Orchid|Camellia', 'Dew|Pool|Mist|Petal|Blossom|Spring|Rain|Offering',
    ['hr he hp', 'hp hpp he', 'lk hr lh', 'he hp bl', 'hr wd wr'],
    ['Temple Well hr3 he25', 'Life in Bloom hpp12 hr1', 'Autumn Harvest lk15 he30', 'Pure Water hp50 wd30']],
  ['Still Mind', 'Silent|Jade|Hidden|Ivory|Silver', 'Gaze|Thought|Mirror|Mountain|Breath|Vow|Bell|Mind',
    ['cc op cd', 'op sg ad', 'qt hs cc', 'ev op cc', 'cd fu ad'],
    ['Clear Reflection cc40 op50', 'Zen Archer fu55 cd25', 'Silent Court qt30 hs60', 'Unbroken Focus cc50 ev7']],
  ['Mist Step', 'Rain|Mist|Sparrow|River|Cloud', 'Step|Dance|Current|Flight|Path|Crossing|Shadow|Veil',
    ['rc rd rl', 'ev rc ms', 'qt ev hs', 'rd rl ms', 'rl ev rc'],
    ['Water Walker ms8 rd20', 'Cicada Shell ev10 rc12', 'Swallow Return rl55 cc25', 'Passing Storm rd25 rl40']],
  ['Draw Cut', 'Bamboo|Tiger|Dragon|Falcon|Lightning', 'Blade|Fang|Strike|Edge|Draw|Claw|Cut|Slash',
    ['sg op ad', 'rl cc sg', 'lo ad sg', 'op fu cc', 'cd rl ad'],
    ['Reed Splitter sg60 op40', 'First Snow fu65 ad10', 'Parting Steel rl45 cd40', 'Falling Star lo70 cc35']],
  ['Iron Gate', 'Stone|Bronze|Iron|Pine|Granite', 'Guard|Gate|Wall|Fort|Mask|Helm|Pillar|Ward',
    ['bl kn dr', 'hp th bl', 'fh dr kn', 'bl ev hp', 'hpp th dr'],
    ['Temple Sentinel bl9 th20', 'Stone Lantern kn65 hp30', 'Castle Keep dr7 hpp6', 'Thousand Shields bl12 fh25']],
  ['Last Breath', 'Crimson|Scarlet|Burning|Winter|Midnight', 'Moon|Wind|Oath|Ember|Sun|Flame|Return|Flower',
    ['fh lo ad', 'th fh lk', 'lk lo he', 'cc fh cd', 'op lo lk'],
    ['Red Autumn fh55 lk10', 'Vengeful Spirit th30 fh40', 'Last Offering lo60 lh3', 'Undying Flame lk18 hr2']]
];

export const WORLDS = {
  retro: { name: 'Retro', genre: 'Shooter', color: [68, 236, 255], schools: retro,
    travel: { mi: ['Armour Plate', 'hp5'], wi: ['Target Chip', 'cc4'], gr: ['Boost Pad', 'ms0.5'] },
    notables: [
      [['Trauma Kit','lk16 he25'],['First Round','fu85 cc35'],['Strafe Drive','ms14','strafe','Deal 35% more damage while moving at speed.'],['Hollow Point','cd60 lo45'],['Shield Capacitor','wd48 wr80'],['Chain Reaction','fk60 ms8']],
      [['Stim Tower','hr3 lh3'],['Headshot','cc40 cd60'],['Rail Slide','rl55 ms9'],['Impact Shell','op75 fu35'],['Bounce Field','th36 bl9'],['Score Attack','xp15 fk50']],
      [['Extra Life','hp60 he35'],['Kill Screen','lo75 cd60'],['Warp Engine','rd25 rc30'],['Supernova','ad30 fu55'],['Force Dome','wd75 dr6'],['Unstoppable','fk80 lk14']]
    ] },
  dark: { name: 'Dark Fantasy', genre: 'Action RPG', color: [246, 167, 65],
    notables: [
      [['Pilgrim’s Light','he25 bd35'],['Widow’s Thread','fr30 fd25'],['Vesper','hs45 qt25'],['Grave Robber','ls3 lk10'],['Oathkeeper','bl10 dr4'],['Hellfire','kd45 kw35']],
      [['Saint of Ash','bd65 bs40'],['Grave Thread','fd40 ft1'],['Veil of Thorns','th30 bl12'],['Blood Tithe','ls5','tithe','Sword hits against enemies below 35% life restore 6 life.'],['Cathedral Guard','dr10 kn50'],['Black Communion','kd60 kl5']],
      [['Divine Verdict','vb65 bd60'],['Final Judgement','cu6 fd50'],['Death Shroud','ev12 hs55'],['Executioner','sd65 lo60'],['Bastion of Bone','hpp18 dr8'],['Pact of Ruin','kx80 kc20']]
    ] },
  ink: { name: 'Japanese', genre: 'Soulslike', color: [255, 127, 115], schools: ink,
    travel: { mi: ['Resolve','hp5'], wi: ['Breath','rc2'], gr: ['Balance','gr5'] },
    notables: [
      [['Lotus Sutra','hr2 he30'],['Open Palm','sg40 op45'],['Fox Step','rc25 ev6'],['Quickdraw','fu55 rl30'],['Cedar Gate','bl10 kn30'],['Ember Vow','fh45 lk9']],
      [['Hot Spring','hp40 hr3'],['Quiet Blade','op65 cd30'],['Cranes in Flight','rd25 ev9'],['Reversal','rl45 fh40'],['Shogun’s Guard','bl12 th25'],['Winter Rose','lo55 he30']],
      [['Spring Shrine','hr4 he30'],['Broken Stance','sg65 op85'],['Falling Maple','rc30 rd15'],['Moonlit Draw','rl20','drawcut','Deal 60% more damage in the first second after a roll.'],['Mountain Gate','bl15 kn65'],['Last Petal','fh50 lo50']]
    ] }
};

const IDS = Object.keys(WORLDS);
export const ORDERS = IDS.flatMap(a => IDS.filter(b => b !== a).map(b => [a, b, IDS.find(c => c !== a && c !== b)]));
export const worldId = id => ({ japanese: 'ink', darkFantasy: 'dark', 'dark-fantasy': 'dark' })[id] ?? id;
export function runOrder(seed, rings) {
  const ids = Array.isArray(rings) && rings.map(r => worldId(r?.worldId ?? r)).filter(id => IDS.includes(id));
  if (ids && new Set(ids).size === 3 && ids.length === 3) return ids;
  return ORDERS[(seed >>> 0) % ORDERS.length];
}
export function rollSeed(previous) {
  const n = crypto.getRandomValues(new Uint32Array(1))[0];
  return previous && runOrder(n).join() === previous.join() ? (n + 1) >>> 0 : n;
}

// Six well-spaced sockets per band, one in each of the existing sectors. Keep save IDs stable.
const SOCKETS = new Set([559, 869, 1156, 1419, 1728, 1984, 628, 953, 1208, 1519, 1779, 2096, 751, 1013, 1316, 1633, 1936, 2153]);
export const parse = s => (s ? s.split(' ').map(q => { const [, k, n] = q.match(/^([a-z]+)([\d.]*)$/); return [k, n === '' ? null : +n]; }) : []);
export const bandAt = (radius, extent) => Math.min(2, Math.floor(3 * radius / extent));

// Build all three catalogues once. A run borrows whole nodes by ID from each
// complete catalogue, so choosing a different order never moves an edge.
export function buildTrees(d) {
  const extent = d.n.reduce((m, [x, y]) => Math.max(m, Math.hypot(x, y)), 0);
  const trees = {};
  for (const [world, style] of Object.entries(WORLDS)) {
    const minors = d.p.map(() => 0), majors = Array(6).fill(0), caps = Array(6).fill(0);
    const nodes = d.n.map(([x, y, t, r, stats, p, name, icon, k, tx], id) => {
      const band = bandAt(Math.hypot(x, y), extent), local = SOCKETS.has(id);
      const school = style.schools?.[r];
      let note, path = school?.[0] ?? d.p[p]?.n;
      if (local) {
        [name, stats, k, note] = style.notables[band][r];
      } else if (school && t === 3) {
        // The final two words are the two unconditional stat grants.
        const parts = school[4][caps[r]++].split(' ');
        stats = parts.splice(-2).join(' '); name = parts.join(' ');
        tx = k = undefined;
      } else if (school && t === 0) {
        [name, stats] = style.travel[parse(stats)[0][0]];
      } else if (school && (t === 1 || t === 2)) {
        const route = p % school[3].length, cycle = school[3][route].split(' ');
        if (t === 1) {
          name = path; stats = cycle[minors[p]++ % cycle.length];
        } else {
          const number = majors[r]++, nouns = school[2].split('|');
          name = school[1].split('|')[Math.floor(number / nouns.length)] + ' ' + nouns[number % nouns.length];
          const a = cycle[number % 3], b = cycle[(number + 1) % 3];
          const grant = (key, weight) => key + Math.round(d.stat[key][0] * weight * 10) / 10;
          stats = grant(a, 2 + band) + ' ' + grant(b, 1 + band * .5);
        }
      } else if (t === 0) {
        name = { mi: 'Might', gr: 'Grace', wi: 'Will' }[parse(stats)[0][0]];
      } else if (t === 1) name = path;
      const st = parse(stats).map(([key, v]) => [key, v ?? d.stat[key][0]]);
      if (st.length && (t < 2 || local || school)) icon = d.stat[st[0][0]][2];
      return { id, x, y, t, r, st, p, name, i: icon, k, tx, band, world, local, path, note };
    });
    trees[world] = { nodes, edges: d.e, extent };
  }
  return trees;
}

export function weave(d, order, trees = buildTrees(d)) {
  const { nodes, extent } = trees.dark;
  return { nodes: nodes.map(({ id, band }) => trees[order[band]].nodes[id]), extent };
}

export function swapWorld(order, band, id) {
  const next = [...order], previous = next.indexOf(id);
  if (previous >= 0 && band >= 0 && band < 3) [next[previous], next[band]] = [next[band], next[previous]];
  return next;
}


export function bonuses(nodes, owned, active) {
  const sum = {}, keys = {};
  for (const id of owned) {
    const n = nodes[id];
    if (n.local && n.world !== active) continue;
    if (n.k) keys[n.k] = true;
    for (const [k, v] of n.st) sum[k] = (sum[k] || 0) + v;
  }
  return { sum, keys };
}
