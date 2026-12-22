// All original artwork: logo, icons, puck cross-section, lifecycle ring, charts.
import { esc, fmt } from './util.js';

/* ------------------------------------------------------------------ LOGO */
// Shield outline holding three bands (the three zones), with a drop leaving the point.
export const logoInner = `
  <path d="M16 2.5 27 6.6v8.2c0 7-4.6 11.6-11 14.7C9.6 26.4 5 21.8 5 14.8V6.6Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
  <path d="M9.2 9.6h13.6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>
  <path d="M9.2 14h13.6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>
  <path d="M10.8 18.4h10.4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M16 21.2c1.5 1.7 2.2 2.8 2.2 3.8a2.2 2.2 0 0 1-4.4 0c0-1 .7-2.1 2.2-3.8Z" fill="currentColor"/>`;

export const logoMark = (size = 30) =>
  `<svg class="logo-mark" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true" focusable="false">${logoInner}</svg>`;

/* --------------------------------------------------------------- HOUSING */
/** Labelled cross-section of the two-chamber gravity filter. d = pages.how.device */
export function housingSvg(d) {
  const call = (k, cx, cy, tx, ty) =>
    `<path d="M${cx} ${cy}L${tx} ${ty}" class="hs-lead"/><g class="hs-call"><circle cx="${cx}" cy="${cy}" r="13"/><text x="${cx}" y="${cy + 4.5}" text-anchor="middle">${esc(k)}</text></g>`;
  const k = d.parts.map((p) => p.key);
  return `
<svg class="housing-svg" viewBox="0 0 360 500" role="img" aria-labelledby="hs-title">
  <title id="hs-title">${esc(d.alt)}</title>
  <!-- lid -->
  <rect x="166" y="26" width="28" height="14" rx="5" class="hs-part"/>
  <rect x="96" y="40" width="168" height="14" rx="7" class="hs-part"/>
  <!-- upper chamber -->
  <rect x="104" y="54" width="152" height="170" rx="8" class="hs-wall"/>
  <rect x="109" y="98" width="142" height="121" rx="4" class="hs-raw"/>
  <path d="M109 80H251" class="hs-plate"/>
  <text x="180" y="150" text-anchor="middle" class="hs-water-lbl">${esc(d.labels.raw)}</text>
  <!-- collar, gasket, puck, support plate -->
  <rect x="126" y="224" width="108" height="74" class="hs-collar"/>
  <rect x="131" y="229" width="7" height="64" rx="2" class="hs-gasket"/>
  <rect x="222" y="229" width="7" height="64" rx="2" class="hs-gasket"/>
  <rect x="140" y="230" width="80" height="18" class="hs-z0"/>
  <rect x="140" y="248" width="80" height="24" class="hs-z1"/>
  <rect x="140" y="272" width="80" height="20" class="hs-z2"/>
  <rect x="140" y="230" width="80" height="62" class="hs-puck"/>
  <path d="M130 297H230" class="hs-plate"/>
  <!-- lower chamber and tap -->
  <rect x="104" y="300" width="152" height="160" rx="8" class="hs-wall"/>
  <rect x="109" y="384" width="142" height="71" rx="4" class="hs-treated"/>
  <text x="180" y="425" text-anchor="middle" class="hs-water-lbl">${esc(d.labels.treated)}</text>
  <path d="M256 436h20" class="hs-tap"/><path d="M282 428v26" class="hs-tap hs-tap-spout"/><path d="M276 426h14" class="hs-tap hs-tap-handle"/>
  <g class="hs-drops" aria-hidden="true"><circle cx="165" cy="322" r="3.5"/><circle cx="180" cy="346" r="3.5"/><circle cx="195" cy="328" r="3.5"/><circle cx="180" cy="370" r="3.5"/></g>
  <!-- puck label -->
  <path d="M74 261H140" class="hs-lead"/>
  <text x="70" y="265.5" text-anchor="end" class="hs-puck-lbl">${esc(d.labels.puck)}</text>
  <!-- callouts, keyed to the parts list -->
  ${call(k[0], 314, 140, 256, 140)}
  ${call(k[1], 46, 80, 109, 80)}
  ${call(k[2], 314, 244, 234, 244)}
  ${call(k[3], 46, 310, 130, 297)}
  ${call(k[4], 314, 400, 256, 400)}
  ${call(k[5], 314, 47, 264, 47)}
</svg>`;
}

/* ----------------------------------------------------------------- CHARTS */

/** A coconut fibre with one carboxylate fork per 0.1 mmol/g. solid = certain, up to total = the top of a range. */
export function fibreSvg(id, solid, total, slots, alt) {
  const W = 1200, H = 210, gap = W / (slots + 1), y = (x) => 150 + Math.sin(x / 190 + 0.6) * 9 + Math.sin(x / 71) * 2.5;
  const line = (dy, k) => `M-20 ${(y(-20) + dy).toFixed(1)}` + Array.from({ length: 41 }, (_, i) => { const x = i * 31; return `L${x} ${(y(x) + dy + Math.sin(x / 37 + k) * 1.6).toFixed(1)}`; }).join('');
  const strands = [['#3f2816', 0, 34], ['#6b4526', -2, 27], ['#8a5c34', -5, 15], ['#a97745', -9, 5], ['#c79a63', -11, 1.6], ['#5a3920', 6, 3], ['#4a2e19', 11, 2]];
  const fork = (i) => {
    const x = gap * (i + 1), b = y(x) - 10, lean = ((i * 37) % 11) - 5, cx = x + lean, cy = b - 46;
    return `<g class="fork${i >= solid ? ' maybe' : ''}" style="--i:${i}"><path d="M${x} ${b}L${cx} ${cy}M${cx} ${cy}l-17 -27M${cx} ${cy}l17 -27" class="fork-bond"/><circle cx="${x}" cy="${b}" r="11" fill="url(#${id}-c)"/><circle cx="${cx}" cy="${cy}" r="12" fill="url(#${id}-c)"/><circle cx="${cx - 17}" cy="${cy - 27}" r="14" fill="url(#${id}-o)"/><circle cx="${cx + 17}" cy="${cy - 27}" r="14" fill="url(#${id}-o)"/><path d="M${cx + 11.5} ${cy - 27}h11" class="fork-minus"/></g>`;
  };
  const ball = (n, a, m, d) => `<radialGradient id="${id}-${n}" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${m}"/><stop offset="1" stop-color="${d}"/></radialGradient>`;
  return `
<svg class="fibre" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(alt)}">
  <defs>${ball('c', '#8d9793', '#4b524f', '#161b19')}${ball('o', '#f3a79c', '#c8463a', '#64180f')}</defs>
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">${strands.map(([c, dy, w], k) => `<path d="${line(dy, k * 2)}" stroke="${c}" stroke-width="${w}"/>`).join('')}</g>
  ${Array.from({ length: total }, (_, i) => fork(i)).join('')}
</svg>`;
}

/** n balls of arsenic, in rows of `cols`. One pattern tile, so 300 cost no more than 10. */
export function pileSvg(id, n, cols, tone) {
  const T = 20, rows = Math.ceil(n / cols), [a, m, d] = tone;
  return `
<svg class="pile" viewBox="0 0 ${cols * T} ${rows * T}" style="--cols:${cols}" aria-hidden="true">
  <defs><radialGradient id="${id}-g" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${m}"/><stop offset="1" stop-color="${d}"/></radialGradient>
  <pattern id="${id}" width="${T}" height="${T}" patternUnits="userSpaceOnUse"><circle cx="${T / 2}" cy="${T / 2}" r="${T / 2 - 1.2}" fill="url(#${id}-g)"/></pattern></defs>
  <rect width="${cols * T}" height="${rows * T}" fill="url(#${id})"/>
</svg>`;
}

/** Where the price of one puck goes. Built from charts.unit. */
export function unitChart(c) {
  const money = (x) => `₹${Number.isInteger(x) ? x : x.toFixed(2)}`;
  return `
<figure class="chart">
  <p class="chart-title">${fmt(c.title)} <b>${fmt(c.priceLabel)}</b></p>
  <div class="split" aria-hidden="true">${c.items.map((i, k) => `<span class="${i.highlight ? 'sg-hi' : `sg-${k}`}" style="flex-grow:${i.value}"></span>`).join('')}</div>
  <dl class="split-key">${c.items.map((i, k) => `<div><dt><i class="${i.highlight ? 'sg-hi' : `sg-${k}`}"></i>${fmt(i.label)}</dt><dd>${money(i.value)}</dd></div>`).join('')}</dl>
  <figcaption>${fmt(c.caption)}</figcaption>
</figure>`;
}
