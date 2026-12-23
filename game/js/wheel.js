// Broken Wheel combat study. Use starting local XZ coordinates for the whole clip.
// Each hit has an id so the caller can limit damage to once per pass per victim.
export function wheelPath(spec, u, pass = 0) {
  const { curvature: k, distance } = spec.charge;
  const a = k * distance, b = a * u;
  return pass ? [(Math.cos(b) - Math.cos(a)) / k, (Math.sin(a) - Math.sin(b)) / k]
              : [(1 - Math.cos(b)) / k, Math.sin(b) / k];
}

export function wheelHit(spec, clip, from, to, x, z, radius = 0) {
  // Sweep the rim contact between ticks, including the first and last contact.
  const overlap = ([a, b]) => from < b && to >= a;
  const touches = ([ax, az], [bx, bz], width) => {
    const dx = bx - ax, dz = bz - az;
    const f = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(x - ax - f * dx, z - az - f * dz) <= width + radius;
  };
  if (clip.slam && overlap(clip.slam) && Math.hypot(x, z) <= clip.radius + radius) return 'slam';
  if (clip.thrust && overlap(clip.thrust) && touches(clip.start, clip.end, clip.halfWidth)) return 'spoke';
  for (const [pass, range] of (clip.charges || []).entries()) {
    if (!overlap(range)) continue;
    const [a, b] = range;
    const progress = t => {
      const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
      return u * u * (1.9 - .9 * u);
    };
    const start = progress(from), end = progress(to);
    const steps = Math.max(1, Math.ceil((end - start) * 20));
    let p = wheelPath(spec, start, pass);
    for (let i = 1; i <= steps; ++i) {
      const q = wheelPath(spec, start + (end - start) * i / steps, pass);
      if (touches(p, q, spec.charge.halfWidth)) return 'rim-' + pass;
      p = q;
    }
  }
  return null;
}
