// tree.js: the rose window. One great wheel of stained glass; every point you spend lights a piece of it.
import { Glass } from './glass.js';
const $ = i => document.getElementById(i), TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = x => 1 - (1 - x) ** 3;
export const HUE = [[232, 170, 62], [158, 150, 240], [38, 156, 168], [214, 62, 40], [134, 156, 76], [152, 70, 226]], REGION = ['Bless', 'Fate', 'Shadow', 'Blade', 'Stone', 'Chaos'];
const SIZE = [11, 14, 25, 46, 205], C = 88, COLS = 18, rgb = (h, k, a = 1) => `rgba(${h.map(v => Math.round(Math.min(255, v * k))).join()},${a})`;
const ATTR = { mi: 'Each point of Might gives 1 life and 0.3% more sword damage.', gr: 'Each point of Grace gives 0.6% more critical hit chance and a little speed.', wi: 'Each point of Will gives 1 mana and 0.3% more damage with all elements.' };
import { WORLDS, buildTrees, swapWorld, weave, bonuses, rollSeed, runOrder, worldId } from './tree-worlds.js';
export { parse } from './tree-worlds.js';
const img = u => new Promise((y, n) => { const i = new Image(); i.onload = () => y(i); i.onerror = n; i.src = u; });

export class Tree {
  constructor(game, snd, ui) { this.g = game; this.snd = snd; this.ui = ui; this.open = false; this.ready = null; this.bonus = 0; this.has = new Set([0]); this.want = [0]; this.s = .14; this.x = this.y = 0; this.hov = -1; this.lit = []; this.anim = new Map(); this.found = new Set(); this.ptr = new Map(); this.ver = 0; this.soft = 1; }
  // the numbers alone are needed as soon as the game starts; the pictures only when the window is first opened
  load(saved = this.savedRun) {
    return this.ready ||= (async () => {
      const r = await fetch('tree/tree.json'), d = this.d = await r.json();
      this.trees = buildTrees(d); this.e = d.e; this.adj = d.n.map(() => []);
      d.e.forEach(([a, b], i) => { this.adj[a].push([b, i]); this.adj[b].push([a, i]); });
      this.pn = d.p.map(() => 0);
      for (const a of d.n) if (a[5] >= 0) this.pn[a[5]]++;
      const run = this.pendingRun ?? saved;
      this.pendingRun = null;
      this.configure(Number.isInteger(run?.seed) ? run.seed : rollSeed(), run?.order);
      this.has = new Set([0, ...this.want.filter(i => Number.isInteger(i) && this.n[i])]);
      this.prune(); this.settle();
    })();
  }
  configure(seed, rings) {
    const order = runOrder(seed, rings);
    this.solo = null; this.builds = {}; this.run = { seed, order }; this.onRun?.(this.run);
    const { nodes, extent } = weave(this.d, order, this.trees);
    this.n = nodes; this.extent = extent;
    this.sourceWorld = this.g.worldId;
    this.world = worldId(this.sourceWorld ?? 'dark');
    this.pane?.recolor(); this.legend(); this.tsig = null;
  }
  startRun(seed = rollSeed(this.run?.order), rings) {
    this.has = new Set([0]); this.want = [0]; this.bonus = 0;
    if (!this.d) { this.pendingRun = { seed, order: rings }; return; }
    this.configure(seed, rings);
    this.been = false; this.fl = null; this.zs = 0; this.hov = -1; this.anim.clear(); this.lit = [];
    this.found.clear(); $('t-find').value = ''; $('t-hits').textContent = '';
    this.settle(); this.tip(); this.wake();
  }
  setWorld(id) {
    this.sourceWorld = this.g.worldId = id;
    const world = worldId(id ?? 'dark');
    if (this.world === world || !this.n) return;
    this.world = world; this.legend(); this.applyBonuses(); this.sheet(); this.tsig = ''; this.tip(); this.wake();
  }
  applyBonuses() {
    const { sum, keys } = bonuses(this.n, this.has, this.activeWorld);
    this.sum = sum; this.keys = keys; if (!this.solo) this.g.P.apply(sum, keys);
  }
  look() { return this.arts ||= (async () => { const [ic, he, retro, ink] = await Promise.all([img('tree/icons.webp'), img('tree/hero.webp'), img('tree/retro.webp'), img('tree/ink.webp'), document.fonts?.load('800 40px Gotisch').catch(() => {})]); this.hero = he; const mk = (w, h, f) => { const k = document.createElement('canvas'); k.width = w; k.height = h; f(k.getContext('2d')); return k; }, heart = mk(1536, 1536, c => { c.translate(768, 768); c.scale(768 / 335, 768 / 335); this.heart(c); this.ring(c); }), names = mk(1024, 1536, c => { c.font = '800 200px Gotisch,serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; REGION.forEach((w, r) => { c.fillStyle = rgb(HUE[r], 1.05); c.fillText(w, 512, r * 256 + 128); }); });
    const g = new Glass($('tc'), this); g.build(ic, heart, names, this.grain(), HUE, { retro, ink }); this.pane = g; })(); }

  /* ---- what is owned ---- */
  total() { if (this.solo) return 150 + this.bonus; return 3 * (this.g.level - 1) + this.bonus; }
  get points() { return this.total() - (this.has.size - 1); }
  reach(set) { const seen = new Set([0]), q = [0]; while (q.length) for (const [b] of this.adj[q.pop()]) if (set.has(b) && !seen.has(b)) { seen.add(b); q.push(b); } return seen; }
  prune() { this.has = this.reach(this.has); while (this.points < 0 && this.has.size > 1) { const a = [...this.has]; this.has.delete(a[a.length - 1]); this.has = this.reach(this.has); } }
  // how far everything is from what you own
  settle() {
    const D = this.dist = new Int16Array(this.n.length).fill(-1), F = this.from = new Int32Array(this.n.length).fill(-1), q = [...this.has]; for (const i of q) D[i] = 0; for (let h = 0; h < q.length; h++) for (const [b] of this.adj[q[h]]) if (D[b] < 0) { D[b] = D[q[h]] + 1; F[b] = q[h]; q.push(b); }
    this.applyBonuses(); const L = this.goal = this.d.p.map(() => 0); for (const i of this.has) if (this.n[i].p >= 0) L[this.n[i].p]++; for (let i = 0; i < L.length; i++) L[i] = L[i] / this.pn[i]; if (!this.lit.length) this.lit = [...L]; this.ver++; this.sheet(); if (!this.solo) this.onChange?.();
  }
  path(i) { const o = []; while (i >= 0 && !this.has.has(i)) { o.unshift(i); i = this.from[i]; } return o; }
  hang(i) { const s = new Set(this.has); s.delete(i); const r = this.reach(s); return [...this.has].filter(q => !r.has(q)); } // what falls with it
  take(i) {
    if (i <= 0) return; if (this.has.has(i)) { const L = this.hang(i); for (const q of L) this.has.delete(q); this.snd.play('card', { g: .8, r: .8, w: .05 }); this.settle(); this.tip(); this.wake(); return; }
    const P = this.path(i), left = this.points; if (!P.length) return; if (P.length > left) { this.say(left ? `You need ${P.length} points for this. You have ${left}.` : 'You have no points left. Kill something to earn 3 more.'); this.snd.play('card', { g: .5, r: .6, w: 0 }); return; }
    $('t-say').classList.remove('on'); const now = performance.now(); P.forEach((q, j) => { this.has.add(q); this.anim.set(q, now + j * 55); const t = this.n[q].t; setTimeout(() => { if (!this.open) return; if (t === 3) this.snd.play('judge', { g: .8, w: .15, vary: 0 }); else if (t === 2) this.snd.play('mend', { g: .8, w: .1 }); else this.snd.play('card', { g: .55, r: 1.1 + j * .02, w: .02 }); }, j * 55); }); this.settle(); this.tip(); this.wake();
  }
  clear() { this.has = new Set([0]); this.anim.clear(); this.settle(); this.wake(); }

  // grain of old glass and of cut stone
  grain() { const mk = (f, n = 256) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), d = x.createImageData(n, n); for (let i = 0; i < n * n; i++) { const v = f(i % n, i / n | 0); d.data.set([v, v, v, 255], i * 4); } x.putImageData(d, 0, 0); return c; }, V = Array.from({ length: 4 }, () => Float32Array.from({ length: 4096 }, Math.random)), vn = (x, y, w, t) => { const i = x | 0, j = y | 0, f = x - i, g = y - j, s = f * f * (3 - 2 * f), q = g * g * (3 - 2 * g), h = (a, b) => V[t][(b % w) * w + a % w]; return (h(i, j) * (1 - s) + h(i + 1, j) * s) * (1 - q) + (h(i, j + 1) * (1 - s) + h(i + 1, j + 1) * s) * q; }; return mk((x, y) => 128 + (vn(x / 32, y / 8, 32, 0) - .5) * 110 + (vn(x / 8, y / 4, 64, 1) - .5) * 70 + (Math.random() - .5) * 34); }

  /* ---- drawing ---- */
  size() {
    const overview = this.min && Math.abs(this.s - this.min) < .001;
    if (innerWidth < 900 && this.W >= 900) {
      $('t-box').hidden = true; $('t-sum').setAttribute('aria-expanded', false);
    }
    const d = Math.min(2, devicePixelRatio || 1); this.W = innerWidth; this.H = innerHeight; this.dpr = d; this.res = 1; this.pane.size(this.W, this.H, d); this.min = Math.min(this.W, this.H) / 7100;
    if (overview) this.s = this.min;
    this.wake();
  }
  wake() { if (!this.open || this.raf || !this.pane) return; this.raf = requestAnimationFrame(t => { this.raf = 0; this.draw(t); }); }
  // which roads shine, which beads are ringed. Runs when something changed, not every frame
  mark(now) {
    const g = this.pane, has = this.has, A = this.anim; let busy = false; const born = i => { const t = A.get(i); if (t === undefined) return 1; const q = clamp((now - t) / 420, 0, 1); if (q >= 1) { A.delete(i); return 1; } busy = true; return Math.max(.002, q); }, B = new Map(); for (const i of has) B.set(i, born(i));
    const L = []; for (const e of this.e) if (has.has(e[0]) && has.has(e[1]) && Math.min(B.get(e[0]), B.get(e[1])) > .05) L.push(...g.curve(e)); let plan = null, drop = null; const Q = []; if (this.hov > 0) { if (has.has(this.hov)) drop = new Set(this.hang(this.hov)); else { const P = this.path(this.hov); plan = new Set(P); let a = P.length ? this.from[P[0]] : -1, o = 0; for (const b of P) { const e = this.adj[b].find(([q]) => q === a); if (e) { const E = this.e[e[1]], c = g.curve(E); if (E[0] !== a) { let u = o + c.len; for (const q of c) { const l = Math.hypot(q[2] - q[0], q[3] - q[1]); u -= l; Q.push([q[2], q[3], q[0], q[1], u]); } } else for (const q of c) Q.push([q[0], q[1], q[2], q[3], q[4] + o]); o += c.len; } a = b; } } }
    const dear = plan && plan.size > this.points; g.roads(L, Q.slice(0, 600), dear); const s = g.st.array; g.ids.forEach((i, k) => { s[k * 3] = B.get(i) || 0; s[k * 3 + 1] = (drop?.has(i) ? 3 : plan?.has(i) ? (dear ? 2 : 1) : 0) + (i === this.hov ? 4 : 0); s[k * 3 + 2] = this.found.has(i) ? 1 : 0; }); g.st.needsUpdate = true; return busy;
  }
  draw(now = performance.now()) {
    const g = this.pane, dt = Math.min(.05, (now - (this.last || now)) / 1000); this.last = now; let busy = false; const key = `${this.hov}|${this.has.size}|${this.points}|${this.found.size}|${this.ver}`; if (key !== this.was || this.anim.size) { this.was = key; if (this.mark(now)) { busy = true; } else if (this.anim.size) busy = true; }
    if (this.zs && Math.abs(Math.log(this.zs / this.s)) > .002) { const s = this.s * (this.zs / this.s) ** (1 - Math.exp(-(dt || .016) * 17)); this.hold(s, ...this.zp); busy = true; } else if (this.zs) { this.hold(this.zs, ...this.zp); this.zs = 0; }
    let ch = false; for (let i = 0; i < this.goal.length; i++) { const a = this.lit[i], b = this.goal[i]; if (a !== b) { this.lit[i] = Math.abs(a - b) < .004 ? b : a + (b - a) * (1 - Math.exp(-(dt || .016) * 7)); ch = true; } if (g.lit[i] !== this.lit[i]) { g.lit[i] = this.lit[i]; g.litT.needsUpdate = true; } } if (ch) busy = true;
    this.pace(now, busy); g.draw(this.x, this.y, this.s); if (busy) this.wake(); else this.last = 0;
  }
  // a slow machine gets a softer picture while things move, and the sharp one as soon as they stop
  pace(now, busy) {
    const v = `${this.x},${this.y},${this.s}`, go = v !== this.view, gap = now - (this.drew || 0); this.view = v; this.drew = now; if (go && gap < 500) { this.slow = gap > 27 ? (this.slow || 0) + 1 : 0; this.fast = gap < 15 ? (this.fast || 0) + 1 : 0; if (this.slow >= 3 && this.soft > .3) { this.soft *= .72; this.slow = 0; } if (this.fast > 90 && this.soft < 1) { this.soft = Math.min(1, this.soft / .8); this.fast = 0; } }
    const want = go || busy ? this.soft : 1; if (want !== this.res && (go || busy)) this.sharp(want); clearTimeout(this.rest); if (this.res < 1) this.rest = setTimeout(() => { if (this.open && this.res < 1) { this.sharp(1); this.pane.draw(this.x, this.y, this.s); } }, 150);
  }
  sharp(k) { this.res = k; this.pane.size(this.W, this.H, this.dpr * k); }
  ring(c) { c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 46px Gotisch,serif'; REGION.forEach((w, r) => { const f = r > 1 && r < 5, R = f ? 279 : 273, W = [...w].map(q => c.measureText(q).width), L = W.reduce((a, b) => a + b, 0); let u = -L / 2; [...w].forEach((q, i) => { const a = r * 60 * Math.PI / 180 + (f ? -1 : 1) * (u + W[i] / 2) / R; u += W[i]; c.save(); c.translate(Math.sin(a) * R, -Math.cos(a) * R); c.rotate(a + (f ? Math.PI : 0)); c.fillStyle = '#050303'; c.fillText(q, 2, 3); c.fillStyle = rgb(HUE[r].map(v => v * .8 + 46), 1); c.fillText(q, 0, 0); c.restore(); }); }); }
  heart(c) { const R = 205, g = c.createRadialGradient(0, -20, 10, 0, 0, R); g.addColorStop(0, '#ffcf74'); g.addColorStop(.42, '#b9582a'); g.addColorStop(1, '#2a0f0c'); c.fillStyle = '#050303'; c.beginPath(); c.arc(0, 0, R + 34, 0, TAU); c.fill(); c.save(); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip(); c.fillStyle = g; c.fillRect(-R, -R, R * 2, R * 2); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, b = (i + .5) / 24 * TAU; c.beginPath(); c.moveTo(Math.sin(a) * 40, -Math.cos(a) * 40 - 20); c.lineTo(Math.sin(a) * 320, -Math.cos(a) * 320); c.lineTo(Math.sin(b) * 320, -Math.cos(b) * 320); c.closePath(); c.fillStyle = i % 2 ? '#1c0a08b0' : '#7a1f1490'; c.fill(); c.strokeStyle = '#0a0504'; c.lineWidth = 3; c.stroke(); } const h = 392, w = h * this.hero.width / this.hero.height; c.drawImage(this.hero, -w * .66, -h * .50, w, h); c.restore(); c.strokeStyle = '#6d5332'; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, R + 24, 0, TAU); c.stroke(); c.strokeStyle = '#ffb648'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, R + 4, 0, TAU); c.stroke(); c.fillStyle = '#d3a458'; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r0 = R + 26, r1 = i % 4 ? R + 48 : R + 66, d = .026; c.beginPath(); c.moveTo(Math.sin(a - d) * r0, -Math.cos(a - d) * r0); c.lineTo(Math.sin(a) * r1, -Math.cos(a) * r1); c.lineTo(Math.sin(a + d) * r0, -Math.cos(a + d) * r0); c.fill(); } }

// A full tree is an independent practice build. Only the mixed build
  // writes to combat, the save file and the HUD.
  get order() { return this.solo ? Array(3).fill(this.solo) : this.run.order; }
  get activeWorld() { return this.solo || this.world; }
  viewTree(solo) {
    if (solo === this.solo) return;
    this.builds[this.solo || 'run'] = { has: this.has, bonus: this.bonus };
    this.solo = solo;
    const build = this.builds[solo || 'run'];
    this.has = build?.has ?? new Set([0]); this.bonus = build?.bonus ?? 0;
    this.refreshLayout();
  }
  reorder(band, id) {
    if (this.solo) this.viewTree(null);
    this.run.order = swapWorld(this.run.order, band, id);
    this.onRun?.(this.run);
    this.refreshLayout();
  }
  refreshLayout() {
    this.n = this.solo ? this.trees[this.solo].nodes : weave(this.d, this.run.order, this.trees).nodes;
    this.hov = -1; this.tsig = ''; this.anim.clear(); this.lit = []; this.fl = null;
    this.x = this.y = this.zs = 0; this.s = this.min || this.s;
    this.pane?.recolor(); this.legend(); this.settle(); this.tip();
    this.find($('t-find').value); this.wake();
  }
  legend() {
    const el = $('t-rings'), ids = Object.keys(WORLDS);
    const btn = (label, cls, action) => {
      const b = document.createElement('button');
      b.className = cls; b.innerHTML = label; b.onclick = action; return b;
    };
    const close = () => { el.classList.remove('expanded'); toggle.setAttribute('aria-expanded', 'false'); };
    const toggle = btn('Tree setup ▾', 'toggle', () => toggle.setAttribute('aria-expanded', el.classList.toggle('expanded')));
    toggle.setAttribute('aria-expanded', el.classList.contains('expanded'));
    toggle.addEventListener('click', () => { $('t-box').hidden = true; $('t-sum').setAttribute('aria-expanded', false); });
    const all = btn('All rings', 'all', () => { close(); this.hov = -1; this.tip(); this.fly(0, 0, this.min); });
    el.replaceChildren(toggle, all);
    const setup = document.createElement('div'); setup.className = 'setup'; el.append(setup);
    $('tree').dataset.style = this.solo || 'mixed';
    $('t-h').textContent = this.solo ? WORLDS[this.solo].name : 'The Rose Window';
    if (this.solo) {
      setup.append(btn('← Back to this run', 'back', () => { this.viewTree(null); close(); }));
      setup.insertAdjacentHTML('beforeend','<p>Practice build · Your run stays unchanged.</p>');
    } else {
      setup.innerHTML = '<h4>Run order</h4>';
      this.run.order.forEach((id, band) => {
        const row = document.createElement('div'), label = ['Inner', 'Middle', 'Outer'][band];
        row.className = 'ring'; row.dataset.id = id;
        row.innerHTML = '<label>' + label + '<select aria-label="' + label + ' ring">' + ids.map(key =>
          '<option value="' + key + '"' + (key === id ? ' selected' : '') + '>' + WORLDS[key].name + '</option>').join('') + '</select></label>';
        row.querySelector('select').onchange = e => this.reorder(band, e.target.value);
        const targets = this.n.filter(n => n.local && n.world === id);
        let index = 0;
        const visit = btn('◆', 'visit', () => {
          close();
          const n = targets[index++ % targets.length];
          this.hov = n.id; this.fly(n.x, n.y, Math.max(.64, this.s)); this.tip(this.W / 2, this.H / 2);
        });
        visit.title = 'Visit next ' + WORLDS[id].name + ' notable'; visit.setAttribute('aria-label', visit.title);
        row.append(visit); setup.append(row);
      });
      const hint = document.createElement('p');
      hint.textContent = 'Swap rings with the menus. ◆ finds a world notable.';
      setup.append(hint);
    }
    const heading = document.createElement('h4'); heading.textContent = 'Full trees'; setup.append(heading);
    for (const id of ids) {
      const w = WORLDS[id], b = btn('<span>' + w.name + '</span><small>' + w.genre + '</small>', 'book', () => { this.viewTree(id); close(); });
      b.dataset.id = id; b.setAttribute('aria-pressed', id === this.solo); setup.append(b);
    }
    if (this.world && WORLDS[this.world]) {
      const active = document.createElement('p'); active.textContent = 'Current world · ' + WORLDS[this.world].name;
      if (!this.solo) setup.append(active);
    }
  }

  /* ---- words ---- */
  words(k, v) { return this.d.stat[k][1].replace('#', +(Math.round(v * 10) / 10)); }
  tip(px, py) {
    const t = $('tt'), n = this.n?.[this.hov]; if (px !== undefined) this.tp = [px, py]; if (!n || !this.open) { t.hidden = true; return; } t.dataset.id = n.world; const sig = `${n.id}|${this.points}|${this.has.size}|${this.touch}`; if (sig === this.tsig && !t.hidden) return this.move(); this.tsig = sig; const own = this.has.has(n.id), d = this.dist[n.id]; let h = `<h3>${n.t === 4 ? 'The Blessed' : n.name}</h3>`; if (n.t !== 4) {
      const w = WORLDS[n.world], active = n.world === this.activeWorld;
      h += '<em style="color:' + rgb(w.color, 1.1) + '">' + w.name + (n.local ? ' only · ' + (active ? 'Active here' : 'Dormant here') : ' · All worlds') + '</em>';
      if (n.local) h += '<em>World notable</em>';
      else if (n.t === 3) h += '<em>Keystone</em>';
      else if (n.t === 2) h += '<em>' + n.path + '</em>';
    } if (n.t === 4) h += '<p>Choose a path from the centre. Diamond nodes work only in their own world. Death shuffles the rings and refunds your earned points.</p>'; if (n.tx) h += `<p class="up">${n.tx[0]}</p>` + n.tx.slice(1).map((q, i, A) => `<p class="${i === A.length - 1 && n.k !== 'lottery' ? 'dn' : 'up'}">${q}</p>`).join(''); else for (const [k, v] of n.st) h += `<p class="up">${this.words(k, v)}</p>`; if (n.note) h += `<p class="up">${n.note}</p>`; if (n.t === 0 && ATTR[n.st[0][0]]) h += `<p>${ATTR[n.st[0][0]]}</p>`;
    if (n.t !== 4) { const L = own ? this.hang(n.id).length : 0, tap = this.touch ? 'Tap again' : 'Click'; h += `<small>${own ? `${tap} to take back ${L === 1 ? 'this point' : L + ' points'}` : d > this.points ? `${d} ${d === 1 ? 'point' : 'points'} away. You have ${this.points}` : `${tap} to take it for ${d} ${d === 1 ? 'point' : 'points'}`}</small>`; }
    t.innerHTML = h; t.hidden = false; this.tw = t.offsetWidth; this.th = t.offsetHeight; this.move();
  }
  move() {
    const [x, y] = this.tp || [0, 0], w = this.tw, h = this.th;
    const gap = this.n[this.hov]?.local ? Math.max(28, 58 * this.s) : 22;
    const above = y > this.H / 2;
    let left = x + gap + w + 8 > this.W ? x - gap - w : x + gap, top = y - h / 2;
    if (left < 8 || left + w > this.W - 8) {
      left = x - w / 2; top = above ? y - gap - h : y + gap;
    }
    $('tt').style.transform = 'translate(' + clamp(left, 8, Math.max(8, this.W - w - 8)) + 'px,' + clamp(top, 8, Math.max(8, this.H - h - 8)) + 'px)';
  }
  sheet() { const S = this.sum, o = []; $('t-n').textContent = this.points; $('t-w').textContent = this.solo ? 'practice points' : this.points === 1 ? 'point to spend' : 'points to spend'; $('t-used').textContent = `${this.has.size - 1} spent`; for (const k in this.d.stat) if (S[k]) o.push(`<li>${this.words(k, S[k])}</li>`); const K = this.n.filter(n => (n.k || n.local) && this.has.has(n.id)).map(n => {
      const status = !n.local ? '' : '<small>' + WORLDS[n.world].name + ' · ' + (n.world === this.activeWorld ? 'Active' : 'Dormant') + '</small>';
      return '<li class="k">' + n.name + status + '</li>';
    }); $('t-list').innerHTML = o.length || K.length ? K.join('') + o.join('') : '<li>Nothing yet. Pick a road out of the centre.</li>'; $('t-clear').disabled = this.has.size < 2; }
  say(w) { const e = $('t-say'); e.textContent = w; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
  find(q) { this.found.clear(); q = q.trim().toLowerCase(); if (q.length > 1) for (const n of this.n) if (n.t < 4) { const w = (WORLDS[n.world].name + ' ' + WORLDS[n.world].genre + (n.local ? ' world notable ' : ' ') + (n.note || '') + ' ' + n.name + ' ' + (n.tx || []).join(' ') + ' ' + n.st.map(([k, v]) => this.words(k, v)).join(' ') + ' ' + (n.t === 3 ? 'keystone' : '')).toLowerCase(); if (w.includes(q)) this.found.add(n.id); } $('t-hits').textContent = q.length > 1 ? `${this.found.size} found` : ''; this.fi = -1; this.ver++; this.wake(); }
  next() { const L = [...this.found].sort((a, b) => Number(this.n[b].local) - Number(this.n[a].local) || this.n[b].t - this.n[a].t || this.dist[a] - this.dist[b]); if (!L.length) return; this.fi = (this.fi + 1) % L.length; const n = this.n[L[this.fi]]; this.hov = n.id; this.fly(n.x, n.y, Math.max(this.s, .55)); this.tip(this.W / 2, this.H / 2); }
  fly(x, y, s) { this.zs = 0; const a = [this.x, this.y, this.s], t0 = performance.now(), T = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 480; const id = this.fl = {}; const f = t => { if (this.fl !== id || !this.open) return; const k = clamp((t - t0) / T, 0, 1), q = k * k * (3 - 2 * k); this.x = a[0] + (x - a[0]) * q; this.y = a[1] + (y - a[1]) * q; this.s = a[2] * (s / a[2]) ** q; this.wake(); if (k < 1) requestAnimationFrame(f); }; f(t0); }
  hold(s, px, py) { const wx = this.x + (px - this.W / 2) / this.s, wy = this.y + (py - this.H / 2) / this.s; this.x = wx - (px - this.W / 2) / s; this.y = wy - (py - this.H / 2) / s; this.s = s; this.keep(); }
  zoom(k, px = this.W / 2, py = this.H / 2, now) { this.fl = null; const s = clamp((this.zs || this.s) * k, this.min, 1.7); if (now) { this.zs = 0; this.hold(s, px, py); } else { this.zs = s; this.zp = [px, py]; } this.wake(); }
  keep() { const L = 3150; this.x = clamp(this.x, -L, L); this.y = clamp(this.y, -L, L); }
  at(px, py) { const x = this.x + (px - this.W / 2) / this.s, y = this.y + (py - this.H / 2) / this.s; let b = -1, m = 1e9; for (const n of this.n) { const d = Math.hypot(n.x - x, n.y - y) - (n.local ? 39 : SIZE[n.t]) - 4 - (this.touch ? 10 : 3) / this.s; if (d < 0 && d + (n.t < 2 ? 0 : -8) < m) { m = d; b = n.id; } } return b; }

  /* ---- hands ---- */
  bind(onClose) {
    const c = $('tc'), P = this.ptr; this.onClose = onClose; let moved = 0, gap = 0; addEventListener('resize', () => { if (this.open) this.size(); });
    c.addEventListener('pointerdown', e => { this.touch = e.pointerType === 'touch'; try { c.setPointerCapture(e.pointerId); } catch { /* a made-up pointer */ } P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) moved = 0; this.fl = null; this.zs = 0; const A = [...P.values()]; if (A.length === 2) gap = Math.hypot(A[0][0] - A[1][0], A[0][1] - A[1][1]); });
    c.addEventListener('pointermove', e => { const o = P.get(e.pointerId); if (!o) { if (e.pointerType === 'touch') return; this.touch = false; const h = this.at(e.clientX, e.clientY); if (h !== this.hov) { this.hov = h; if (h > 0) this.snd.play('card', { g: .22, w: 0 }); c.style.cursor = h > 0 ? 'pointer' : ''; this.wake(); } this.tip(e.clientX, e.clientY); return; }
      const dx = e.clientX - o[0], dy = e.clientY - o[1]; moved += Math.hypot(dx, dy); P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 2) { const A = [...P.values()], g = Math.hypot(A[0][0] - A[1][0], A[0][1] - A[1][1]); this.zoom(g / (gap || g), (A[0][0] + A[1][0]) / 2, (A[0][1] + A[1][1]) / 2, true); gap = g; this.x -= dx / 2 / this.s; this.y -= dy / 2 / this.s; } else if (moved > 5) { this.x -= dx / this.s; this.y -= dy / this.s; $('tt').hidden = true; } this.keep(); this.wake(); });
    const up = e => { if (!P.delete(e.pointerId) || e.type === 'pointercancel' || moved > 6 || e.button > 0) return; const h = this.at(e.clientX, e.clientY), same = h === this.hov; this.hov = h; if (h === 0) this.fly(0, 0, Math.min(this.W, this.H) / 1300); else if (h > 0 && (!this.touch || same)) this.take(h); this.tip(e.clientX, e.clientY); this.wake(); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('pointerleave', e => { if (!P.size && e.pointerType !== 'touch') { this.hov = -1; this.tip(); this.wake(); } }); c.addEventListener('contextmenu', e => e.preventDefault());
    c.addEventListener('wheel', e => { e.preventDefault(); this.zoom(Math.exp(-clamp(e.deltaY * (e.deltaMode ? 30 : 1), -120, 120) * .0022), e.clientX, e.clientY); this.tip(e.clientX, e.clientY); }, { passive: false });
    $('t-find').addEventListener('input', e => this.find(e.target.value)); $('t-find').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') this.next(); if (e.key === 'Escape') { if (e.target.value) { e.target.value = ''; this.find(''); } else this.hide(); } });
    $('t-close').onclick = () => this.hide(); $('t-clear').onclick = e => { const b = e.currentTarget; if (b.dataset.sure) { delete b.dataset.sure; b.textContent = 'Take all back'; this.clear(); this.snd.play('card', { r: .7 }); } else { b.dataset.sure = 1; b.textContent = 'Sure? All of them'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'Take all back'; }, 2600); } }; $('t-gift').onclick = () => { this.bonus += 100; this.sheet(); this.tip(); if (!this.solo) this.onChange?.(); this.snd.play('mend', { g: .7 }); this.wake(); };
    $('t-sum').onclick = e => { $('t-rings').classList.remove('expanded'); $('t-rings').querySelector('.toggle')?.setAttribute('aria-expanded', 'false'); const b = $('t-box'); b.hidden = !b.hidden; e.currentTarget.setAttribute('aria-expanded', !b.hidden); }; $('t-in').onclick = () => this.zoom(1.5); $('t-out').onclick = () => this.zoom(1 / 1.5);
    addEventListener('keydown', e => { if (!this.open || e.target.tagName === 'SELECT') return; if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); e.stopPropagation(); this.hide(); return; } const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] }[e.code]; if (m) { e.preventDefault(); this.x += m[0] * 90 / this.s; this.y += m[1] * 90 / this.s; this.keep(); this.wake(); } if (e.key === '+' || e.key === '=') this.zoom(1.25); if (e.key === '-') this.zoom(.8); }, true);
  }
  async show() { if (this.open) return; this.open = true; $('tree').hidden = false; document.body.classList.add('glass'); this.snd.book(); $('t-wait').hidden = !!this.pane; try { await this.load(); await this.look(); } catch { this.say('The tree could not load. Close it and try again.'); this.arts = null; return; } $('t-wait').hidden = true; if (!this.open) return; this.size(); if (!this.been) { this.been = true; this.x = this.y = 0; this.s = this.min; this.s0 = this.s; } if (innerWidth < 900) { $('t-box').hidden = true; $('t-sum').setAttribute('aria-expanded', false); } this.sheet(); this.was = ''; this.draw(); $('t-close').focus({ preventScroll: true }); }
  hide() { if (!this.open) return; if (this.solo) this.viewTree(null); this.open = false; this.fl = null; this.hov = -1; this.zs = 0; this.ptr.clear(); this.lit = [...(this.goal || [])]; this.anim.clear(); $('tt').hidden = true; $('tree').hidden = true; document.body.classList.remove('glass'); this.snd.book(); this.onClose?.(); }
}
