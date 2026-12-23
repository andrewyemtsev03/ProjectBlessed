// Run from the repository root with node --test tools/tests/tree-worlds.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bonuses, runOrder, weave, WORLDS, buildTrees, swapWorld } from '../../game/js/tree-worlds.js';
import { Passives } from '../../game/js/passives.js';

const graph = JSON.parse(readFileSync(new URL('../../game/tree/tree.json', import.meta.url)));
const ids = Object.keys(WORLDS);
const orders = Array.from({ length: 6 }, (_, i) => runOrder(i));

test('each complete tree has its own skills and the same playable geometry', () => {
  const trees = buildTrees(graph);
  const names = new Set();
  for (const id of ids) {
    const { nodes, edges } = trees[id];
    assert.equal(nodes.length, graph.n.length);
    assert.equal(edges, graph.e);
    assert.equal(nodes.filter(n => n.t === 3).length, 24);
    for (const node of nodes) {
      assert.equal(node.world, id);
      assert.deepEqual([node.x, node.y, node.t], graph.n[node.id].slice(0, 3));
      assert.ok(node.id === 0 || node.k || node.st.length);
      assert.ok(node.name && !node.name.includes('undefined'));
      if (node.local) names.add(node.name);
    }
  }
  assert.equal(names.size, 54);
  for (const order of orders) {
    const merged = weave(graph, order, trees).nodes;
    for (const n of merged) assert.equal(n, trees[order[n.band]].nodes[n.id]);
  }
});

test('each order control swaps with the selected world without changing the seed defaults', () => {
  for (const order of orders) {
    const original = [...order];
    for (const band of [0, 1, 2]) for (const id of ids) {
      const swapped = swapWorld(order, band, id);
      assert.equal(swapped[band], id);
      assert.equal(swapped[order.indexOf(id)], order[band]);
      assert.equal(new Set(swapped).size, 3);
      assert.deepEqual(order, original);
    }
  }
});

test('all six deterministic orders preserve the same graph and radial thirds', () => {
  assert.equal(new Set(orders.map(o => o.join())).size, 6);
  for (const [seed, order] of orders.entries()) {
    assert.deepEqual(runOrder(seed), order);
    const { nodes, extent } = weave(graph, order);
    assert.equal(nodes.length, graph.n.length);
    for (const n of nodes) {
      assert.deepEqual([n.x, n.y, n.t, n.r], graph.n[n.id].slice(0, 4));
      const r = Math.hypot(n.x, n.y) / extent;
      assert.equal(n.world, order[r < 1 / 3 ? 0 : r < 2 / 3 ? 1 : 2]);
      assert.ok(n.name && n.st.every(([k, v]) => graph.stat[k] && Number.isFinite(v) && v > 0));
    }
    const local = nodes.filter(n => n.local);
    assert.equal(local.length, 18);
    for (const world of ids) {
      const chosen = local.filter(n => n.world === world);
      assert.equal(new Set(chosen.map(n => n.r)).size, 6);
      assert.ok(chosen.every(n => n.t === 2));
    }
  }
});

test('world order takes precedence and ignores unrelated rings', () => {
  const rings = ['sanctuary', { worldId: 'japanese' }, 'retro', 'cosmic', 'dark-fantasy'];
  assert.deepEqual(runOrder(0, rings), ['ink', 'retro', 'dark']);
  assert.deepEqual(runOrder(0, ['ink', 'ink', 'dark']), runOrder(0));
  assert.deepEqual(runOrder(0), ['retro', 'dark', 'ink']);
});

test('travelling keeps universal nodes and deactivates foreign notables', () => {
  for (const order of orders) {
    const { nodes } = weave(graph, order);
    const shared = nodes.filter(n => !n.local).map(n => n.id);
    const base = bonuses(nodes, shared, 'sanctuary');
    const all = nodes.map(n => n.id);
    assert.deepEqual(bonuses(nodes, all, 'sanctuary'), base);
    for (const world of ids) {
      assert.deepEqual(bonuses(nodes, shared, world), base);
      for (const n of nodes.filter(n => n.local)) {
        const active = bonuses(nodes, [n.id], world);
        assert.deepEqual(active.sum, n.world === world ? Object.fromEntries(n.st) : {});
        assert.deepEqual(active.keys, n.world === world && n.k ? { [n.k]: true } : {});
      }
    }
  }
});

test('conditional notables use combat state and switch off outside their world', () => {
  const { nodes } = weave(graph, runOrder(0));
  const owned = nodes.filter(n => n.note).map(n => n.id);
  const g = { hp: 50, maxHp: 100, mana: 100, maxMana: 100, vel: [4, 0], sw: { dir: 1 } };
  g.gear = { hit: () => ({ power: 1 }), critical: () => 0, afterDodge: () => 0 };
  const p = new Passives(g);
  const enter = id => { const { sum, keys } = bonuses(nodes, owned, id); p.apply(sum, keys); };
  enter('retro'); assert.equal(p.inc({ hp: 90, max: 100 }), 35);
  g.vel = [0, 0]; assert.equal(p.v('ad'), 0);
  enter('ink'); p.roll = 3; assert.equal(p.inc({ hp: 90, max: 100 }), 80);
  p.roll = 2; assert.equal(p.v('ad'), 0);
  enter('dark'); p.sword({ hp: 30, max: 100 }); assert.equal(g.hp, 56);
  enter('sanctuary');
  const health = g.hp;
  p.sword({ hp: 30, max: 100 }); assert.equal(g.hp, health);
  assert.deepEqual(p.k, {});
});
