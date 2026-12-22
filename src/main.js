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

/* The two glasses (Home): test strips reveal what the eye can't */
document.querySelectorAll('[data-glasses]').forEach((fig) => {
  const btn = fig.querySelector('.gl-test');
  const out = fig.querySelector('.gl-result');
  if (!btn || !out) return;
  btn.addEventListener('click', () => {
    const on = !fig.classList.contains('tested');
    fig.classList.toggle('tested', on);
    btn.textContent = on ? btn.dataset.reset : btn.dataset.test;
    out.textContent = on ? out.dataset.text : '';
  });
});

/* ------------------------------------------------------------- the 3D puck */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const range = (v, a, b) => clamp((v - a) / (b - a));
const smooth = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

const stage = document.querySelector('[data-stage]');
const lab = document.querySelector('[data-lab]');
const NAMES = [
  ['Iron-removal granules', 'Iron stops here'],
  ['Coconut-shell biochar', 'Arsenic stops here'],
  ['Treated coconut coir', 'Lead stops here'],
];

/** Hover, tap, drag and label behaviour shared by both places the puck appears. */
function wire(box, puck, { onZone = () => {}, canHover = () => true } = {}) {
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
    const show = zone !== null && zone >= 0 && (puck.hover > 0.6 || puck.goal.spread > 0.5);
    tag.classList.toggle('on', show);
    if (!show) return;
    const [x, y] = puck.anchor(zone), w = canvas.clientWidth;
    if (tag.dataset.z !== String(zone)) { tag.dataset.z = zone; tag.children[0].textContent = NAMES[zone][0]; tag.children[1].textContent = NAMES[zone][1]; }
    tag.style.transform = `translate(${Math.min(x - 40, w - tag.offsetWidth - 16).toFixed(1)}px, ${(y - tag.offsetHeight / 2).toFixed(1)}px)`;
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

/* Scroll scene (Home). Progress p runs 0 to 1 over the pinned stage.
   0.00-0.10 hero   0.08-0.24 the shell opens and the layers part, the ground goes dark
   0.24-0.40 iron   0.42-0.58 arsenic   0.60-0.76 lead   0.78-0.92 it closes   0.90-1.00 last word */
if (stage) {
  const pin = stage.querySelector('.stage-pin');
  const beats = [...stage.querySelectorAll('.beat')];
  const header = document.querySelector('.site-header');
  const peek = stage.querySelector('.peek');
  const WINDOWS = [[-1, -0.5, 0.07, 0.12], [0.22, 0.27, 0.38, 0.42], [0.42, 0.46, 0.56, 0.6], [0.6, 0.64, 0.74, 0.78], [0.88, 0.93, 2, 3]];
  const PAPER = [241, 237, 228], DEEP = [12, 42, 36];
  let puck = null, last = -1;

  const layout = (p) => {
    const w = innerWidth, h = innerHeight, tall = w <= 800, asp = w / h;
    const open = smooth(range(p, 0.08, 0.24)) * (1 - smooth(range(p, 0.78, 0.91)));
    const step = smooth(range(p, 0.39, 0.45)) + smooth(range(p, 0.57, 0.63));
    const ty = lerp(0, lerp(0.92, -0.92, step / 2), open);
    // how far back the camera sits so the puck fits its half of the screen
    const far = tall ? Math.max(6.4, 4.4 / asp) : Math.max(6.6, 11.4 / asp), near = tall ? Math.max(5.2, 3.75 / asp) : Math.max(5.2, 9.3 / asp);
    return {
      cut: open, spread: open, ty, flow: range(p, 0.1, 0.2) * (1 - range(p, 0.8, 0.9)), ground: 1 - open,
      elev: lerp(0.36, 0.24, open), dist: lerp(far, near, open),
      sx: tall ? 0 : 0.5, sy: tall ? lerp(-0.4, 0.4, open) : -0.02,
    };
  };

  const render = () => {
    const r = stage.getBoundingClientRect(), p = clamp(-r.top / Math.max(1, r.height - innerHeight));
    header.classList.toggle('solid', r.bottom < 80);
    if (Math.abs(p - last) < 0.00005) return;
    last = p;
    const dark = smooth(range(p, 0.12, 0.2)) * (1 - smooth(range(p, 0.8, 0.88)));
    pin.style.backgroundColor = `rgb(${PAPER.map((c, i) => Math.round(lerp(c, DEEP[i], dark))).join()})`;
    header.classList.toggle('on-dark', dark > 0.5);
    beats.forEach((b, i) => {
      const [a, c, d, e] = WINDOWS[i], o = smooth(range(p, a, c)) * (1 - smooth(range(p, d, e)));
      b.style.opacity = o.toFixed(3);
      b.style.visibility = o > 0.01 ? 'visible' : 'hidden';
      b.style.transform = `translate3d(0, ${((1 - range(p, a, c)) * 28 - range(p, d, e) * 28).toFixed(1)}px, 0)`;
    });
    if (puck) { puck.set(layout(p)); if (p > 0.08 && puck.pinned) setPin(false); }
  };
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
    wire(stage.querySelector('.puck'), puck, { canHover: () => last < 0.08 || last > 0.93 });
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
    const focus = (i) => { puck.focus(i); list.classList.toggle('has-focus', i >= 0); items_.forEach((el, k) => el.classList.toggle('on', k === i)); };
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
