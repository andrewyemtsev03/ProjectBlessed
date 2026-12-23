// node --test tools/tests/tree-clusters.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { clusterLayout as layout } from '../../game/js/tree-clusters.js';
import { buildTrees, weave, runOrder } from '../../game/js/tree-worlds.js';

const load = file => JSON.parse(readFileSync(new URL('../../game/tree/'+file,import.meta.url)));
const data = load('tree.json'), plans = load('cluster-layouts.json'), trees = buildTrees(data);
const ORDERS = Array.from({length:6},(_,i)=>runOrder(i));
const clusters = data.p.map((_,p)=>({ ids:trees.dark.nodes.filter(n=>n.p===p).map(n=>n.id) }));
const errors=new Set(),orig=new Set(data.e.map(([a,b])=>a+':'+b));
const reference = layout(data,weave(data,ORDERS[0],trees).nodes,plans);
const expectedEdges = reference.edges.map(([a,b]) => [a,b]);

test('Every cluster is entered from a road closer to the origin', () => {
  const entrances = new Set();
  for (const [a,b] of reference.edges) {
    const left = reference.nodes[a], right = reference.nodes[b];
    if (left.p === right.p) continue;
    const [road, skill] = left.t === 0 ? [left, right] : [right, left];
    assert.equal(road.t, 0);
    const cluster = data.p[skill.p];
    assert(Math.hypot(road.x,road.y) < Math.hypot(cluster.x,cluster.y), cluster.n);
    entrances.add(skill.p);
  }
  assert.equal(entrances.size, data.p.length);
});

let expected;
function check(order){
 errors.clear();
 const base=weave(data,order,trees).nodes;
 const {nodes,edges,sites}=layout(data,base,plans);
 assert.deepEqual(edges.map(([a,b])=>[a,b]), expectedEdges);
 const links=nodes.map(()=>[]),g=new Set();
 const rad=n=>n.local?36:[11,14,25,46,205][n.t];
 const segs=[];
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const s=(u,v,p)=>(v.x-u.x)*(p.y-u.y)-(v.y-u.y)*(p.x-u.x);
 const crossing=(u,v,a,b)=>s(u,v,a)*s(u,v,b)<-.001&&s(a,b,u)*s(a,b,v)<-.001;
 function dist(pt,a,b){
  const x=b.x-a.x,y=b.y-a.y;
  const q=Math.min(1,Math.max(0,((pt.x-a.x)*x+(pt.y-a.y)*y)/(x*x+y*y)));
  return Math.hypot(pt.x-a.x-q*x,pt.y-a.y-q*y)
 }
 for(const [a,b,k,via] of edges){
  assert(a!==b&&!g.has(a+':'+b)&&!g.has(b+':'+a));
  g.add(a+':'+b);links[a].push(b);links[b].push(a);
  const u=nodes[a],v=nodes[b],arr=[u];
  if(k){
   const dx=v.x-u.x,dy=v.y-u.y;
   for(let j=1;j<12;j++){
    const t=j/12,q=2*t*(1-t)*k;
    arr.push({x:u.x+dx*t+dy*q,y:u.y+dy*t-dx*q});
   }
  }
  if(via)for(const [x,y] of via)arr.push({x,y});arr.push(v);
  for(let j=1;j<arr.length;j++){
   const [m,n]=[arr[j-1],arr[j]];
   segs.push({m,n,a,b,change:!!(u.motif||v.motif||!orig.has(a+':'+b)),name:(u.motif||u.p>=0?u:v).p+' '+(u.motif||v.motif||'plain')+' '+a+'-'+b,minX:Math.min(m.x,n.x),maxX:Math.max(m.x,n.x),minY:Math.min(m.y,n.y),maxY:Math.max(m.y,n.y)});
  }
 }
 assert.equal(nodes.length,2247);
 const reached=new Set([0]),D=[0];
 for(const id of reached)for(const n of links[id])if(!reached.has(n)){D[n]=D[id]+1;reached.add(n)}
 assert.equal(reached.size,nodes.length);if(expected)assert.deepEqual(D,expected);expected=D;
 for(const [p,site] of sites){
  const plan=plans[p];assert.deepEqual(new Set(site.members),new Set(clusters[p].ids));
  assert.equal(site.world,order[site.band]);
  assert(site.name && site.polys[0].length>=site.members.length-1);
  assert(site.members.every(i=>nodes[i].st===base[i].st && nodes[i].world===site.world));
  for(const [a,b] of plan.edges)if(nodes[b].t===0)assert(Math.hypot(nodes[b].x,nodes[b].y)<Math.hypot(site.x,site.y),'outer entry '+p);
 }
 const tip=plans[94].ids[0];assert.deepEqual(links[tip].filter(i=>nodes[i].t===0),[28]);assert(!links[60].some(i=>nodes[i].p===94));
 if(nodes[tip].world==='ink')assert.equal(nodes[tip].y,Math.min(...sites.get(94).members.map(j=>nodes[j].y)));
 for(const n of nodes)if(n.motif){
  assert.equal(n.band,Math.min(2,Math.floor(Math.hypot(n.x,n.y)*3/trees.dark.extent)));
  for(const m of nodes)if(m.id!==n.id&&Math.abs(n.x-m.x)<240&&distance(m,n)<rad(n)+rad(m)+2)errors.add('overlap '+n.p+' '+n.id+' '+m.id+' '+n.world);
 }
 segs.sort((a,b)=>a.minX-b.minX);
 for(const [i,line] of segs.entries()){
  const {m,n,a,b,change,name,minX,maxX,minY,maxY}=line;
  for(let j=i+1;j<segs.length;j++){
   const t=segs[j];if(t.minX>maxX)break;
   if((!t.change&&!change)||t.minY>maxY||t.maxY<minY)continue;
   if(crossing(m,n,t.m,t.n))errors.add('cross '+name+' '+t.name);
  }
  for(const r of nodes){
   if((!change&&!r.motif)||r.id===a||r.id===b)continue;
   const d=rad(r)+1;
   if(r.x<minX-d||r.x>maxX+d||r.y<minY-d||r.y>maxY+d)continue;
   if(dist(r,m,n)<d)errors.add('grazing '+name+' '+r.id+' '+r.world);
  }
 }
 assert.equal(sites.size,91);
 assert.equal(D[tip],6);
 assert.equal(D[plans[94].focus],11);
 assert.deepEqual([...errors], []);
}
for (const order of [...ORDERS,...Object.keys(trees).map(w=>[w,w,w])]) {
  test('Reachability, costs and clear sightlines for '+order.join(' / '),()=>check(order));
}
