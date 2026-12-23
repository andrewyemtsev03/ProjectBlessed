// One shared graph. Each discipline can occupy any third of its radius.
export const WORLDS = {
  retro: {
    name: 'Retro', genre: 'Shooter', color: [81, 222, 244],
    paths: ['Med Station', 'Deadeye', 'Slipstream', 'Ballistics', 'Hardlight', 'Overdrive'],
    travel: { mi: 'hp5', wi: 'cc4', gr: 'ms0.5' },
    affinities: {
      bd: 'fu', bs: 'cc', bh: 'lh', bu: 'he', br: 'cd', vb: 'fu', ed: 'ad',
      fd: 'cd', fr: 'fu', cu: 'lo', ft: 'cc', mc: 'lk', cw: 'ms',
      kd: 'fk', kw: 'cc', kx: 'cd', kr: 'fu', kl: 'lk', kc: 'wd',
      sd: 'ad', sg: 'op', rg: 'fu', bk: 'fk', sa: 'cc', dbl: 'cd', ls: 'lh',
      wi: 'wd', mi: 'hp', gr: 'ms', ov: 'he', qt: 'ms', mp: 'wd', mr: 'wr', mh: 'lk'
    },
    notables: [
      ['Trauma Kit', 'lk16 he25'],
      ['First Round', 'fu85 cc35'],
      ['Strafe Drive', 'ms14', 'strafe', 'Deal 35% more damage while moving at speed.'],
      ['Hollow Point', 'cd60 lo45'],
      ['Shield Capacitor', 'wd48 wr80'],
      ['Chain Reaction', 'fk60 ms8']
    ]
  },
  dark: {
    name: 'Dark Fantasy', genre: 'Action RPG', color: [246, 167, 65],
    // The original attributes, spells and named paths belong to this discipline.
    notables: [
      ['Saint of Ash', 'bd65 bs40'],
      ['Grave Thread', 'fd40 ft1'],
      ['Veil of Thorns', 'th30 bl12'],
      ['Blood Tithe', 'ls5', 'tithe', 'Sword hits against enemies below 35% life restore 6 life.'],
      ['Cathedral Guard', 'dr10 kn50'],
      ['Black Communion', 'kd60 kl5']
    ]
  },
  ink: {
    name: 'Japanese', genre: 'Soulslike', color: [255, 112, 112],
    paths: ['Lotus Spring', 'Still Mind', 'Mist Step', 'Draw Cut', 'Iron Gate', 'Last Breath'],
    travel: { mi: 'hp5', wi: 'rc2', gr: 'gr5' },
    affinities: {
      bd: 'op', bs: 'sg', bh: 'he', bu: 'hr', br: 'rd', vb: 'rl', ed: 'ad',
      fd: 'lo', fr: 'rd', cu: 'op', ft: 'sg', mc: 'rc', cw: 'ev',
      kd: 'fh', kw: 'bl', kx: 'rl', kr: 'kn', kl: 'lk', kc: 'dr',
      sd: 'ad', rg: 'sg', bk: 'op', sa: 'rc', dbl: 'rl', ls: 'lh',
      wi: 'rc', mi: 'hp', gr: 'cc', ov: 'he', mp: 'hp', mr: 'hr', mh: 'lh'
    },
    notables: [
      ['Spring Shrine', 'hr4 he30'],
      ['Broken Stance', 'sg65 op85'],
      ['Falling Maple', 'rc30 rd15'],
      ['Moonlit Draw', 'rl20', 'drawcut', 'Deal 60% more damage in the first second after a roll.'],
      ['Mountain Gate', 'bl15 kn65'],
      ['Last Petal', 'fh50 lo50']
    ]
  }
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

// Retain the authored weights of each cluster. A double-strength spell bonus
// becomes a double-strength precision or guard bonus in the other disciplines.
function translate(stats, map, table) {
  const totals = new Map();
  for (const [source, amount] of stats) {
    const key = map[source] ?? source;
    const value = amount / table[source][0] * table[key][0];
    totals.set(key, (totals.get(key) || 0) + value);
  }
  return [...totals].map(([key, value]) => [key, Math.round(value * 10) / 10]);
}

export function weave(d, order) {
  const extent = d.n.reduce((m, [x, y]) => Math.max(m, Math.hypot(x, y)), 0);
  const nodes = d.n.map(([x, y, t, r, stats, p, name, icon, k, tx], id) => {
    const band = bandAt(Math.hypot(x, y), extent), world = order[band], style = WORLDS[world];
    const local = SOCKETS.has(id);
    let note, path = d.p[p]?.n;
    if (local) {
      [name, stats, k, note] = style.notables[r];
    } else if (t === 0) {
      const key = parse(stats)[0][0];
      if (style.travel) stats = style.travel[key];
      name = style.paths?.[r] ?? { mi: 'Might', gr: 'Grace', wi: 'Will' }[key];
    } else if (t === 1 || t === 2) {
      if (style.paths) path = style.paths[r];
      if (t === 1) name = path;
    }
    let st = parse(stats).map(([key, v]) => [key, v ?? d.stat[key][0]]);
    if (!local && style.affinities && (t === 1 || t === 2)) st = translate(st, style.affinities, d.stat);
    if (t < 2 || local || (t === 2 && style.paths)) icon = d.stat[st[0][0]][2];
    return { id, x, y, t, r, st, p, name, i: icon, k, tx, band, world, local, path, note };
  });
  return { nodes, extent };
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
