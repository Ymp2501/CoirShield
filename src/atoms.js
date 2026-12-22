// The magnified view: ball-and-stick models of what happens on the surface of each layer.
// Drawn on a 2D canvas with real perspective and depth sorting. A model, not to scale.
// createAtoms(canvas, scene) -> controller; set u (0..1) to move through the reaction.

const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const sm = (u, a, b) => { const t = clamp((u - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hexMix = (a, b, t) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(mix(v, B[i], t)).toString(16).padStart(2, '0')).join(''); };

// Colours follow the usual model-kit convention where there is one (oxygen red, hydrogen white, carbon dark).
export const COLOURS = {
  O: '#c8463a', H: '#efeae0', C: '#4b524f', Si: '#b7ab97',
  Fe2: '#8fae92', Fe3: '#b9652a', As3: '#d8b84a', As5: '#e39a1c',
  Mn4: '#7a6698', Mn2: '#dba6b5', Pb: '#7288a6', Ca: '#a9c4b4', e: '#fff3b0',
};
const R = { O: 0.6, H: 0.34, C: 0.55, Si: 0.62, Fe2: 0.86, Fe3: 0.82, As3: 0.84, As5: 0.8, Mn4: 0.74, Mn2: 0.86, Pb: 1.12, Ca: 0.92 };

/* ---------------------------------------------------------------- spheres */
const balls = new Map();
function ball(col) {
  let c = balls.get(col);
  if (c) return c;
  if (balls.size > 160) balls.clear();
  const S = 160, h = S / 2, [r, g, b] = rgb(col);
  c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d'), shade = (k, a = 1) => `rgba(${[r, g, b].map((v) => Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k)).join()},${a})`;
  x.beginPath(); x.arc(h, h, h - 1.5, 0, TAU); x.clip();
  let q = x.createRadialGradient(h * 0.68, h * 0.58, h * 0.05, h * 0.92, h * 0.9, h * 1.12);
  q.addColorStop(0, shade(1.42)); q.addColorStop(0.32, shade(1.06)); q.addColorStop(0.7, shade(0.62)); q.addColorStop(1, shade(0.24));
  x.fillStyle = q; x.fillRect(0, 0, S, S);
  q = x.createRadialGradient(h * 0.78, h * 0.76, h * 0.86, h * 0.86, h * 0.84, h * 1.24); // cool light wrapping round from behind
  q.addColorStop(0, 'rgba(190,225,215,0)'); q.addColorStop(1, 'rgba(190,225,215,0.4)');
  x.globalCompositeOperation = 'lighter'; x.fillStyle = q; x.fillRect(0, 0, S, S);
  q = x.createRadialGradient(h * 0.62, h * 0.5, 0, h * 0.62, h * 0.5, h * 0.36);
  q.addColorStop(0, 'rgba(255,255,255,0.85)'); q.addColorStop(0.35, 'rgba(255,255,255,0.28)'); q.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = q; x.fillRect(0, 0, S, S);
  balls.set(col, c);
  return c;
}

/* ----------------------------------------------------------------- scenes */
// A scene adds atoms and bonds for a moment u. Units are roughly atom radii; y is up, z towards you.
const seeded = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const drift = (() => { const r = seeded(77); return Array.from({ length: 26 }, () => ({ x: (r() - 0.5) * 15, y: (r() - 0.32) * 11, z: -2.5 - r() * 7, a: r() * TAU, b: r() * TAU, s: 0.4 + r() })); })();

function water(S, p, a, alpha = 1, k = 1) {
  const o = S.atom('O', p, { alpha, k });
  for (const e of [-0.91, 0.91]) { const h = S.atom('H', [p[0] + Math.sin(a + e) * 0.72 * k, p[1] - Math.cos(a + e) * 0.72 * k, p[2] + 0.12], { alpha, k }); S.bond(o, h, { alpha, w: 0.2 * k }); }
  return o;
}
function bulk(S) { // the water everything is swimming in
  for (const d of drift) water(S, [d.x + Math.sin(S.t * 0.13 * d.s + d.a) * 0.7, d.y + Math.sin(S.t * 0.17 * d.s + d.b) * 0.6, d.z], d.a + S.t * 0.12 * d.s, 0.3, 0.9);
}
const dirTo = (d, l) => { const m = Math.hypot(...d); return d.map((v) => (v / m) * l); };

const SCENES = {
  /* Fe2+ meets oxygen, becomes Fe3+, and comes out of the water as rust on the grain. */
  iron(S, u) {
    bulk(S);
    const top = -2.55, site = [[-0.62, top + 0.1, 0.75], [0.98, top + 0.05, 0.9]];
    for (let i = -5; i <= 5; i++) for (let k = 0; k < 3; k++) {
      const x = i * 1.28 + (k & 1) * 0.64, z = 0.7 - k * 1.35, w = Math.sin(i * 1.7 + k) * 0.13;
      S.atom((i + k) & 1 ? 'O' : 'Fe3', [x, top - 0.75 + w, z], { k: 0.98 });
      S.atom((i + k) & 1 ? 'Si' : 'O', [x + 0.5, top - 1.95 + w, z - 0.2]);
      S.atom((i + k) & 1 ? 'O' : 'Si', [x, top - 3.1, z - 0.1]);
    }
    const sites = site.map((q) => S.atom('O', q));
    const inn = sm(u, 0, 0.3), down = sm(u, 0.68, 0.9), ox = sm(u, 0.49, 0.57);
    const bob = Math.sin(S.t * 0.9) * 0.1 * (1 - down);
    const p = mix3(mix3([-5.6, 4.4, 0.6], [-0.5, 1.05, 0.8], inn), [0.18, top + 1.35, 0.95], down); p[1] += bob;
    const fe = S.atom(null, p, { col: hexMix(COLOURS.Fe2, COLOURS.Fe3, ox), r: mix(R.Fe2, R.Fe3, ox), label: ox < 0.5 ? 'Fe²⁺' : 'Fe³⁺' });
    // six waters round the dissolved ion: three leave, three stay as OH
    const spin = Math.sin(S.t * 0.3) * 0.35, dirs = [330, 210, 90, 270, 30, 150].map((a, i) => [Math.cos(a * TAU / 360) * 0.86, Math.sin(a * TAU / 360) * 0.86, i < 3 ? 0.5 : -0.55]), end = [[1, 0.25, 0.3], [-1, 0.35, 0.2], [0.05, 1, 0.35]];
    dirs.forEach((d, i) => {
      const keep = i < 3, go = keep ? 0 : sm(u, 0.5, 0.68), c = Math.cos(spin * (1 - down)), s = Math.sin(spin * (1 - down)), e0 = [d[0] * c - d[1] * s, d[0] * s + d[1] * c, d[2]], v = dirTo(keep ? mix3(e0, end[i], down) : e0, 1.62 + go * 3.4), q = [p[0] + v[0], p[1] + v[1], p[2] + v[2]];
      if (go > 0.98) return;
      const o = S.atom('O', q, { alpha: 1 - go }); if (go < 0.4) S.bond(fe, o, { alpha: 1 - go * 2.5, w: 0.17 });
      const lose = keep ? sm(u, 0.56, 0.72) : 0, a = Math.atan2(v[1], v[0]);
      for (const [j, e] of [[0, -0.8], [1, 0.8]]) { const off = j && lose ? lose * 2.6 : 0, al = (1 - go) * (j ? 1 - lose : 1); if (al < 0.03) continue; const h = S.atom('H', [q[0] + Math.cos(a + e) * (0.72 + off), q[1] + Math.sin(a + e) * (0.72 + off), q[2] + 0.2 + off * 0.3], { alpha: al }); if (off < 0.5) S.bond(o, h, { alpha: al, w: 0.18 }); }
    });
    // dissolved oxygen comes in, takes an electron, leaves
    const oi = sm(u, 0.2, 0.42), oo = sm(u, 0.6, 0.8), g = mix3(mix3([6, 4.6, 0.4], [2.75, 1.75, 1.1], oi), [6.4, 3.2, 0], oo);
    if (oo < 0.99) { const al = 1 - oo, a = S.atom('O', [g[0] - 0.42, g[1] + 0.3, g[2]], { alpha: al, k: 1.08, label: 'O₂', at: [0.95, 0.75] }), b = S.atom('O', [g[0] + 0.42, g[1] - 0.3, g[2]], { alpha: al, k: 1.08 }); S.bond(a, b, { alpha: al, w: 0.42 }); }
    S.electron(p, g, sm(u, 0.43, 0.55));
    if (down > 0.85) sites.forEach((o) => S.bond(o, fe, { alpha: (down - 0.85) / 0.15 }));
    S.ground('Iron coating on the grain');
  },

  /* As(III) lands on MnO2, gives up two electrons, and the As(V) locks on to iron next door. */
  arsenic(S, u) {
    bulk(S);
    const top = -2.7;
    for (let i = -5; i <= 5; i++) for (let k = 0; k < 3; k++) {
      const x = i * 1.3 + (k & 1) * 0.65 - 0.1, z = 0.7 - k * 1.35, left = x < 0.15, w = Math.sin(i * 2.1 + k) * 0.08;
      if (left) { if (!(i === -2 && k === 0)) S.atom('Mn4', [x, top - 0.7 + w, z]); S.atom('O', [x + 0.6, top - 0.25 + w, z - 0.6]); } else { S.atom('Fe3', [x + 0.25, top - 0.7 + w, z]); S.atom('O', [x + 0.9, top - 0.35 + w, z - 0.6]); }
      S.atom((i + k) & 1 ? 'O' : left ? 'Mn4' : 'Fe3', [x + 0.3, top - 1.95, z - 0.1]); S.atom('C', [x, top - 3.1, z]); S.atom('C', [x + 0.65, top - 3.2, z - 0.7]);
    }
    const inn = sm(u, 0, 0.3), red = sm(u, 0.45, 0.56), move = sm(u, 0.66, 0.88), bobA = Math.sin(S.t * 0.8) * 0.08 * (1 - move);
    const p = mix3([-5.4, 4.2, 0.8], [-2.35, -0.35, 0.95], inn), arc = Math.sin(move * Math.PI) * 1.5;
    const q = mix3(p, [2.1, top + 1.42, 1.0], move); q[1] += arc + bobA;
    // the manganese under it: takes two electrons, turns Mn2+, floats off
    const off = sm(u, 0.57, 0.8), mp = mix3([-2.7, top - 0.62, 0.7], [-5.6, 1.6, 1.6], off);
    if (off < 0.99) S.atom(null, mp, { col: hexMix(COLOURS.Mn4, COLOURS.Mn2, red), r: mix(R.Mn4, R.Mn2, red), alpha: 1 - sm(off, 0.7, 1), label: red > 0.5 ? 'Mn²⁺' : 'Mn⁴⁺' });
    const as = S.atom(null, q, { col: hexMix(COLOURS.As3, COLOURS.As5, red), r: mix(R.As3, R.As5, red), label: red < 0.5 ? 'As(III)' : 'As(V)' });
    // three oxygens to begin with; the fourth is lifted off the manganese oxide
    const from = [[-0.95, 0.42, 0.35], [0.95, 0.42, 0.35], [0.05, 0.35, -1]], to = [[-0.62, -0.8, 0.1], [0.62, -0.8, 0.1], [-0.62, 0.62, 0.55]];
    const held = from.map((d, i) => { const v = dirTo(mix3(d, to[i], move), 1.42), o = S.atom('O', [q[0] + v[0], q[1] + v[1], q[2] + v[2]]); S.bond(as, o); return [o, v]; });
    const v4 = dirTo(mix3([0, -1, 0.25], [0.7, 0.7, -0.35], move), 1.42), o4 = S.atom('O', mix3([-2.35, top + 0.55, 0.95], [q[0] + v4[0], q[1] + v4[1], q[2] + v4[2]], sm(u, 0.4, 0.56)));
    if (red > 0.3) S.bond(as, o4, { alpha: clamp((red - 0.3) * 2) });
    held.forEach(([o, v], i) => { const go = i === 2 ? 0 : sm(u, i ? 0.52 : 0.7, i ? 0.66 : 0.84); if (go > 0.97) return; const a = Math.atan2(v[1], v[0]) + (i ? -0.5 : 0.5), h = S.atom('H', [o.p[0] + Math.cos(a) * (0.74 + go * 2.4), o.p[1] + Math.sin(a) * (0.74 + go * 2.4), o.p[2] + 0.25], { alpha: 1 - go }); if (go < 0.2) S.bond(o, h, { w: 0.18 }); });
    const m0 = [-2.7, top - 0.62, 0.7]; S.electron(q, m0, sm(u, 0.36, 0.46)); S.electron(q, m0, sm(u, 0.43, 0.53));
    // the two iron atoms that hold it
    const irons = [[1.38, top - 0.55, 1.15], [2.82, top - 0.55, 1.15]].map((c, i) => S.atom('Fe3', c, { label: 'Fe' }));
    if (move > 0.86) irons.forEach((f, i) => S.bond(held[i][0], f, { alpha: (move - 0.86) / 0.14 }));
    S.ground('Manganese oxide', 'Iron oxide');
  },

  /* Two carboxylate arms on the fibre close round a lead ion. */
  lead(S, u) {
    bulk(S);
    const base = -3.35, chain = [];
    for (let i = -6; i <= 6; i++) { const c = S.atom(i % 3 === 0 ? 'O' : 'C', [i * 1.02, base + (i & 1 ? 0.3 : -0.1), 0.1 + Math.sin(i) * 0.25]); if (chain.length) S.bond(chain[chain.length - 1], c); chain.push(c); }
    for (let i = -6; i <= 6; i++) { S.atom(i & 1 ? 'C' : 'O', [i * 1.02 + 0.4, base - 1.15 + (i & 1 ? 0.25 : 0), -0.5]); S.atom(i % 3 ? 'C' : 'O', [i * 1.02, base - 2.1, 0]); }
    const inn = sm(u, 0.18, 0.46), near = sm(u, 0.46, 0.68), grip = sm(u, 0.66, 0.88), sway = Math.sin(S.t * 0.8) * 0.12 * (1 - grip);
    const p = mix3(mix3([1.6, 6.8, 0.6], [0.35, 2.5, 0.8], inn), [0, 0.35, 0.85], near); p[1] += Math.sin(S.t * 0.7) * 0.08 * (1 - grip);
    const pb = u > 0.12 ? S.atom('Pb', p, { label: 'Pb²⁺' }) : null;
    const arm = (x, s, g, hold) => {
      const a = S.atom('C', [x, base + 1.0, 0.45]), tx = mix(x + s * 0.55 + sway, x - s * 0.12, g), c = S.atom('C', [tx, mix(-1.0, -0.72, g), 0.6 + g * 0.15]); // the arm swings in
      S.bond(chain[Math.round(x / 1.02) + 6], a); S.bond(a, c);
      const t = mix(0.55 * s, -0.95 * s, g), o = [[0.62, 0.78], [-0.62, 0.78]].map(([dx, dy], i) => { const ca = Math.cos(-t), sa = Math.sin(-t), at = S.atom('O', [c.p[0] + dx * ca - dy * sa, c.p[1] + dx * sa + dy * ca, c.p[2] + 0.25], { label: i === (s > 0 ? 1 : 0) ? '−' : '' }); S.bond(c, at); return at; });
      if (hold && g > 0.8) o.forEach((k) => S.bond(k, hold, { alpha: (g - 0.8) / 0.2, w: 0.2 }));
      return o;
    };
    const L = arm(-1.95, -1, grip, pb), Rr = arm(1.95, 1, grip, pb);
    if (pb && inn > 0.7 && grip < 0.7) for (const o of [L[0], Rr[1]]) S.pull(o.p, p, sm(inn, 0.7, 1) * (1 - sm(grip, 0.2, 0.7)));
    // the water shell it sheds on the way in
    if (pb) for (let i = 0; i < 5; i++) { const go = sm(u, 0.48 + i * 0.03, 0.66 + i * 0.03); if (go > 0.97) continue; const a = i * 1.257 + S.t * 0.1, d = 2.15 + go * 3; water(S, [p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d, p[2] + Math.sin(a * 2) * 0.7], a - 1.57, 1 - go); }
    // manganese let go by the layer above is picked up as well
    const m = sm(u, 0.5, 0.9), far = arm(4.08, 1, m * 0.55, null), mp = mix3([6.6, 5, 0.4], [far[0].p[0] - 0.42, far[0].p[1] + 1.3, 0.9], m);
    if (u > 0.5) { const mn = S.atom('Mn2', mp, { label: 'Mn²⁺' }); if (m > 0.9) S.bond(far[0], mn, { alpha: (m - 0.9) * 10, w: 0.2 }); }
    S.ground('Coir fibre');
  },

  /* What is in the glass: water, or water with arsenic in it. */
  clean(S) { glassful(S, 0); },
  tainted(S) { glassful(S, 5); },
};
const swim = (() => { const r = seeded(4242); return Array.from({ length: 34 }, () => [(r() - 0.5) * 11, (r() - 0.5) * 11, (r() - 0.5) * 7, r() * TAU, r()]); })();
function glassful(S, n) {
  swim.forEach(([x, y, z, a, b], i) => {
    const p = [x + Math.sin(S.t * 0.25 + a) * 0.8, y + Math.cos(S.t * 0.2 + a * 2) * 0.8, z];
    if (i < n) {
      const c = [[-2.3, 1.6, 1.4], [2.1, -1.9, 1.7], [2.6, 2.6, -0.4], [-2.6, -2.5, 0.2], [0.1, 0.2, -1.5]][i], q = c.map((v, k) => v + Math.sin(S.t * 0.3 + i * 2 + k) * 0.25), s = S.t * 0.2 + i, as = S.atom('As3', q, { label: 'As' });
      for (let k = 0; k < 3; k++) { const t = s + (k * TAU) / 3, o = S.atom('O', [q[0] + Math.cos(t) * 1.3, q[1] + Math.sin(t) * 1.3, q[2] + 0.35]), h = S.atom('H', [q[0] + Math.cos(t + 0.32) * 1.95, q[1] + Math.sin(t + 0.32) * 1.95, q[2] + 0.4]); S.bond(as, o); S.bond(o, h, { w: 0.18 }); }
    } else if (!(n && Math.hypot(p[0], p[1]) < 3.6 && z > 0)) water(S, p, a + S.t * 0.2 * (b - 0.5), clamp(0.55 + (z + 3.5) * 0.09), 1.05);
  });
}

/* --------------------------------------------------------------- renderer */
export function createAtoms(canvas, name) {
  const x = canvas.getContext('2d'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, scene = SCENES[name];
  let W = 0, H = 0, D = 0, on = false, raf = 0, last = 0, u = 1, drawn = -1, ptr = [0, 0], tilt = [0, 0];
  const S = { t: 3, list: [] };
  S.atom = (el, p, o = {}) => { const a = { p, r: (o.r ?? R[el]) * (o.k ?? 1), col: o.col ?? COLOURS[el], alpha: o.alpha ?? 1, label: o.label, at: o.at, kind: 0 }; S.list.push(a); return a; };
  S.bond = (a, b, o = {}) => { if ((o.alpha ?? 1) > 0.02) S.list.push({ kind: 1, a, b, w: o.w ?? 0.26, alpha: o.alpha ?? 1 }); };
  S.electron = (a, b, t) => { if (t > 0.01 && t < 0.99) S.list.push({ kind: 2, p: [mix(a[0], b[0], t), mix(a[1], b[1], t) + Math.sin(t * Math.PI) * 0.7, mix(a[2], b[2], t) + 1.4] }); };
  S.pull = (a, b, alpha) => S.list.push({ kind: 3, a: { p: a }, b: { p: b }, alpha });
  S.ground = (l, r) => { S.g = [l, r]; };

  const size = () => {
    const w = canvas.offsetWidth, h = canvas.offsetHeight, d = Math.min(2, devicePixelRatio || 1);
    if (!w || !h || (w === W && h === H && d === D)) return;
    W = w; H = h; D = d; canvas.width = Math.round(W * D); canvas.height = Math.round(H * D); // this also wipes the canvas
    if (on) drawn = -1; else if (drawn >= 0) draw();
  };
  const proj = (p) => { // gentle sway, then perspective
    const ya = Math.sin(S.t * 0.22) * 0.1 + tilt[0] * 0.28, xa = 0.1 + tilt[1] * 0.16, c = Math.cos(ya), s = Math.sin(ya), X = p[0] * c + p[2] * s, Z = -p[0] * s + p[2] * c, cy = Math.cos(xa), sy = Math.sin(xa), Y = p[1] * cy - Z * sy, Q = p[1] * sy + Z * cy, k = 17 / (17 - Q), f = W / 11.4;
    return [W / 2 + X * f * k, H / 2 - (Y + 0.35) * f * k, f * k, Q];
  };
  function draw() {
    S.list = []; S.g = null; scene(S, u);
    for (const i of S.list) { if (i.kind === 0 || i.kind === 2) { i.s = proj(i.p); i.z = i.s[3] + (i.kind === 2 ? 3 : 0); } }
    for (const i of S.list) if (i.kind === 1 || i.kind === 3) {
      const a = i.a.p, b = i.b.p, l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1, ta = Math.min(0.45, ((i.a.r ?? 0) * 0.88) / l), tb = Math.min(0.45, ((i.b.r ?? 0) * 0.88) / l); // from surface to surface
      i.A = proj(mix3(a, b, ta)); i.B = proj(mix3(b, a, tb)); i.z = (i.A[3] + i.B[3]) / 2 - 0.05;
    }
    S.list.sort((a, b) => a.z - b.z);
    x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H); x.lineCap = 'round'; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const i of S.list) {
      if (i.kind === 0) {
        const [sx, sy, f] = i.s, r = i.r * f, fog = clamp(1 + (i.z + 1) * 0.07, 0.3, 1);
        x.globalAlpha = i.alpha * fog; x.drawImage(ball(i.col), sx - r, sy - r, r * 2, r * 2);
      } else if (i.kind === 1) {
        const [ax, ay, f] = i.A, [bx, by] = i.B, w = i.w * f, mx = (ax + bx) / 2, my = (ay + by) / 2; x.globalAlpha = i.alpha * (i.a.alpha ?? 1) * (i.b.alpha ?? 1);
        for (const [c, x0, y0, x1, y1] of [[i.a.col, ax, ay, mx, my], [i.b.col, mx, my, bx, by]]) { x.lineCap = 'butt'; x.strokeStyle = hexMix(c, '#0a1512', 0.45); x.lineWidth = w; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); x.strokeStyle = hexMix(c, '#ffffff', 0.16); x.lineWidth = w * 0.42; x.beginPath(); x.moveTo(x0 - w * 0.12, y0 - w * 0.14); x.lineTo(x1 - w * 0.12, y1 - w * 0.14); x.stroke(); }
      } else if (i.kind === 3) {
        x.globalAlpha = i.alpha; x.strokeStyle = 'rgba(255,255,255,0.75)'; x.lineWidth = 1.6; x.setLineDash([3, 6]); x.lineDashOffset = -S.t * 14; x.beginPath(); x.moveTo(i.A[0], i.A[1]); x.lineTo(i.B[0], i.B[1]); x.stroke(); x.setLineDash([]);
      } else {
        const [sx, sy, f] = i.s, r = f * 0.5; x.globalAlpha = 1; const g = x.createRadialGradient(sx, sy, 0, sx, sy, r * 2.4); g.addColorStop(0, 'rgba(255,248,200,1)'); g.addColorStop(0.22, 'rgba(255,240,160,0.75)'); g.addColorStop(1, 'rgba(255,240,160,0)'); x.fillStyle = g; x.fillRect(sx - r * 2.4, sy - r * 2.4, r * 4.8, r * 4.8);
        x.fillStyle = '#2b2408'; x.font = `600 ${Math.max(10, f * 0.42)}px Inter, sans-serif`; x.fillText('e⁻', sx, sy);
      }
    }
    // names sit on top of everything, on the ion they belong to
    for (const i of S.list) if (i.kind === 0 && i.label && i.alpha > 0.35) {
      const [sx, sy, f] = i.s, wide = i.label.length > 3, fs = Math.max(10.5, f * (i.label === '−' ? 0.75 : wide ? 0.46 : 0.56));
      x.globalAlpha = i.alpha; x.font = `600 ${fs}px Inter, sans-serif`; const L = rgb(i.col), dark = L[0] * 0.3 + L[1] * 0.59 + L[2] * 0.11 > 138;
      const px = sx + (i.at ? i.at[0] * f * 1.25 : 0), py = sy - (i.at ? i.at[1] * f * 1.1 : 0) + fs * 0.04;
      x.fillStyle = i.at ? '#fff' : dark ? '#14201c' : '#fff'; x.fillText(i.label, px, py);
    }
    if (S.g) { // what the surface is
      x.globalAlpha = 1; const g = x.createLinearGradient(0, H * 0.8, 0, H); g.addColorStop(0, 'rgba(8,28,24,0)'); g.addColorStop(0.55, 'rgba(8,28,24,0.86)'); x.fillStyle = g; x.fillRect(0, H * 0.8, W, H * 0.2);
      x.fillStyle = 'rgba(240,241,234,0.92)'; x.font = `500 ${Math.max(11, W * 0.029)}px Inter, sans-serif`;
      if (S.g[1]) { const [l, r] = W < 280 ? S.g.map((t) => t.split(' ')[0]) : S.g; x.fillText(l, W * 0.36, H * 0.885); x.fillText(r, W * 0.64, H * 0.885); } else x.fillText(S.g[0], W / 2, H * 0.9);
    }
    x.globalAlpha = 1;
  }
  function loop(now) {
    if (!on) return;
    raf = requestAnimationFrame(loop);
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
    if (api.auto && !reduce) { api.time += dt; const c = (api.time / 11) % 1.18; u = Math.min(1, c); api.onstep?.(u); }
    if (!reduce) { S.t += dt; tilt = tilt.map((v, i) => v + (ptr[i] - v) * 0.06); } else if (drawn === u) return;
    drawn = u; if (W) draw();
  }
  const api = {
    auto: false, time: 0, onstep: null,
    set u(v) { u = clamp(v); }, get u() { return u; },
    look(a, b) { ptr = [a, b]; },
    run(v) { if (v === on) return; on = v; last = 0; drawn = -1; if (on) { if (!W) size(); raf = requestAnimationFrame(loop); } else cancelAnimationFrame(raf); },
    still(v) { u = drawn = v; size(); if (W) draw(); },
  };
  new ResizeObserver(size).observe(canvas); size();
  return api;
}
