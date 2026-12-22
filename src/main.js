// Progressive enhancement only. Every page can be read in full without this file.

/* Mobile navigation */
const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('site-nav');
if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('open', !open);
    document.querySelector('.site-header').classList.toggle('menu', !open);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      toggle.setAttribute('aria-expanded', 'false');
      nav.classList.remove('open');
      document.querySelector('.site-header').classList.remove('menu');
      toggle.focus();
    }
  });
}

/* Tabs (For Customers). Arrow keys move between tabs; #household / #kirana deep-link. */
document.querySelectorAll('[data-tabs]').forEach((root) => {
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const select = (tab, focus = false) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (move) select(tabs[(i + move + tabs.length) % tabs.length], true);
      if (e.key === 'Home') select(tabs[0], true);
      if (e.key === 'End') select(tabs[tabs.length - 1], true);
    });
  });
  const fromHash = tabs.find((t) => `#${t.id.replace('tab-', '')}` === location.hash);
  select(fromHash || tabs[0]);
});

/* Staggered scroll reveal (skipped when the visitor prefers reduced motion) */
const items = document.querySelectorAll('[data-reveal]');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduce || !('IntersectionObserver' in window)) {
  items.forEach((el) => el.classList.add('in'));
} else {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
  );
  items.forEach((el) => io.observe(el));
}

/* Partner registration: build a pre-filled email. Nothing is stored or sent by the site. */
const reg = document.querySelector('.reg-form');
if (reg) {
  reg.addEventListener('submit', (e) => {
    e.preventDefault();
    const lines = [...reg.querySelectorAll('input[data-label], textarea[data-label]')]
      .filter((el) => el.value.trim())
      .map((el) => `${el.dataset.label}: ${el.value.trim()}`);
    const roles = [...reg.querySelectorAll('input[name="role"]:checked')].map((el) => el.value);
    if (roles.length) lines.push(`Could take part in: ${roles.join(', ')}`);
    location.href = `mailto:${reg.dataset.mailto}?subject=${encodeURIComponent(reg.dataset.subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
  });
}

/* The magnified reactions. Loaded when first needed. */
const STEPS = { iron: [0.4, 0.66], arsenic: [0.34, 0.62], lead: [0.17, 0.64] }; // where each new step begins
const atoms = async (canvas) => (canvas.atoms ??= (await import('./atoms.js')).createAtoms(canvas, canvas.dataset.atoms));
const markStep = (list, scene, u) => { const k = STEPS[scene].filter((x) => u >= x).length; [...list.children].forEach((el, i) => el.classList.toggle('on', i === k)); };

/* The two glasses (Home): pick one, and test strips show what the eye can't.
   Frames 0-5 lower the strip, 5-7 turn it (see README). */
document.querySelectorAll('[data-glasses]').forEach((box) => {
  const picks = [...box.querySelectorAll('.gl-pick')], cans = picks.map((b) => b.querySelector('canvas')), verdict = box.querySelector('.gl-verdict'), reset = box.querySelector('.gl-reset');
  const lines = JSON.parse(box.dataset.picked), END = [5, 7], quick = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let frames = null, pos = [0, 0], goal = [0, 0], raf = 0, last = 0;
  const load = () => (frames ??= Promise.all([0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const m = new Image(); m.src = `./glass/${i}.webp`; return m.decode().then(() => m); })));
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); load().catch(() => {}); } }, { rootMargin: '200px' }).observe(box);
  const paint = (f) => cans.forEach((c, i) => {
    const x = c.getContext('2d'), k = Math.floor(pos[i]), t = pos[i] - k;
    x.globalAlpha = 1; x.drawImage(f[k], 0, 0, c.width, c.height);
    if (t > 0) { x.globalAlpha = t; x.drawImage(f[k + 1], 0, 0, c.width, c.height); }
    c.classList.add('live');
  });
  const lensOn = (on) => box.querySelectorAll('.gl-lens canvas').forEach(async (c) => { if (on || c.atoms) (await atoms(c)).run(on); });
  const run = (f) => {
    cancelAnimationFrame(raf); last = 0;
    const tick = (now) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
      pos = pos.map((p, i) => { const d = goal[i] - p, v = goal[i] ? (p < 5 ? 5.2 : 1.25) : 14; return quick ? goal[i] : p + Math.sign(d) * Math.min(Math.abs(d), v * dt); });
      paint(f);
      if (pos.some((p, i) => p !== goal[i])) { raf = requestAnimationFrame(tick); return; }
      if (goal[0]) { box.classList.add('tested'); lensOn(true); verdict.textContent = lines[+box.dataset.pick]; reset.hidden = false; }
    };
    raf = requestAnimationFrame(tick);
  };
  picks.forEach((b, i) => b.addEventListener('click', async () => {
    if (box.dataset.pick) return;
    box.dataset.pick = i; b.setAttribute('aria-pressed', 'true');
    goal = [...END];
    try { run(await load()); } catch { box.classList.add('tested'); verdict.textContent = lines[i]; reset.hidden = false; }
  }));
  reset.addEventListener('click', async () => {
    delete box.dataset.pick; box.classList.remove('tested'); picks.forEach((b) => b.setAttribute('aria-pressed', 'false'));
    verdict.textContent = ''; reset.hidden = true; lensOn(false); goal = [0, 0]; picks[0].focus({ preventScroll: true });
    try { run(await load()); } catch { /* the still image is already showing */ }
  });
});

/* A reaction that simply plays while it is on screen (Evidence) */
document.querySelectorAll('[data-play] canvas').forEach((c) => {
  new IntersectionObserver(async (e) => {
    const on = e[0].isIntersecting;
    if (!on && !c.atoms) return;
    const a = await atoms(c);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) a.still(1); else { a.auto = true; a.run(on); }
  }).observe(c);
});

/* The same reactions inside "The chemistry" (How it works): they play while the panel is open */
document.querySelectorAll('details').forEach((d) => {
  const c = d.querySelector('[data-atoms]'), list = d.querySelector('.atom-steps');
  if (!c) return;
  d.addEventListener('toggle', async () => {
    const a = await atoms(c);
    a.auto = true; a.onstep = (u) => markStep(list, c.dataset.atoms, u);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) a.still(1);
    else { a.time = 0; a.run(d.open); }
  });
});

/* ------------------------------------------------------------- the 3D puck */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const range = (v, a, b) => clamp((v - a) / (b - a));
const smooth = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

const stage = document.querySelector('[data-stage]');
const lab = document.querySelector('[data-lab]');
/** Hover, tap, drag and label behaviour shared by both places the puck appears. */
function wire(box, puck, { onZone = () => {}, canHover = () => true, quiet = () => false, side = 1 } = {}) {
  const names = JSON.parse(box.dataset.tags);
  const canvas = puck.canvas;
  const tag = box.querySelector('.puck-tag');
  const area = box.closest('.stage-pin') || box;
  let zone = null, drag = null, moved = 0;
  const point = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r]; };
  area.addEventListener('pointermove', (e) => {
    const [x, y, r] = point(e);
    if (drag) { const d = e.clientX - drag; drag = e.clientX; moved += Math.abs(d); puck.turn(d * 0.008); puck.spin(d * 0.25); return; }
    if (e.pointerType === 'touch') return;
    puck.pointer(clamp((x / r.width) * 2 - 1, -1, 1), clamp((y / r.height) * 2 - 1, -1, 1));
    const over = e.target.closest('a, button') ? null : puck.hit(x, y);
    puck.look(over !== null && canHover());
    zone = over;
    onZone(over === null || over < 0 ? -1 : over);
  });
  area.addEventListener('pointerleave', () => { puck.look(false); puck.pointer(0, 0); zone = null; onZone(-1); });
  canvas.addEventListener('pointerdown', (e) => { if (puck.hit(...point(e)) !== null) { drag = e.clientX; moved = 0; } });
  addEventListener('pointerup', (e) => {
    if (drag !== null && moved < 6 && e.pointerType === 'touch' && canHover()) puck.pin(!puck.pinned);
    drag = null;
  });
  addEventListener('pointercancel', () => { drag = null; });
  puck.onDraw(() => {
    const show = zone !== null && zone >= 0 && !quiet() && (puck.hover > 0.6 || puck.goal.spread > 0.5);
    tag.classList.toggle('on', show);
    if (!show) return;
    const [x, y] = puck.anchor(zone, side), w = canvas.clientWidth;
    if (tag.dataset.z !== String(zone)) { tag.dataset.z = zone; names[zone].forEach((t, i) => { tag.children[i].textContent = t; }); }
    const tx = side < 0 ? Math.max(w * 0.415, x - tag.offsetWidth - 34) : Math.min(x - 40, w - tag.offsetWidth - 16);
    tag.classList.toggle('left', side < 0);
    tag.style.transform = `translate(${tx.toFixed(1)}px, ${(y - tag.offsetHeight / 2).toFixed(1)}px)`;
  });
}

async function mount(box, opts) {
  const { createPuck } = await import('./puck.js');
  const canvas = box.querySelector('canvas');
  const puck = await createPuck(canvas, { ...opts, onFail: () => { canvas.classList.remove('live'); box.classList.remove('is-live'); } });
  if (!puck) return null;
  puck.onDraw(() => { if (!canvas.classList.contains('live')) { canvas.classList.add('live'); box.classList.add('is-live'); } });
  return puck;
}

/* Scroll scene (Home). The pinned stage is a row of segments, measured in units of scroll.
   Each layer has two: the layer itself, then its reaction under the lens. */
const SEG = { hero: 0.6, open: 0.7, z0: 1.1, a0: 2.4, mesh: 1.25, z1: 1.1, a1: 2.4, z2: 1.1, a2: 2.4, close: 0.8, end: 0.6 };
if (stage) {
  const pin = stage.querySelector('.stage-pin');
  const beats = [...stage.querySelectorAll('.beat')];
  const header = document.querySelector('.site-header');
  const peek = stage.querySelector('.peek');
  const canvas = stage.querySelector('.puck canvas');
  const jumps = [...stage.querySelectorAll('.jump button')], jumpBox = stage.querySelector('.jump');
  const names = Object.keys(SEG), T = {};
  let TOTAL = 0;
  for (const n of names) { T[n] = TOTAL; TOTAL += SEG[n]; }
  stage.style.setProperty('--units', TOTAL);
  const BEATS = ['hero', 'z0', 'a0', 'mesh', 'z1', 'a1', 'z2', 'a2', 'end'], JUMPS = ['z0', 'mesh', 'z1', 'z2'];
  const lenses = beats.map((b, i) => { const fig = b.querySelector('.lens'); return fig && { fig, c: fig.firstElementChild, list: b.querySelector('.atom-steps'), seg: BEATS[i], ctl: null }; }).filter(Boolean);
  const PAPER = [241, 237, 228], DEEP = [12, 42, 36];
  let puck = null, last = -1, lensOn = 0;

  // a value that settles on one number per segment: [height looked at, distance, tilt]
  const VIEW = { z0: [0.92, 0.9, 0.24], a0: [0.92, 0.78, 0.24], mesh: [0.64, 0.74, 0.44], z1: [0, 0.9, 0.24], a1: [0, 0.78, 0.24], z2: [-0.92, 0.9, 0.26], a2: [-0.92, 0.78, 0.26] };
  const view = (s, k) => {
    let i = names.findLastIndex((n) => s >= T[n]);
    const at = (j) => (VIEW[names[j]] ?? (j < 2 ? [0.92, 1, 0.24] : [-0.92, 1, 0.26]))[k];
    return i < 1 ? at(0) : lerp(at(i - 1), at(i), smooth(range(s, T[names[i]], T[names[i]] + 0.4)));
  };
  const layout = (s) => {
    const w = innerWidth, h = innerHeight, tall = w <= 800, asp = w / h;
    const open = smooth(range(s, T.open, T.z0)) * (1 - smooth(range(s, T.close, T.end)));
    // how far back the camera sits so the puck fits its half of the screen
    const far = tall ? Math.max(6.4, 4.4 / asp) : Math.max(6.6, 11.4 / asp), near = tall ? Math.max(5.2, 3.75 / asp) : Math.max(5.2, 9.3 / asp);
    return {
      cut: open, spread: open, ty: view(s, 0) * open, ground: 1 - open,
      flow: range(s, T.open, T.open + 0.4) * (1 - range(s, T.close, T.close + 0.4)),
      elev: lerp(0.36, view(s, 2), open), dist: lerp(far, near * (tall ? lerp(1, view(s, 1), 0.4) : view(s, 1)), open),
      sx: tall ? 0 : 0.5, sy: tall ? lerp(-0.4, 0.4, open) : -0.02,
    };
  };

  const render = () => {
    const r = stage.getBoundingClientRect(), s = clamp(-r.top / Math.max(1, r.height - innerHeight)) * TOTAL;
    header.classList.toggle('solid', r.bottom < innerHeight - 2);
    if (Math.abs(s - last) < 0.0005) return;
    last = s;
    const now = names.findLast((n) => s >= T[n]);
    const dark = smooth(range(s, T.open + 0.2, T.open + 0.65)) * (1 - smooth(range(s, T.close + 0.05, T.close + 0.5)));
    pin.style.backgroundColor = `rgb(${PAPER.map((c, i) => Math.round(lerp(c, DEEP[i], dark))).join()})`;
    header.classList.toggle('on-dark', dark > 0.5);
    beats.forEach((b, i) => {
      const n = BEATS[i], a = T[n], e = a + SEG[n], up = n === 'hero' ? 1 : range(s, a, a + 0.2), out = n === 'end' ? 0 : range(s, e - 0.2, e), o = smooth(up) * (1 - smooth(out));
      b.style.opacity = o.toFixed(3);
      b.style.visibility = o > 0.01 ? 'visible' : 'hidden';
      b.style.transform = `translate3d(0, ${((1 - up) * 28 - out * 28).toFixed(1)}px, 0)`;
    });
    lensOn = 0;
    lenses.forEach((l) => {
      const a = T[l.seg], e = a + SEG[l.seg], g = smooth(range(s, a, a + 0.38)) * (1 - smooth(range(s, e - 0.22, e))), u = range(s, a + 0.32, e - 0.28);
      lensOn = Math.max(lensOn, g);
      if (g > 0.01) { l.fig.style.setProperty('--g', g.toFixed(3)); markStep(l.list, l.c.dataset.atoms, u); }
      l.want = g > 0.01; l.u = u;
      if (l.ctl) { l.ctl.u = u; l.ctl.run(l.want); }
      else if (l.want) atoms(l.c).then((x) => { l.ctl = x; x.u = l.u; x.run(l.want); });
    });
    canvas.style.opacity = lensOn > 0.01 ? (1 - lensOn * 0.8).toFixed(3) : '';
    jumpBox.classList.toggle('on', dark > 0.6);
    jumps.forEach((b, i) => { if (now === JUMPS[i] || now === JUMPS[i].replace('z', 'a')) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    if (puck) {
      puck.set(layout(s)); puck.rest(lensOn > 0.95); puck.focus(now === 'mesh' ? 3 : /^[za]\d$/.test(now) ? +now[1] : -1);
      if (s > T.open * 0.8 && puck.pinned) setPin(false);
    }
  };
  jumps.forEach((b, i) => b.addEventListener('click', () => {
    const r = stage.getBoundingClientRect();
    scrollTo({ top: scrollY + r.top + ((T[JUMPS[i]] + 0.45) / TOTAL) * (r.height - innerHeight), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }));
  const setPin = (on) => {
    if (puck) puck.pin(on);
    peek.setAttribute('aria-pressed', String(on));
    peek.textContent = on ? peek.dataset.close : peek.dataset.open;
  };
  peek.addEventListener('click', () => setPin(!(puck && puck.pinned)));
  addEventListener('scroll', () => requestAnimationFrame(render), { passive: true });
  addEventListener('resize', () => { last = -1; render(); });
  render();

  const start = async () => {
    puck = await mount(stage.querySelector('.puck'), { start: layout(last), rot: 0.5 });
    if (!puck) { peek.hidden = true; return; }
    wire(stage.querySelector('.puck'), puck, { side: -1, quiet: () => lensOn > 0.2, canHover: () => last < T.open * 0.8 || last > T.end - 0.1 });
    last = -1; render();
  };
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 60));
  if (document.readyState === 'complete') idle(start); else addEventListener('load', () => idle(start), { once: true });
}

/* The taken-apart puck beside its explanation (How it works) */
if (lab) {
  const box = lab.querySelector('.puck'), list = lab.querySelector('.lab-zones'), items_ = [...list.children];
  const go = new IntersectionObserver(async (en) => {
    if (!en[0].isIntersecting) return;
    go.disconnect();
    const view = () => ({ cut: 1, spread: 0.86, flow: 1, ground: 0, elev: 0.3, dist: Math.max(9.8, 5.4 / (box.clientWidth / box.clientHeight)), ty: 0, sx: box.clientWidth > 520 ? -0.16 : 0, sy: 0 });
    const puck = await mount(box, { start: view(), rot: 0.5 });
    if (!puck) return;
    const focus = (z) => { const i = z > 2 ? -1 : z; puck.focus(i); list.classList.toggle('has-focus', i >= 0); items_.forEach((el, k) => el.classList.toggle('on', k === i)); };
    wire(box, puck, { onZone: focus, canHover: () => false });
    items_.forEach((el, i) => {
      el.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && focus(i));
      el.addEventListener('pointerleave', () => focus(-1));
      el.addEventListener('focusin', () => focus(i));
      el.addEventListener('focusout', () => focus(-1));
    });
    addEventListener('resize', () => puck.set(view()));
  }, { rootMargin: '300px' });
  go.observe(box);
}
