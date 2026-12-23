import { clusterLayout } from './tree-clusters.js';
export const HUE = [[232, 170, 62], [158, 150, 240], [38, 156, 168], [214, 62, 40], [134, 156, 76], [152, 70, 226]], REGION = ['Bless', 'Fate', 'Shadow', 'Blade', 'Stone', 'Chaos'];
import { WORLDS, buildTrees, swapWorld, weave, bonuses, rollSeed, runOrder, worldId } from './tree-worlds.js';
export { parse } from './tree-worlds.js';
const img = u => new Promise((y, n) => { const i = new Image(); i.onload = () => y(i); i.onerror = n; i.src = u; });

export class Tree {
  constructor(game, snd, ui) { this.g = game; this.snd = snd; this.ui = ui; this.open = false; this.ready = null; this.bonus = 0; this.has = new Set([0]); this.want = [0]; this.ver = 0; }
  // the numbers alone are needed as soon as the game starts; the pictures only when the window is first opened
  load(saved = this.savedRun) {
    return this.ready ||= (async () => {
      const [d, plans] = await Promise.all(['tree/tree.json', 'tree/cluster-layouts.json'].map(async url => {
        const response = await fetch(url);
        if (!response.ok) throw Error('Could not load ' + url);
        return response.json();
      }));
      this.d = d; this.plans = plans; this.trees = buildTrees(d);
      const run = this.pendingRun ?? saved;
      this.pendingRun = null;
      this.configure(Number.isInteger(run?.seed) ? run.seed : rollSeed(), run?.order);
      this.has = new Set([0, ...this.want.filter(i => Number.isInteger(i) && this.n[i])]);
      this.prune(); this.settle();
    })();
  }
  place(catalogue) {
    const { nodes, edges, sites } = clusterLayout(this.d, catalogue, this.plans);
    this.n = nodes; this.e = edges; this.sites = sites;
    // The order of links is identical across all nine layouts, including practice.
    if (!this.adj) {
      this.adj = nodes.map(() => []);
      edges.forEach(([a, b], i) => { this.adj[a].push([b, i]); this.adj[b].push([a, i]); });
    }
  }
  configure(seed, rings) {
    const order = runOrder(seed, rings);
    this.solo = null; this.builds = {}; this.run = { seed, order }; this.onRun?.(this.run);
    const { nodes, extent } = weave(this.d, order, this.trees);
    this.place(nodes); this.extent = extent;
    this.sourceWorld = this.g.worldId;
    this.world = worldId(this.sourceWorld ?? 'dark');

  }
  startRun(seed = rollSeed(this.run?.order), rings) {
    this.has = new Set([0]); this.want = [0]; this.bonus = 0;
    if (!this.d) { this.pendingRun = { seed, order: rings }; return; }
    this.configure(seed, rings);
    this.settle();
  }
  setWorld(id) {
    this.sourceWorld = this.g.worldId = id;
    const world = worldId(id ?? 'dark');
    if (this.world === world || !this.n) return;
    this.world = world; this.applyBonuses(); this.sync?.();
  }
  applyBonuses() {
    const { sum, keys } = bonuses(this.n, this.has, this.activeWorld);
    this.sum = sum; this.keys = keys; if (!this.solo) this.g.P.apply(sum, keys);
  }
  /* ---- what is owned ---- */
  total() { if (this.solo) return 150 + this.bonus; return 3 * (this.g.level - 1) + this.bonus; }
  get points() { return this.total() - (this.has.size - 1); }
  reach(set) { const seen = new Set([0]), q = [0]; while (q.length) for (const [b] of this.adj[q.pop()]) if (set.has(b) && !seen.has(b)) { seen.add(b); q.push(b); } return seen; }
  prune() { this.has = this.reach(this.has); while (this.points < 0 && this.has.size > 1) { const a = [...this.has]; this.has.delete(a[a.length - 1]); this.has = this.reach(this.has); } }
  // how far everything is from what you own
  settle() {
    const D = this.dist = new Int16Array(this.n.length).fill(-1), F = this.from = new Int32Array(this.n.length).fill(-1), q = [...this.has]; for (const i of q) D[i] = 0; for (let h = 0; h < q.length; h++) for (const [b] of this.adj[q[h]]) if (D[b] < 0) { D[b] = D[q[h]] + 1; F[b] = q[h]; q.push(b); }
    this.applyBonuses(); this.ver++; this.sync?.(); if (!this.solo) this.onChange?.();
  }
  path(i) { const o = []; while (i >= 0 && !this.has.has(i)) { o.unshift(i); i = this.from[i]; } return o; }
  hang(i) { const s = new Set(this.has); s.delete(i); const r = this.reach(s); return [...this.has].filter(q => !r.has(q)); } // what falls with it
  take(i) {
    if (!this.n[i] || i <= 0) return;
    if (this.has.has(i)) {
      for (const q of this.hang(i)) this.has.delete(q);
    } else {
      const path = this.path(i);
      if (path.length > this.points) return;
      for (const q of path) this.has.add(q);
    }
    this.settle();
    this.snd.play('card', { g: .8 });
  }
  clear() { this.has = new Set([0]); this.settle(); }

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
    this.place(this.solo ? this.trees[this.solo].nodes : weave(this.d, this.run.order, this.trees).nodes);
    this.settle();
  }
  bind(onClose) {
    this.onClose = onClose;
    addEventListener('keydown', e => {
      if (this.open && !e.repeat && ['Escape','KeyP'].includes(e.code)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.hide();
      }
    }, true);
  }
  async show() {
    if (this.open) return;
    this.open = true;
    this.snd.book();
    try {
      await this.load();
      if (!this.open) return;
      if (!this.pane) {
        // Keep the prototype's document styles and input separate from the HUD.
        const frame = this.pane = document.createElement('iframe');
        frame.tree = this;
        frame.id = 'skill-atlas';
        frame.title = 'Skill tree and Atlas';
        frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;background:#111018;z-index:10000';
        frame.src = 'tree/atlas.html';
        document.body.append(frame);
      }
      this.pane.style.visibility = 'visible';
      this.sync?.(true);
      this.pane.contentWindow.focus();
    } catch (error) {
      this.ready = null;
      this.hide();
      console.error(error);
    }
  }
  hide() {
    if (!this.open) return;
    if (this.solo) this.viewTree(null);
    this.open = false;
    if (this.pane) this.pane.style.visibility = 'hidden';
    this.snd.book();
    this.onClose?.();
  }
}
