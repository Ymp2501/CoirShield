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
const num = (x) => (Number.isInteger(x) ? x.toFixed(1) : String(x));

/** Our measurement against the literature range. Built from charts.carboxylate. */
export function carboxylateChart(c) {
  const m = c.measured, b = c.benchmark, at = (x) => `${((x / c.axisMax) * 100).toFixed(2)}%`;
  return `
<figure class="chart" role="group" aria-label="${esc(`${c.title}. ${m.label}: ${m.value} ${c.unit}. ${b.label}: ${num(b.low)} to ${num(b.high)} ${c.unit}.`)}">
  <div class="gauge" aria-hidden="true">
    <span class="gauge-range" style="left:${at(b.low)};width:${at(b.high - b.low)}"></span>
    <span class="gauge-fill" style="width:${at(m.value)}"></span>
  </div>
  <dl class="gauge-key">
    <div><dt><i class="k-own"></i>${esc(m.label)}</dt><dd>${m.value} ${esc(c.unit)}</dd></div>
    <div><dt><i class="k-lit"></i>${esc(b.label)}</dt><dd>${num(b.low)}–${num(b.high)} ${esc(c.unit)}</dd></div>
  </dl>
  <figcaption>${fmt(c.caption)}</figcaption>
</figure>`;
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
