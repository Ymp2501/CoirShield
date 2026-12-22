// The Coir-Shield puck in real-time 3D. Raw WebGL2, no library.
// A moulded shell with a window that opens, packed with instanced stones, char and fibre.
// createPuck(canvas) resolves to a small controller; src/main.js drives it from hover and scroll.

const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

/* ------------------------------------------------------------------ maths */
function mul(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
}
function perspective(fov, asp, n, f) {
  const t = 1 / Math.tan(fov / 2);
  return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]);
}
function ortho(s, n, f) {
  return new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
function lookAt(e, t) {
  const z = norm(sub(e, t)), x = norm(cross([0, 1, 0], z)), y = cross(z, x);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]);
}
function rng(a) {
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hex = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));

/* --------------------------------------------------------------- geometry */
function icosphere(sub_) {
  const p = (1 + Math.sqrt(5)) / 2;
  let v = [[-1, p, 0], [1, p, 0], [-1, -p, 0], [1, -p, 0], [0, -1, p], [0, 1, p], [0, -1, -p], [0, 1, -p], [p, 0, -1], [p, 0, 1], [-p, 0, -1], [-p, 0, 1]].map(norm);
  let f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let s = 0; s < sub_; s++) {
    const m = {}, nf = [];
    const mid = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (m[k] == null) { v.push(norm([v[a][0] + v[b][0], v[a][1] + v[b][1], v[a][2] + v[b][2]])); m[k] = v.length - 1; } return m[k]; };
    for (const [a, b, c] of f) { const x = mid(a, b), y = mid(b, c), z = mid(c, a); nf.push([a, x, z], [b, y, x], [c, z, y], [x, y, z]); }
    f = nf;
  }
  return { v, f };
}
/** Lumpy stone. Char is faceted in the shader, sand stays smooth. */
function stone(seed, detail, rough) {
  const { v, f } = icosphere(detail), r = rng(seed);
  const bumps = Array.from({ length: 7 }, () => ({ d: norm([r() - 0.5, r() - 0.5, r() - 0.5]), a: (r() - 0.45) * rough }));
  const pts = v.map((p) => { let k = 1; for (const b of bumps) k += b.a * Math.max(0, dot(p, b.d)) ** 2; return p.map((c) => c * k); });
  const vn = pts.map(() => [0, 0, 0]);
  for (const t of f) { const n = cross(sub(pts[t[1]], pts[t[0]]), sub(pts[t[2]], pts[t[0]])); for (const i of t) for (let c = 0; c < 3; c++) vn[i][c] += n[c]; }
  return { pos: pts.flat(), nor: vn.map(norm).flat(), idx: f.flat() };
}
/** A hair-thin coir fibre along x, with a natural curl and a kink or two. */
function fibre(seed) {
  const r = rng(seed * 31 + 7), N = 9, S = 3, pos = [], nor = [], idx = [], c1 = r() * TAU, c2 = r() * TAU, b = 0.1 + r() * 0.3, k = (r() - 0.5) * 0.12;
  for (let i = 0; i <= N; i++) {
    const t = i / N - 0.5, c = [t, 0.03 * Math.sin(t * 7 + c1) + 0.014 * Math.sin(t * 19 + c2), -b * t * t + 0.03 * Math.sin(t * 11 + c2) + k * Math.max(0, t - 0.15)], rad = 0.0044 * (1 - 0.75 * Math.abs(t * 2) ** 3);
    for (let j = 0; j < S; j++) { const a = (j / S) * TAU, n = [0, Math.cos(a), Math.sin(a)]; pos.push(c[0], c[1] + n[1] * rad, c[2] + n[2] * rad); nor.push(...n); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b2 = a + S, c = (i + 1) * S + ((j + 1) % S), d = i * S + ((j + 1) % S); idx.push(a, b2, c, a, c, d); }
  return { pos, nor, idx };
}
/** Woven wire cloth: wires in two directions, passing over and under each other. */
function weave(y, R, g, wire) {
  const pos = [], nor = [], idx = [], n = Math.floor(R / g), S = 4;
  for (const flip of [0, 1]) for (let k = -n; k <= n; k++) {
    const off = k * g, half = Math.sqrt(Math.max(0, R * R - off * off)), m = Math.max(2, Math.ceil((half * 2) / (g / 3)));
    for (let i = 0; i <= m; i++) {
      const t = -half + (2 * half * i) / m, w = Math.cos((t / g) * Math.PI + (k + flip) * Math.PI) * wire * 0.95, base = pos.length / 3;
      for (let j = 0; j < S; j++) {
        const a = (j / S) * TAU + 0.6, u = Math.cos(a), v = Math.sin(a);
        pos.push(flip ? off + u * wire : t, y + w + v * wire, flip ? t : off + u * wire); nor.push(flip ? u : 0, v, flip ? 0 : u);
        if (i < m) { const A = base + j, B = base + ((j + 1) % S); idx.push(A, A + S, B, B, A + S, B + S); }
      }
    }
  }
  return { pos, nor, idx };
}
/** Revolve a profile [[r,y],...]. flute(y) adds grip ribs. a0..a1 limits the sweep. */
function lathe(profile, seg, { flute = null, a0 = 0, a1 = TAU, crease = 0.6 } = {}) {
  const pos = [], nor = [], E = [];
  for (let i = 0; i < profile.length - 1; i++) { const d = [profile[i + 1][0] - profile[i][0], profile[i + 1][1] - profile[i][1]], l = Math.hypot(...d) || 1; E.push([d[1] / l, -d[0] / l]); }
  const vnorm = (i, e) => { const o = E[e], n = e === i ? E[i - 1] : E[i]; if (!n || n[0] * o[0] + n[1] * o[1] < crease) return o; const s = [o[0] + n[0], o[1] + n[1]], l = Math.hypot(...s); return [s[0] / l, s[1] / l]; };
  const at = (i, e, a) => {
    const [r0, y] = profile[i], n = vnorm(i, e), k = flute ? flute(y) : 0, r = r0 + k * Math.cos(a * 48), dn = k * 48 * Math.sin(a * 48) * 0.9;
    const s = Math.sin(a), c = Math.cos(a), N = norm([n[0] * s + dn * c, n[1], n[0] * c - dn * s]);
    return [r * s, y, r * c, ...N];
  };
  for (let e = 0; e < profile.length - 1; e++) for (let j = 0; j < seg; j++) {
    const A = a0 + ((a1 - a0) * j) / seg, B = a0 + ((a1 - a0) * (j + 1)) / seg;
    const p = at(e, e, A), q = at(e, e, B), s = at(e + 1, e, B), t = at(e + 1, e, A);
    for (const x of [p, q, s, p, s, t]) { pos.push(x[0], x[1], x[2]); nor.push(x[3], x[4], x[5]); }
  }
  return { pos, nor };
}
const merge = (list) => ({ pos: list.flatMap((g) => g.pos), nor: list.flatMap((g) => g.nor) });
function quat(r) {
  const a = r(), b = r() * TAU, c = r() * TAU;
  return [Math.sqrt(1 - a) * Math.sin(b), Math.sqrt(1 - a) * Math.cos(b), Math.sqrt(a) * Math.sin(c), Math.sqrt(a) * Math.cos(c)];
}

/* ----------------------------------------------------------------- layout */
// Closed heights of each zone; `off` is how far each travels when the puck is pulled apart.
const ZONE = [
  { lo: 0.215, hi: 0.55, off: 0.92 },
  { lo: -0.185, hi: 0.185, off: 0 },
  { lo: -0.55, hi: -0.215, off: -0.92 },
];
const CAP = 1.5;
const offAt = (w, s) => {
  const K = [[0.62, CAP], [0.55, 0.92], [0.215, 0.92], [0.185, 0], [-0.185, 0], [-0.215, -0.92], [-0.55, -0.92], [-0.62, -CAP]];
  if (w >= K[0][0]) return K[0][1] * s;
  for (let i = 1; i < K.length; i++) if (w >= K[i][0]) return mix(K[i][1], K[i - 1][1], (w - K[i][0]) / (K[i - 1][0] - K[i][0])) * s;
  return -CAP * s;
};

const SECT = 10, sector = (x, z) => Math.floor(((Math.atan2(x, z) / TAU + 1) % 1) * SECT) % SECT, packs = () => ({ side: Array.from({ length: SECT }, () => []), top: [] });
const bump = (a, b) => Math.sin(a * 7.1 + b * 3.3) * 0.5 + Math.sin(a * 3.7 - b * 8.9 + 1.7) * 0.5;
/** Loose bed: grains over the side and top of a zone. shape(r) gives the per-grain stretch. */
function packGrains(zone, gap, size, colours, seed, shape, deep = 1) {
  const r = rng(seed), out = packs(), z = ZONE[zone];
  const add = (x, y, zz, k, top) => {
    const s = size * k * (0.55 + 1.15 * r() ** 2.2), c = colours[(r() * colours.length) | 0], v = 0.65 + r() * 0.65, [a, b, d] = shape(r);
    (top ? out.top : out.side[sector(x, zz)]).push(x, y, zz, s * a, s * b, s * d, ...quat(r), c[0] * v, c[1] * v, c[2] * v, 1);
  };
  for (let q = 0; q < deep; q++) {
    const R = 0.945 - size * 0.75 - q * gap * 0.55, nA = Math.round((TAU * R) / gap), nY = Math.round((z.hi - z.lo) / (gap * 0.86));
    for (let j = 0; j < nY; j++) for (let i = 0; i < nA; i++) {
      const a = ((i + (j & 1) * 0.5 + (r() - 0.5) * 0.9) / nA) * TAU, d = R + (r() - 0.5) * gap * 0.7;
      add(Math.sin(a) * d, z.lo + size * 0.6 + ((j + 0.5 + (r() - 0.5) * 0.9) / nY) * (z.hi - z.lo - size * 0.9), Math.cos(a) * d, 1);
    }
  }
  const n = Math.ceil(0.94 / gap);
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
    const x = (i + (j & 1) * 0.5 + (r() - 0.5) * 0.9) * gap, zz = (j + (r() - 0.5) * 0.9) * gap * 0.87;
    if (Math.hypot(x, zz) < 0.935) add(x, z.hi - size * 0.4 + bump(x * 2, zz * 2) * 0.014 + (r() - 0.5) * gap * 0.35, zz, 1.05, true);
  }
  return out;
}
/** Matted coir: fibres run in loose bundles, mostly around the puck, with strays and pith dust. */
function packFibres(n, seed) {
  const r = rng(seed), out = packs(), z = ZONE[2], cs = ['#7d5636', '#66452c', '#927048', '#513722', '#a88a62', '#6f4c31', '#85613f'].map(hex);
  let a = 0, y = 0, d = 0, yaw = 0, tilt = 0, c = cs[0], left = 0, side = true;
  for (let i = 0; i < n; i++) {
    if (left-- <= 0) {
      left = 3 + ((r() * 9) | 0); a = r() * TAU; side = r() < 0.56; c = cs[(r() * cs.length) | 0];
      d = side ? 0.9 + r() * 0.035 : Math.sqrt(r()) * 0.9; y = side ? mix(z.lo + 0.012, z.hi - 0.012, r()) : z.hi + bump(Math.sin(a) * d * 2, Math.cos(a) * d * 2) * 0.02 - r() * 0.03;
      yaw = a + (r() - 0.5) * (side ? 0.3 : 5); tilt = (r() - 0.5) * (side ? 1.5 : 0.25);
    }
    const A = a + (r() - 0.5) * 0.12, Y = y + (r() - 0.5) * 0.035, D = d + (r() - 0.5) * 0.03, yw = yaw + (A - a) + (r() - 0.5) * 0.35, tl = tilt + (r() - 0.5) * 0.4, L = (side ? 0.28 : 0.4) + r() * 0.5;
    const cy = Math.cos(yw / 2), sy = Math.sin(yw / 2), cz = Math.cos(tl / 2), sz = Math.sin(tl / 2), v = 0.55 + r() * 0.8, th = 0.6 + r() * 0.9;
    const yy = side ? clamp(Y, z.lo + Math.abs(Math.sin(tl)) * L * 0.42, z.hi - Math.abs(Math.sin(tl)) * L * 0.42) : Y;
    (side ? out.side[sector(Math.sin(A), Math.cos(A))] : out.top).push(Math.sin(A) * D, yy, Math.cos(A) * D, L, th, th, sy * sz, sy * cz, cy * sz, cy * cz, c[0] * v, c[1] * v, c[2] * v, 1);
  }
  return out;
}

/* ---------------------------------------------------------------- shaders */
const VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN;
layout(location=2) in vec3 iO; layout(location=3) in vec3 iS; layout(location=4) in vec4 iQ; layout(location=5) in vec4 iC;
uniform mat4 uVP, uSVP; uniform float uRot, uOff; uniform bool uShadow, uWrap;
out vec3 vW, vN, vL, vT; out vec4 vC, vS;
vec3 q(vec4 k, vec3 v){ return v + 2.0*cross(k.xyz, cross(k.xyz, v) + k.w*v); }
void main(){
  vec3 l = q(iQ, aP*iS) + iO; vec3 n = q(iQ, aN/iS);
  if(uWrap){ float r0 = length(iO.xz), rr = length(l.xz); if(r0>.86) l.xz *= (r0+(rr-r0)*.12+aP.z*.05)/rr; rr = length(l.xz); if(rr>.93) l.xz *= (.93+(rr-.93)*.14)/rr; vT = normalize(q(iQ, vec3(1.,0.,0.))); } else vT = vec3(0.);
  vL = l;
  float c = cos(uRot), s = sin(uRot); mat3 R = mat3(c,0.,-s, 0.,1.,0., s,0.,c);
  vec3 w = R*l; w.y += uOff;
  vW = w; vT = R*vT; vN = R*n; vC = iC; vS = uSVP*vec4(w,1.);
  gl_Position = (uShadow ? uSVP : uVP)*vec4(w,1.);
}`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow; precision highp sampler3D;
in vec3 vW, vN, vL, vT; in vec4 vC, vS;
uniform vec3 uEye, uKey; uniform sampler2DShadow uMap; uniform bool uShadow;
uniform int uKind; // 0 stone 1 char 2 fibre 3 shell 4 cap 5 mesh 6 core 7 water 8 metal 9 cut face
uniform float uCut, uDim, uLo, uHi, uSeed; uniform vec3 uTint; uniform sampler3D uNoise; uniform float uRot; uniform vec2 uRes; uniform bool uFlat;
out vec4 o;
float h(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float ns(vec3 p){ return texture(uNoise,p/64.).r; }
float fb(vec3 p){ return .6*ns(p)+.4*ns(p*2.13); }
vec3 gr(vec3 p){ return texture(uNoise,p/64.).gba-.5; }
// surface relief; the texture's own mip levels fade it out before it can shimmer
vec3 relief(vec3 N, vec3 p, float f, float a){ vec3 g = 1.5*gr(p*f)+1.4*gr(p*f*2.13); float c=cos(uRot), s=sin(uRot); g = vec3(c*g.x+s*g.z, g.y, -s*g.x+c*g.z); return normalize(N - a*g); }
vec3 env(vec3 d, float r){
  vec3 c = mix(vec3(.34,.27,.2), vec3(.86,.9,.92), smoothstep(-.5-r,.6+r,d.y));
  float a = smoothstep(.62-r*.5,.9+r*.1,dot(d,normalize(vec3(-.75,.55,.5))));
  float b = smoothstep(.8-r*.5,.97+r*.05,dot(d,normalize(vec3(.95,.18,-.1))));
  return c*.62 + vec3(2.7,2.5,2.2)*a*(1.-r*.75) + vec3(1.1,1.25,1.3)*b*(1.-r*.75);
}
float shade(vec3 n){
  vec3 s = vS.xyz*.5+.5; if(s.x<0.||s.x>1.||s.y<0.||s.y>1.) return 1.;
  s.z -= .0016 + .004*(1.-clamp(dot(n,uKey),0.,1.)); float t = 0.;
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) t += texture(uMap, s+vec3(vec2(x,y)/900.,0.));
  return t/9.;
}
// distance to the edge of the nearest hole (negative inside it)
float hole(vec2 p, float g, float r, float lim){
  vec2 q = vec2(p.x/g, p.y/(g*.866)); float row = floor(q.y+.5), cx = q.x - .5*mod(row,2.);
  vec2 k = vec2(floor(cx+.5)+.5*mod(row,2.), row)*vec2(g,g*.866); return length(k)>lim ? 1. : length(p-k)-r;
}
void main(){
  if(uKind==3 && abs(atan(vW.x,vW.z)) < uCut*3.1416) discard;
  float hd = 1., cover = 1.; if(uKind==4){ hd = hole(vL.xz,.118,.034,.84); cover = clamp(hd/max(fwidth(length(vL.xz))*1.2+fwidth(vL.x)*.6,1e-4)+.5,0.,1.); if(cover<.02) discard; }
  if(uShadow){ o = vec4(1); return; }
  vec3 N = uFlat ? normalize(cross(dFdx(vW),dFdy(vW))) : normalize(vN), V = normalize(uEye-vW); if(uFlat && dot(N,V)<0.) N=-N; if(dot(N,V)<0. && uKind!=0 && uKind!=1) N = -N;
  vec3 A = vC.rgb*uTint; float rough = .75, f0 = .04, ao = 1.;
  float rad = length(vL.xz);
  if(uKind<=2){
    float ex = max(smoothstep(.885,.94,rad), max(smoothstep(uHi-.045,uHi+.004,vL.y), .35*smoothstep(uLo+.03,uLo,vL.y)));
    ao = mix(.16,1.,ex);
  }
  if(uKind==0){ // iron-stained quartz sand
    float g = ns(vL*90.), stain = smoothstep(.35,.75,fb(vL*7.)); A *= .72+.5*g; A = mix(A, A*vec3(.82,.5,.3), stain*.7);
    N = relief(N, vL, 120., .55); rough = mix(.5,.92,stain); f0=.035; A += .05*pow(max(dot(N,V),0.),3.)*(1.-stain); }
  if(uKind==1){ // porous char: dead matte, with the odd glassy fracture
    float pore = fb(vL*70.), ash = smoothstep(.6,.85,fb(vL*11.+4.)); A *= .35+1.1*pore; A = mix(A, vec3(.085,.075,.066), ash*.45); A = mix(A, vec3(.12,.05,.022), smoothstep(.7,.86,fb(vL*23.))*.35);
    N = relief(N, vL, 85., .95); float glass = step(.8, h(floor(N*2.2+vC.rgb*900.))); rough = mix(.92,.34,glass*.8); f0 = mix(.03,.075,glass); ao *= mix(.55,1.,smoothstep(.25,.6,pore)); }
  if(uKind==2){ A *= .6+.75*ns(vL*vec3(55.,90.,55.)); rough=.8; f0=.03; }
  if(uKind==3||uKind==4){ // moulded bio-composite with flecks of fibre in it
    float fl = smoothstep(.71,.8,ns(vec3(vL.x*70.+vL.z*44.,vL.y*170.,vL.z*70.-vL.x*44.))) ; A = mix(A, vec3(.16,.13,.07), fl*.1); A *= .93+.14*fb(vL*9.); N = relief(N, vL, 130., .07); rough=.5+.12*fb(vL*30.); }
  if(uKind==5){ rough=.34; f0=.42; ao=.85; }
  if(uKind==4) ao = mix(.35,1.,smoothstep(0.,.014,hd));
  if(uKind==6){ // packed bed behind the loose grains
    float f = uSeed<.5?125.:uSeed<1.5?48.:60.; vec3 p = uSeed>1.5? vec3(vL.x*14.,vL.y*70.,vL.z*14.) : vL*f; float g = fb(p*(uSeed>1.5?1.3:1.)); A *= .25+1.3*g*g; N = relief(N, vL, f, .9); rough=.95; f0=.02; ao=.5*smoothstep(.25,.6,g)+.12; }
  if(uKind==7){ // clear water: bends light, so it reads by its edge and its glint
    float nv = max(dot(N,V),0.), e = pow(1.-nv,2.2); vec3 hh = normalize(V+uKey); float g = pow(max(dot(N,hh),0.),160.), c2 = pow(max(dot(N,normalize(-uKey*vec3(1.,1.,-1.))),0.),4.);
    vec3 c = mix(vec3(.55,.66,.68), vec3(.09,.15,.16), e) + c2*vec3(.55,.6,.58); float al = clamp(.10+.62*e+.35*c2,0.,1.); c = mix(c,vec3(1.),clamp(g*2.,0.,1.)); al = max(al,clamp(g*2.,0.,1.))*uDim; o = vec4(c*al, al); return; }
  if(uKind==8){ rough=.45; f0=.08; }
  float sh = shade(N), nl = max(dot(N,uKey),0.);
  vec3 amb = mix(vec3(.17,.135,.105), vec3(.36,.385,.4), N.y*.5+.5);
  vec3 c = A*(amb*ao + vec3(1.72,1.6,1.42)*nl*sh*mix(.45,1.,ao));
  c += A*vec3(.5,.42,.34)*pow(max(dot(N,normalize(vec3(.9,-.1,.45))),0.),2.)*.5*ao;
  vec3 R = reflect(-V,N); float fr = f0+(1.-f0)*pow(1.-max(dot(N,V),0.),5.)*(1.-rough*.6);
  c += env(R,rough)*fr*ao*mix(.5,1.,sh)*(1.-rough*.35);
  vec3 H = normalize(V+uKey); float sp = pow(max(dot(N,H),0.), mix(220.,8.,rough)); c += vec3(3.,2.8,2.5)*sp*f0*mix(5.,1.2,rough)*sh*nl;
  if(uKind==2){ vec3 T = normalize(vT); float tl = dot(T,uKey), tv = dot(T,V), kj = pow(max(sqrt(1.-tl*tl)*sqrt(1.-tv*tv)-tl*tv,0.),28.); c += A*vec3(1.5,1.35,1.1)*kj*sh*ao; }
  c *= uDim*.92; c = (c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
  o = vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),cover);
}`.replace('rust: ', '');
const GVS = `#version 300 es
layout(location=0) in vec3 aP; uniform mat4 uVP; uniform float uY; out vec2 v; void main(){ v=aP.xz; gl_Position=uVP*vec4(aP.x*4.,uY,aP.z*4.,1.); }`;
const GFS = `#version 300 es
precision highp float; in vec2 v; uniform float uA; uniform vec2 uRes; out vec4 o;
void main(){ vec2 p=v*4.; float c=exp(-pow(max(length(p)-.86,0.)*5.5,1.15)); vec2 q=(p-vec2(.62,-.42))*mat2(.8,.5,-.5,.8); float s=exp(-dot(q*vec2(.85,.62),q*vec2(.85,.62))*1.05);
 vec2 e=gl_FragCoord.xy/uRes; float a=(c*.55+s*.32)*uA*smoothstep(0.,.16,e.y)*smoothstep(1.,.93,e.x); o=vec4(vec3(.13,.09,.06)*a,a); }`;

/* ------------------------------------------------------------- controller */
export async function createPuck(canvas, opts = {}) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.capture });
  if (!gl) return null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const build = (vs, fs) => {
    const p = gl.createProgram();
    for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(t);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); }
    return { p, u };
  };
  let main, ground;
  try { main = build(VS, FS); ground = build(GVS, GFS); } catch (e) { console.warn('Puck shader:', e.message); return null; }

  const ONE = [0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 1];
  const mesh = (g, inst = ONE, dyn = false) => {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const vb = (data, loc, size, stride = 0, off = 0) => { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, off); };
    for (const [d, l] of [[g.pos, 0], [g.nor, 1]]) { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); vb(d, l, 3); }
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(inst), dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    [[2, 3, 0], [3, 3, 12], [4, 4, 24], [5, 4, 40]].forEach(([l, s, o]) => { vb(null, l, s, 56, o); gl.vertexAttribDivisor(l, 1); });
    if (g.idx) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(g.idx), gl.STATIC_DRAW); }
    gl.bindVertexArray(null);
    return { vao, n: g.idx ? g.idx.length : g.pos.length / 3, x: !!g.idx, i: inst.length / 14, ib };
  };
  // one draw per visible sector, cycling through a few shapes so no two neighbours match
  const parcels = (pack, shapes, o = {}) => [...pack.side.map((d, k) => ({ ...o, k, m: mesh(shapes[k % shapes.length], d) })), ...[0, 1, 2].map((t) => { const d = []; for (let i = t * 14; i < pack.top.length; i += 42) for (let c = 0; c < 14; c++) d.push(pack.top[i + c]); return { ...o, k: -1, m: mesh(shapes[(t + 1) % shapes.length], d) }; })];

  /* the parts */
  const breathe = () => new Promise((ok) => setTimeout(ok)); // hand the page back between parts
  const small = Math.min(screen.width, screen.height) < 600;
  const q = small ? 1.18 : 1, blob = (r) => [0.75 + r() * 0.6, 0.6 + r() * 0.5, 0.75 + r() * 0.6], shard = (r) => { const l = 0.7 + r() * 0.8; return [l, 0.35 + r() * 0.6, 0.55 + r() * 0.6]; };
  await breathe();
  const g0 = packGrains(0, 0.0158 * q, 0.0102 * q, ['#9c7348', '#8a5f38', '#a98357', '#7b5030', '#94693f', '#b79a72', '#6b472b', '#8c7558'].map(hex), 5, blob);
  await breathe();
  const fine = packGrains(1, 0.03 * q, 0.02 * q, ['#262524', '#191919', '#302e2c', '#1f1e1e', '#3a3632'].map(hex), 9, shard);
  await breathe();
  const lump = packGrains(1, 0.085 * q, 0.04 * q, ['#242322', '#1a1a1a', '#2d2b29'].map(hex), 15, shard);
  await breathe();
  const g2 = packFibres(small ? 5200 : 8200, 21);
  const pith = packGrains(2, 0.04 * q, 0.0048, ['#5a3a22', '#6e4a2c', '#432a18'].map(hex), 41, shard);
  await breathe();
  const layers = [
    { kind: 0, parts: parcels(g0, [3, 4, 5, 6].map((i) => stone(i, 0, 0.9))) },
    { kind: 1, parts: [...parcels(fine, [31, 32, 33, 34].map((i) => stone(i, 0, 1.3)), { flat: true }), ...parcels(lump, [61, 62, 63].map((i) => stone(i, 1, 1.5)), { flat: true })] },
    { kind: 2, parts: [...parcels(g2, [2, 3, 4, 5, 6].map(fibre), { wrap: true }), ...parcels(pith, [stone(5, 0, 1)], { flat: true })] },
  ];
  await breathe();
  const sr = rng(77), silver = [];
  for (let i = 0; i < 46; i++) { const a = sr() * TAU, d = sr() < 0.6 ? 0.93 : Math.sqrt(sr()) * 0.85, s = 0.003 + sr() * 0.004; silver.push(Math.sin(a) * d, d > 0.9 ? mix(-0.52, -0.25, sr()) : -0.212, Math.cos(a) * d, s, s, s, 0, 0, 0, 1, 1, 1, 1, 1); }
  const silverM = mesh(stone(4, 0, 0.1), silver);
  const cores = ZONE.map((z) => mesh(lathe([[0, z.lo + 0.012], [0.9, z.lo + 0.012], [0.915, z.lo + 0.03], [0.915, z.hi - 0.04], [0.9, z.hi - 0.022], [0, z.hi - 0.022]], 72)));
  const flute = (y) => (Math.abs(y + 0.09) < 0.36 ? 0.011 * smooth(clamp((0.36 - Math.abs(y + 0.09)) / 0.05)) : 0);
  const ys = Array.from({ length: 15 }, (_, i) => mix(-0.46, 0.28, i / 14));
  const lugs = [0, 1, 2].map((k) => lathe([[1.05, 0.375], [1.135, 0.385], [1.15, 0.4], [1.15, 0.455], [1.135, 0.47], [1.05, 0.48]], 14, { a0: (k * TAU) / 3 - 0.24, a1: (k * TAU) / 3 + 0.24 }));
  lugs.forEach((g, k) => { for (const e of [-1, 1]) {
    const a = (k * TAU) / 3 + e * 0.24, sn = Math.sin(a), cs = Math.cos(a), P = [[1.05, 0.375], [1.15, 0.4], [1.15, 0.455], [1.05, 0.48]].map(([r, y]) => [r * sn, y, r * cs]), n = [cs * e, 0, -sn * e];
    for (const i of [0, 1, 2, 0, 2, 3]) { g.pos.push(...P[i]); g.nor.push(...n); }
  } });
  const shell = mesh(merge([lathe([[1.045, -0.57], [1.06, -0.555], ...ys.map((y) => [1.06, y]), [1.075, 0.3], [1.075, 0.33], [1.06, 0.35], [1.06, 0.555], [1.045, 0.57]], 384, { flute }), lathe([[0.985, 0.57], [0.985, -0.57]], 96), lathe([[1.045, 0.57], [0.985, 0.57]], 96), ...lugs]));
  await breathe();
  const capP = [[0, 0.605], [0.86, 0.605], [0.885, 0.612], [0.9, 0.64], [0.93, 0.655], [1.02, 0.655], [1.062, 0.64], [1.078, 0.615], [1.078, 0.585], [1.06, 0.572], [0.9, 0.572]];
  const capTop = mesh(merge([lathe(capP, 128), lathe([[0.9, 0.575], [0, 0.575]], 64)]));
  const capBot = mesh(merge([lathe(capP.map(([r, y]) => [r, -y]).reverse(), 128), lathe([[0, -0.575], [0.9, -0.575]], 64)]));
  const sieve = [0.2, -0.2].map((y) => [mesh(weave(y, 0.955, small ? 0.055 : 0.046, 0.0058)), mesh(lathe([[0.945, y - 0.013], [0.982, y - 0.013], [0.986, y - 0.009], [0.986, y + 0.009], [0.982, y + 0.013], [0.945, y + 0.013], [0.945, y - 0.013]], 96))]);
  const cutFace = mesh({ pos: [0, -0.57, 0.985, 0, -0.57, 1.06, 0, 0.57, 1.06, 0, -0.57, 0.985, 0, 0.57, 1.06, 0, 0.57, 0.985], nor: Array(6).fill([1, 0, 0]).flat() });
  const ball = stone(1, 2, 0);
  const NW = small ? 80 : 150, NM = 14;
  const water = mesh(ball, new Array(NW * 14).fill(0), true), metal = mesh(ball, new Array(NM * 3 * 14).fill(0), true);
  const plane = mesh({ pos: [-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, -1, 1, 0, 1, -1, 0, 1], nor: Array(6).fill([0, 1, 0]).flat() });

  /* 64-cube of value noise: r = value, gba = its slope */
  await breathe();
  const NQ = 64, nr = rng(9001), val = new Uint8Array(NQ ** 3).map(() => nr() * 256), vox = new Uint8Array(NQ ** 3 * 4), at = (x, y, z) => val[((z & 63) << 12) | ((y & 63) << 6) | (x & 63)];
  for (let z = 0, i = 0; z < NQ; z++) for (let y = 0; y < NQ; y++) for (let x = 0; x < NQ; x++, i += 4) { vox[i] = at(x, y, z); vox[i + 1] = 128 + (at(x + 1, y, z) - at(x - 1, y, z)) / 2; vox[i + 2] = 128 + (at(x, y + 1, z) - at(x, y - 1, z)) / 2; vox[i + 3] = 128 + (at(x, y, z + 1) - at(x, y, z - 1)) / 2; }
  const noise = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_3D, noise);
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, NQ, NQ, NQ, 0, gl.RGBA, gl.UNSIGNED_BYTE, vox); gl.generateMipmap(gl.TEXTURE_3D);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.activeTexture(gl.TEXTURE0);

  /* shadow map */
  const SM = small ? 1024 : 2048;
  const depth = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, depth);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SM, SM, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0); gl.drawBuffers([gl.NONE]);
  const KEY = norm([-0.55, 0.95, 0.62]);
  const SVP = mul(ortho(2.75, 1, 14), lookAt(KEY.map((c) => c * 7), [0, 0, 0]));

  /* particles: seeded once, positioned from time each frame */
  const pr = rng(303);
  const drops = Array.from({ length: NW }, () => ({ a: (pr() - 0.5) * 2.7, r: 0.95 + pr() * 0.045, ph: pr(), sp: 0.85 + pr() * 0.3, s: 0.6 + pr() * 0.8 }));
  const ions = Array.from({ length: NM * 3 }, (_, i) => ({ k: i % 3, a: (pr() - 0.5) * 2.1, r: 0.975, ph: pr(), y: pr(), sp: 0.9 + pr() * 0.2 }));
  // time -> closed height: fall, seep through three beds, fall
  const PATH = [[0, 1.75], [0.12, 0.62], [0.36, 0.2], [0.6, -0.2], [0.84, -0.62], [1, -1.75]];
  const pathY = (t) => { for (let i = 1; i < PATH.length; i++) if (t <= PATH[i][0]) return mix(PATH[i - 1][1], PATH[i][1], (t - PATH[i - 1][0]) / (PATH[i][0] - PATH[i - 1][0])); return PATH[5][1]; };
  const MCOL = ['#a8401c', '#c99a1a', '#8496aa'].map(hex);

  /* state: s = where we are, goal = where we are heading */
  const S = { cut: 0, spread: 0, elev: 0.36, dist: 8.2, ty: 0, sx: 0, sy: 0, flow: 0, ground: 1, ...(opts.start || {}) };
  const goal = { ...S };
  let rot = opts.rot ?? 0.5, spin = 0, hover = 0, hoverGoal = 0, tiltX = 0, tiltY = 0, mx = 0, my = 0, time = 0, focus = -1, pinned = false, resting = false;
  const dimZ = [1, 1, 1];
  await breathe();
  let W = 0, H = 0, dpr = 1, quality = 1, slow = 0, jank = 0, calm = false, drew = false, raf = 0, last = 0, visible = true, dirty = true, VP = null, eye = [0, 0, 8], cur = {};
  const listeners = [];

  function size() {
    const r = canvas.getBoundingClientRect();
    W = r.width; H = r.height; dpr = Math.min(window.devicePixelRatio || 1, small ? 1.6 : 1.8) * quality;
    canvas.width = Math.max(1, Math.round(W * dpr)); canvas.height = Math.max(1, Math.round(H * dpr)); dirty = true;
  }

  function fill(buf, list, fn) {
    const d = new Float32Array(list.length * 14);
    list.forEach((p, i) => { const v = fn(p, i); d.set([v[0], v[1], v[2], v[3], v[4], v[3], 0, 0, 0, 1, ...(v[5] || [1, 1, 1]), v[6] ?? 1], i * 14); });
    gl.bindBuffer(gl.ARRAY_BUFFER, buf.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d);
  }

  let tick = 0;
  function draw(idle = false) {
    const hv = smooth(hover);
    const cut = Math.max(cur.cut, hv * 0.4), spread = Math.max(cur.spread, hv * 0.1), flow = Math.max(cur.flow, hv);
    const asp = W / H, fov = 0.48, fit = asp < 0.8 ? 1 : 1;
    const el = cur.elev + tiltX * 0.16, d = cur.dist * fit;
    eye = [Math.sin(tiltY * 0.14) * d * Math.cos(el), cur.ty + Math.sin(el) * d, Math.cos(tiltY * 0.14) * d * Math.cos(el)];
    const P = perspective(fov, asp, 0.5, 40); P[8] = -cur.sx; P[9] = -cur.sy;
    VP = mul(P, lookAt(eye, [0, cur.ty, 0]));

    /* particles */
    const inner = cut > 0.04;
    fill(water, drops, (p) => {
      const t = (time * 0.13 * p.sp + p.ph) % 1, w = pathY(t), out = Math.abs(w) > 0.62, k = clamp((Math.abs(w) - 0.62) / 1.1);
      const r = p.r * (1 - k * 0.72), a = p.a * (1 - k * 0.3) + Math.sin(w * 9 + p.ph * 20) * 0.05, fade = clamp(t * 14) * clamp((1 - t) * 9);
      const s = 0.0125 * p.s * fade * flow * (out || inner ? 1 : 0);
      return [Math.sin(a) * r, w + offAt(w, spread) + 0, Math.cos(a) * r, s, s * (out ? 1.7 : 1.1), [1, 1, 1], 1];
    });
    fill(metal, ions, (p) => {
      const t = (time * 0.085 * p.sp + p.ph) % 1, z = ZONE[p.k], stop = mix(z.lo + 0.07, z.hi - 0.05, p.y);
      const w = Math.max(pathY(Math.min(t * 1.35, 1)), stop), k = clamp((w - 0.62) / 1.1), r = p.r * (1 - k * 0.6), vis = w > 0.62 || inner ? 1 : 0;
      const s = 0.0135 * clamp(t * 12) * clamp((1 - t) * 8) * flow * vis;
      return [Math.sin(p.a) * r, w + offAt(w, spread), Math.cos(p.a) * r, s, s, MCOL[p.k], 1];
    });

    const { p, u } = main;
    gl.useProgram(p); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    gl.uniform3fv(u.uKey, KEY); gl.uniform3fv(u.uEye, eye); gl.uniformMatrix4fv(u.uSVP, false, SVP); gl.uniform1f(u.uCut, cut); gl.uniform1i(u.uMap, 0); gl.uniform1i(u.uNoise, 1);
    const put = (m, kind, off, tint, dim = 1, r = rot, z = null) => {
      gl.uniform1i(u.uKind, kind); gl.uniform1f(u.uOff, off); gl.uniform3fv(u.uTint, tint); gl.uniform1f(u.uDim, dim); gl.uniform1f(u.uRot, r);
      if (z) { gl.uniform1f(u.uLo, z.lo); gl.uniform1f(u.uHi, z.hi); }
      gl.bindVertexArray(m.vao);
      if (m.x) gl.drawElementsInstanced(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0, m.i); else gl.drawArraysInstanced(gl.TRIANGLES, 0, m.n, m.i);
    };
    // how far round the side can be seen: all of the front, or just the open window
    const seen = (spread > 0.12 || cut > 0.5 ? 1.52 : cut * Math.PI + 0.12) + Math.PI / SECT;
    const WHITE = [1, 1, 1], SHELL = [0.009, 0.07, 0.056], open = cut > 0.02 || spread > 0.01;
    const scene = (shadow) => {
      layers.forEach((L, i) => {
        if (!open && i > 0) return;
        const z = ZONE[i], o = z.off * spread;
        for (const q of L.parts) {
          if (q.k >= 0 && (!open || Math.abs(((((q.k + 0.5) / SECT) * TAU + rot + Math.PI * 101) % TAU) - Math.PI) > seen)) continue;
          if (q.k < 0 && open && i > 0 && spread < 0.05) continue; // tops are covered until the layers part
          gl.uniform1i(u.uWrap, q.wrap ? 1 : 0); gl.uniform1i(u.uFlat, q.flat ? 1 : 0); put(q.m, L.kind, o, WHITE, dimZ[i], rot, z);
        }
        gl.uniform1i(u.uWrap, 0); gl.uniform1i(u.uFlat, 0); gl.uniform1f(u.uSeed, i);
        put(cores[i], 6, o, [[0.3, 0.17, 0.08], [0.03, 0.028, 0.026], [0.2, 0.1, 0.045]][i], dimZ[i]);
      });
      if (open && !shadow) { put(silverM, 5, ZONE[2].off * spread, [0.95, 0.95, 0.95], dimZ[2]); sieve.forEach((pair, i) => pair.forEach((m) => put(m, 5, (i ? -0.46 : 0.46) * spread, [0.23, 0.24, 0.235]))); }
      if (cut < 0.99) {
        put(shell, 3, 0, SHELL);
        if (cut > 0.01) for (const s of [-1, 1]) put(cutFace, 9, 0, [0.012, 0.15, 0.12], 1, s * cut * Math.PI);
      }
      if (!shadow) { gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ZERO, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
      put(capTop, 4, CAP * spread, SHELL); put(capBot, 4, -CAP * spread, SHELL);
      if (!shadow) { gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.disable(gl.BLEND); }
      if (flow > 0.01) put(metal, 8, 0, WHITE, 1, 0);
    };
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null);
    // the shadow map is redrawn every other frame while the puck only idles; nobody can see the lag
    if (!idle || (tick++ & 1) === 0) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniform1i(u.uShadow, 1);
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); scene(true); gl.disable(gl.POLYGON_OFFSET_FILL);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bindTexture(gl.TEXTURE_2D, depth);
    const gA = cur.ground * (1 - clamp(spread * 4 - 0.4));
    if (gA > 0.01) {
      gl.useProgram(ground.p); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniformMatrix4fv(ground.u.uVP, false, VP); gl.uniform1f(ground.u.uY, -0.66 - CAP * spread); gl.uniform1f(ground.u.uA, gA); gl.uniform2f(ground.u.uRes, canvas.width, canvas.height);
      gl.bindVertexArray(plane.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, 1); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.useProgram(p);
    }
    gl.uniform1i(u.uShadow, 0); gl.uniformMatrix4fv(u.uVP, false, VP);
    scene(false);
    if (flow > 0.01) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); put(water, 7, 0, [0.35, 0.72, 0.86], 1, 0); gl.depthMask(true); gl.disable(gl.BLEND); }
    listeners.forEach((fn) => fn(api));
  }

  const project = (x, y, z) => { const v = VP, w = v[3] * x + v[7] * y + v[11] * z + v[15]; return [((v[0] * x + v[4] * y + v[8] * z + v[12]) / w * 0.5 + 0.5) * W, (0.5 - ((v[1] * x + v[5] * y + v[9] * z + v[13]) / w) * 0.5) * H]; };
  const spreadNow = () => Math.max(cur.spread, smooth(hover) * 0.1);
  /** Which zone is under a point (canvas px)? -1 inside the puck but on a cap, null outside. */
  function hit(x, y) {
    if (!VP) return null;
    const s = spreadNow(), c = project(0, 0, 0), e = project(1.08, 0, 0), R = Math.abs(e[0] - c[0]);
    if (Math.abs(x - c[0]) > R * 1.04) return null;
    const top = project(0, 0.66 + CAP * s, -0.75)[1], bot = project(0, -0.66 - CAP * s, 1.0)[1];
    if (y < top || y > bot) return null;
    const bend = Math.sqrt(1 - Math.min(1, ((x - c[0]) / R) ** 2));
    if (s > 0.4) for (const i of [0, 1]) { // the meshes, once the layers have parted
      const y0 = (i ? -1 : 1) * (0.2 + 0.46 * s), m = project(0, y0, 0)[1], a = project(0, y0, -0.98)[1], b = project(0, y0, 0.98)[1];
      if (((x - c[0]) / R) ** 2 + ((y - m) / Math.max(4, (b - a) / 2)) ** 2 < 0.92 && y > project(0, ZONE[i].lo + ZONE[i].off * s, bend)[1]) return 3 + i;
    }
    const edge = (i, k) => project(0, ZONE[i][k] + ZONE[i].off * s, bend)[1];
    if (y < edge(0, 'hi') - 4 || y > edge(2, 'lo') + 4) return -1; // on a lid
    for (let i = 0; i < 2; i++) if (y < (edge(i, 'lo') + edge(i + 1, 'hi')) / 2) return i;
    return 2;
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!visible || document.hidden) { last = 0; return; }
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016, real = last ? now - last : 16; last = now;
    // drop resolution, then motion, on machines that can't keep up
    if (!reduce && drew) {
      slow = mix(slow, real, 0.06);
      jank = real > 150 ? jank + 1 : 0;
      if (slow > 42 && quality > 0.8) { quality = Math.max(0.8, quality - 0.1); slow = 20; size(); }
      else if (jank > 3 && !calm) { calm = true; jank = 0; quality = 0.7; size(); } // stop idling; redraw only when something changes
      else if (jank > 14) { api.stop(); opts.onFail?.(); return; } // hopeless: leave the still image up
    }
    const still = reduce || calm || resting; drew = false;
    const k = reduce ? 1 : 1 - Math.exp(-dt * 7);
    let moving = 0;
    for (const n in goal) { const v = cur[n] ?? goal[n], q = v + (goal[n] - v) * k; moving += Math.abs(q - v); cur[n] = q; }
    const h1 = reduce ? hoverGoal : hover + clamp(hoverGoal - hover, -dt * 1.7, dt * 1.5); moving += Math.abs(h1 - hover); hover = h1;
    const tx = tiltX + (my - tiltX) * k * 0.6, ty = tiltY + (mx - tiltY) * k * 0.6; moving += Math.abs(tx - tiltX) + Math.abs(ty - tiltY); tiltX = tx; tiltY = ty;
    dimZ.forEach((v, i) => { const g = focus < 0 || focus === i ? 1 : 0.38; dimZ[i] = v + (g - v) * k; moving += Math.abs(g - v); });
    spin *= Math.exp(-dt * 2.2); rot += spin * dt; moving += Math.abs(spin);
    if (!still) { time += dt; rot += dt * 0.12 * (1 - hover * 0.75); }
    if (still && !dirty && moving < 0.0005) return;
    dirty = false; drew = true; draw(!still && moving < 0.004);
  }

  const api = {
    goal, project, hit, canvas,
    set(o, now) { Object.assign(goal, o); if (now) Object.assign(cur, o); dirty = true; },
    look(on) { hoverGoal = on || pinned ? 1 : 0; dirty = true; },
    pin(on) { pinned = on; hoverGoal = on ? 1 : 0; dirty = true; },
    get pinned() { return pinned; }, get hover() { return hover; },
    pointer(x, y) { if (!reduce) { mx = x; my = y; } },
    spin(v) { spin = v; dirty = true; }, turn(v) { rot += v; dirty = true; },
    focus(i) { if (i !== focus) { focus = i; dirty = true; } },
    /** Screen anchor at the right edge of a zone, for its label. */
    anchor(i, side = 1) { const s = spreadNow(); if (i > 2) return project(side, (i > 3 ? -1 : 1) * (0.2 + 0.46 * s), 0.1); const z = ZONE[i]; return project(side * 1.0, (z.lo + z.hi) / 2 + z.off * s, 0.1); },
    /** Stop idling (used while the lens covers the puck). It still follows the scroll. */
    rest(on) { resting = on; },
    onDraw(fn) { listeners.push(fn); },
    capture(o, t = 4.2, r = 0.5, hv = 0) { size(); Object.assign(cur, goal, o); time = t; rot = r; hover = hv; draw(); return canvas.toDataURL('image/webp', 0.92); },
    stop() { cancelAnimationFrame(raf); },
  };
  Object.assign(cur, S);
  new ResizeObserver(size).observe(canvas); size();
  if ('IntersectionObserver' in window) new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(canvas);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(raf); canvas.classList.remove('live'); });
  if (!opts.capture) raf = requestAnimationFrame(frame);
  return api;
}
