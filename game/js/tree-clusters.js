// Skill IDs, stats and band membership come from the catalogues. Every world uses
// the same logical edges. A bend in the drawing never creates an extra skill.
export function clusterLayout(raw, catalogue, plans) {
  const nodes = catalogue.slice(), edges = [], sites = new Map();
  for (const edge of raw.e) {
    const [a,b] = edge, left = catalogue[a].p, right = catalogue[b].p;
    const plan = plans[left] || plans[right];
    if (!plan || (plan.connection && left === right)) edges.push(edge);
  }
  for (const [key,plan] of Object.entries(plans)) {
    if (plan.connection) {
      edges.push([...plan.connection,0]);
      continue;
    }
    const p = Number(key), {x,y} = raw.p[p];
    const {ids,focus,count,forms} = plan, {world,band} = catalogue[focus];
    const {name,pts,via} = forms[world], contour = [];
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i], [x,y] = pts[i];
      nodes[id] = {...catalogue[id],x,y,motif:name};
      if (i < count) contour.push(pts[i], ...via[i]);
    }
    for (let i = 0; i < plan.edges.length; i++) {
      const [a,b] = plan.edges[i];
      edges.push([a,b,0,via[i]]);
    }
    sites.set(p, {p,x,y,world,band,name,focus,members:ids,polys:[contour]});
  }
  return {nodes,edges,sites};
}
