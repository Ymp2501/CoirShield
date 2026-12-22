// One render function per page. Layout only: all words and numbers come from content.js.
import { site, pages, zones, lifecycle, charts } from '../content.js';
import { esc, fmt, strip, pageHref } from './util.js';
import { COLOURS } from '../atoms.js';
import { housingSvg, fibreSvg, pileSvg, unitChart } from './svg.js';
import { contactLink, HAS_EMAIL } from './layout.js';

const SHOW_V = site.showValidatedResult === true;

/* ------------------------------------------------------------- building blocks */
const rv = (i = 0) => ` data-reveal style="--i:${i}"`;
const btn = (b, cls = 'btn-solid') => `<a class="btn ${cls}" href="${pageHref(b.href)}">${esc(b.label)}</a>`;
const paras = (list) => list.map((x) => `<p>${fmt(x)}</p>`).join('');

const section = (id, inner, cls = '') => `
<section class="section ${cls}" aria-labelledby="${id}-h"><div class="wrap">${inner}</div></section>`;

/** Heading on the left, content on the right: the site's main reading layout. */
const aside = (id, h, body, cls = '') =>
  section(id, `<div class="aside"><header${rv()}><h2 id="${id}-h">${fmt(h.title)}</h2>${h.lead ? `<p class="lead">${fmt(h.lead)}</p>` : ''}</header><div>${body}</div></div>`, cls);

const pageHero = (h, extra = '') => `
<section class="page-hero" aria-labelledby="page-h"><div class="wrap">
  <h1 id="page-h">${fmt(h.title)}</h1>
  <div class="page-hero-side"><p class="lead">${fmt(h.lead)}</p>${extra}</div>
</div></section>`;

/** Ruled rows: a term, then what there is to say about it. */
const rows = (items, k = 'title', v = 'text') => `
<dl class="rows">${items.map((x, i) => `<div${rv(Math.min(i, 5))}><dt>${fmt(x[k])}</dt><dd>${fmt(x[v])}${x.source ? `<span class="source">${fmt(x.source)}</span>` : ''}</dd></div>`).join('')}</dl>`;

const steps = (list) => `
<ol class="steps">${list.map((s, i) => `<li${rv(Math.min(i, 5))}><h3>${fmt(s.title)}</h3><p>${fmt(s.text)}</p></li>`).join('')}</ol>`;

const prices = (list) => `
<ul class="prices">${list.map((o) => `<li${o.good ? ' class="main"' : ''}><h3>${fmt(o.title)}</h3><p class="price">${fmt(o.price)}</p><p>${fmt(o.note)}</p></li>`).join('')}</ul>`;

const table = (t, caption) => `
<div class="table-wrap" role="region" aria-label="${esc(caption)}" tabindex="0"><table>
  <thead><tr>${t.columns.map((c) => `<th scope="col">${fmt(c)}</th>`).join('')}</tr></thead>
  <tbody>${t.rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td data-label="${esc(strip(t.columns[i]))}">${fmt(c)}</td>` : `<th scope="row">${fmt(c)}</th>`)).join('')}</tr>`).join('')}</tbody>
</table></div>`;

const zoneText = (z) => z.target + (SHOW_V && z.validatedTarget ? ` ${z.validatedTarget}` : '');
const chemistry = (z) => `
<details><summary>${esc(z.chemistryTitle)}<span class="sr-only"> of ${esc(z.label)}</span></summary>${paras([...z.chemistry, ...(SHOW_V && z.validatedChemistry ? [z.validatedChemistry] : [])])}
<div class="closer">${lens(z.atoms)}<div>${reaction(z.atoms)}</div></div></details>`;

/** The magnified view of a reaction (drawn by atoms.js) and the words that go with it. */
const lens = (a) => `<figure class="lens"><canvas data-atoms="${a.scene}" role="img" aria-label="${esc(a.alt)}"></canvas></figure>`;
const reaction = (a) => `
<ol class="atom-steps">${a.steps.map((x) => `<li><h4>${fmt(x.title)}</h4><p>${fmt(x.text)}</p></li>`).join('')}</ol>
${[a.equation].flat().map((e) => `<p class="equation">${esc(e)}</p>`).join('')}
<ul class="atom-key">${a.key.map(([c, l]) => `<li><i style="--c:${COLOURS[c]}"></i>${fmt(l)}</li>`).join('')}</ul>
<p class="fine model-note">${fmt(pages.home.stage.modelNote)}</p>`;

/** The live 3D puck. Images stand in until WebGL starts, and stay if it can't. */
const puck = (alt, still, extra = '') => `
<div class="puck" data-tags="${esc(JSON.stringify([...zones.map((z) => [z.material, z.stops, z.tag]), [pages.home.stage.mesh.name, '', pages.home.stage.mesh.tag], [pages.home.stage.mesh.name, '', pages.home.stage.mesh.tag]]))}">
  <img src="./${still}" alt="${esc(alt)}" width="1100" height="1100" fetchpriority="high">
  <canvas aria-hidden="true"></canvas>
  <p class="puck-tag" aria-hidden="true"><b></b><span></span><small></small></p>
  ${extra}
</div>`;

/* ----------------------------------------------------------------- HOME */
function dots(g) {
  const full = Math.floor(g.over);
  return Array.from({ length: 100 }, (_, i) => `<i class="${i < g.severe ? 'severe' : i < full ? 'over' : i === full && g.over > full ? 'half' : 'ok'}" style="--i:${i}"></i>`).join('');
}

function home() {
  const p = pages.home, s = p.stage, g = p.glasses, b = p.problem;
  return `
<section class="stage" data-stage aria-labelledby="page-h">
  <div class="stage-pin">
    ${puck(s.alt, 'puck-closed.webp')}
    <div class="beat beat-hero">
      <h1 id="page-h">${s.title.map((l) => `<span>${esc(l)}</span>`).join(' ')}</h1>
      <p class="lead">${fmt(s.sub)}</p>
      <p class="actions">${btn(s.primary)}<button type="button" class="btn btn-line peek" data-open="${esc(s.open)}" data-close="${esc(s.close)}" aria-pressed="false">${esc(s.open)}</button></p>
    </div>
    ${zones.map((z, i) => `
    <div class="beat beat-zone">
      <h2>${fmt(z.head)}</h2>
      <p class="lead">${fmt(z.detail)}</p>
      <p class="fine">${fmt(z.note)}</p>
    </div>
    <div class="beat beat-zone beat-atoms">
      ${lens(z.atoms)}
      <h3>${fmt(z.atoms.title)}</h3>
      ${reaction(z.atoms)}
    </div>${i ? '' : `
    <div class="beat beat-zone beat-mesh">
      <h2>${fmt(s.mesh.title)}</h2>
      <p class="lead">${fmt(s.mesh.text)}</p>
      <ul class="points">${s.mesh.points.map((x) => `<li><h3>${fmt(x.title)}</h3><p>${fmt(x.text)}</p></li>`).join('')}</ul>
    </div>`}`).join('')}
    <div class="beat beat-end">
      <h2>${fmt(s.end.title)}</h2>
      <p class="lead">${fmt(s.end.text)}</p>
      <p class="actions">${btn(s.secondary, 'btn-line')}</p>
    </div>
    <div class="jump" role="group" aria-label="${esc(s.stepsLabel)}">${s.steps.map((x) => `<button type="button">${esc(x)}</button>`).join('')}</div>
  </div>
</section>

${section('glasses', `
<div class="glasses" data-glasses data-picked="${esc(JSON.stringify(g.picked))}">
  <div class="glasses-copy"${rv()}>
    <h2 id="glasses-h">${fmt(g.title)}</h2>
    <p class="lead">${fmt(g.text)}</p>
    <div class="gl-result" aria-live="polite"><p class="gl-verdict"></p><p class="gl-after">${fmt(g.after)}</p></div>
    <p class="gl-static">${fmt(g.staticText)}</p>
    <button type="button" class="btn btn-line gl-reset" hidden>${esc(g.resetButton)}</button>
  </div>
  <figure${rv(1)}>
    <div class="gl-pair">${g.labels.map((l, i) => `
      <div class="gl-one">
        <button type="button" class="gl-pick" aria-pressed="false">
          <span class="gl-pic"><img src="./glass/0.webp" alt="${esc(g.alt)}" width="600" height="834" loading="lazy" decoding="async"><canvas width="600" height="834" aria-hidden="true"></canvas></span>
          <b>${esc(g.pick)} ${esc(l)}</b>
        </button>
        <figure class="lens gl-lens"><canvas data-atoms="${i ? 'tainted' : 'clean'}" role="img" aria-label="${esc(g.lensAlt[i])}"></canvas></figure>
        <p class="gl-cap"><b>${fmt(g.results[i])}</b>${fmt(g.lens[i])}</p>
      </div>`).join('')}
    </div>
    <figcaption>${fmt(g.note)}</figcaption>
  </figure>
</div>`)}

${section('scale', `
<div class="scale">
  <div${rv()}>
    <h2 id="scale-h" class="huge">${fmt(b.big.value)}</h2>
    <p class="scale-text">${fmt(b.big.text)}</p>
    <p class="source">${fmt(b.big.source)}</p>
  </div>
  <figure${rv(1)}>
    <div class="dots" role="img" aria-label="${esc(b.grid.alt)}">${dots(b.grid)}</div>
    <figcaption><ul>${b.grid.key.map((k) => `<li><i class="${k.cls}"></i>${fmt(k.label)}</li>`).join('')}</ul></figcaption>
  </figure>
</div>
${rows(b.facts, 'label', 'value')}`, 'tint')}

${section('journey', `
<h2 id="journey-h" class="wide"${rv()}>${fmt(p.journey.title)}</h2>
<ol class="trio">${p.journey.steps.map((x, i) => `<li${rv(i)}><h3>${fmt(x.title)}</h3><p>${fmt(x.text)}</p></li>`).join('')}</ol>
<p class="actions">${btn(p.journey.cta, 'btn-line')}</p>
<p class="honest"${rv()}>${fmt(p.honest)}</p>`)}

${section('more', `
<h2 id="more-h" class="sr-only">${fmt(p.cta.title)}</h2>
<ul class="index">${p.cta.links.map((l) => `<li><a href="${pageHref(l.href)}"><span>${esc(l.label)}</span><small>${esc(l.note)}</small></a></li>`).join('')}</ul>`, 'deep')}`;
}

/* --------------------------------------------------------- HOW IT WORKS */
function how() {
  const p = pages.how, m = p.model, d = p.device;
  return `
${pageHero(p.hero)}

${section('model', `
<div class="lab" data-lab>
  ${puck(pages.home.stage.alt, 'puck-apart.webp')}
  <div class="lab-text">
    <h2 id="model-h">${fmt(m.title)}</h2>
    <p class="lead">${fmt(m.order.text)}</p>
    <ol class="lab-zones">${zones.map((z, i) => `
      <li data-zone="${i}">
        <h3>${fmt(z.name)}</h3>
        <p>${fmt(z.plain)}</p>
        <p class="fine">${fmt(zoneText(z))}</p>
        ${chemistry(z)}
      </li>`).join('')}
    </ol>
  </div>
</div>`, 'tint')}

${section('device', `
<div class="device">
  <figure>${housingSvg(d)}</figure>
  <div>
    <h2 id="device-h">${fmt(d.title)}</h2>
    <p class="lead">${fmt(d.lead)}</p>
    <ul class="parts">${d.parts.map((x) => `<li><b>${esc(x.key)}</b><div><h3>${fmt(x.name)}</h3><p>${fmt(x.text)}</p></div></li>`).join('')}</ul>
  </div>
</div>
<dl class="figures">${[...d.facts, { label: m.capacity.title, value: m.capacity.value }, { label: m.window.title, value: m.window.value }].map((f, i) => `<div${rv(i)}><dt>${fmt(f.label)}</dt><dd>${fmt(f.value)}</dd></div>`).join('')}</dl>
<div class="cols"><p>${fmt(m.capacity.text)}</p><p>${fmt(m.window.text)}</p></div>`)}

${aside('influent', { title: m.influent.title, lead: m.influent.text }, `${rows(m.influent.rows, 'label', 'value')}<p class="source">${fmt(m.influent.source)}</p>`)}
${aside('life', p.lifecycle, steps(lifecycle.steps), 'tint')}
${aside('scope', p.scope, rows(p.scope.items, 'name', 'reason'))}
${aside('monitoring', p.monitoring, rows(p.monitoring.items), 'tint')}`;
}

/* -------------------------------------------------------- USING IT */
function customers() {
  const p = pages.customers;
  return `
${pageHero(p.hero, `<p class="fine">${fmt(p.hero.notice)}</p>`)}
<div class="section section-first"><div class="wrap" data-tabs>
  <div class="tablist" role="tablist" aria-label="${esc(p.tabsLabel)}">
    ${p.tabs.map((t, i) => `<button type="button" role="tab" id="tab-${t.id}" aria-controls="panel-${t.id}" aria-selected="${i === 0}">${esc(t.label)}</button>`).join('')}
  </div>
  ${p.tabs.map((t) => `
  <section class="tabpanel" role="tabpanel" id="panel-${t.id}" aria-labelledby="tab-${t.id}" tabindex="0">
    <div class="aside">
      <header><h2>${fmt(t.title)}</h2><p class="lead">${fmt(t.intro)}</p></header>
      <div>${steps(t.steps)}</div>
    </div>
    <div class="aside">
      <header><h2>${fmt(t.pricesTitle || t.earnTitle)}</h2>${t.pricesNote ? `<p class="lead">${fmt(t.pricesNote)}</p>` : ''}</header>
      <div>${prices(t.prices || t.earn)}</div>
    </div>
    <div class="aside">
      <header><h2>${fmt(t.notesTitle)}</h2></header>
      <ul class="notes">${t.notes.map((n) => `<li>${fmt(n)}</li>`).join('')}</ul>
    </div>
  </section>`).join('')}
</div></div>
${HAS_EMAIL ? aside('help', p.help, `<p>${contactLink(site.footer.contactLabel)}</p>`, 'tint') : ''}`;
}

/* -------------------------------------------------------------- EVIDENCE */
function evidence() {
  const p = pages.evidence, r = p.result, f = p.fibres, m = p.month, l = p.limit, c = charts.carboxylate;
  const forks = (x) => Math.round(x * 10), GOLD = ['#fff0b8', '#d8b84a', '#7d5c0c'], PALE = ['#ffffff', '#dfe9e2', '#7d928a'];
  const hero = `
<section class="ev-hero" aria-labelledby="page-h">
  <img class="ev-coir" src="./coir.webp" alt="${esc(r.alt)}" width="1600" height="710" fetchpriority="high">
  <div class="wrap">
    <div class="ev-copy">
      <h1 id="page-h">${fmt(r.title)}</h1>
      <p class="ev-num"><b>${c.measured.value}</b><span>${esc(c.unit)}</span></p>
      <p class="lead">${fmt(r.what)} ${fmt(r.scale)}</p>
    </div>
    <div class="ev-lens"><figure class="lens" data-play><canvas data-atoms="lead" role="img" aria-label="${esc(zones[2].atoms.alt)}"></canvas></figure><p>${fmt(r.lensNote)}</p></div>
  </div>
</section>
${section('fibres', `
<header class="duo"${rv()}><h2 id="fibres-h">${fmt(f.title)}</h2><p class="lead">${fmt(f.lead)}</p></header>
<div class="fibres">
  <figure${rv()}>${fibreSvg('fa', forks(c.measured.value), forks(c.measured.value), 13, `${strip(f.ours)}: ${c.measured.value} ${c.unit}, drawn as ${forks(c.measured.value)} forks.`)}<figcaption><b>${c.measured.value}</b> <span>${fmt(f.ours)}</span></figcaption></figure>
  <figure${rv(1)}>${fibreSvg('fb', forks(c.benchmark.low), forks(c.benchmark.high), 13, `${strip(f.theirs)}: ${c.benchmark.low.toFixed(1)} to ${c.benchmark.high} ${c.unit}, drawn as ${forks(c.benchmark.low)} forks and ${forks(c.benchmark.high) - forks(c.benchmark.low)} fainter ones.`)}<figcaption><b>${c.benchmark.low.toFixed(1)}–${c.benchmark.high}</b> <span>${fmt(f.theirs)}<small>${esc(f.source)}</small></span></figcaption></figure>
</div>
<div class="cols ev-notes">${f.notes.map((x) => `<div><h3>${fmt(x.title)}</h3><p>${fmt(x.text)}</p></div>`).join('')}</div>`, 'tint')}`;
  return `
${SHOW_V ? hero : pageHero(p.hero)}
${section('month', `
<header class="duo"${rv()}><h2 id="month-h">${fmt(m.title)}</h2><p class="lead">${fmt(m.lead)}</p></header>
<div class="month">
<div class="days" role="img" aria-label="${esc(m.alt)}"${rv()}>${Array.from({ length: 30 }, (_, i) => `<i style="--i:${i}"><img src="./glass/day.webp" alt="" width="236" height="401" loading="lazy"></i>`).join('')}</div>
<div class="spans">
  ${m.figures.map((x) => `<div><b>${fmt(x.value)}</b><p>${fmt(x.text)}</p></div>`).join('')}
</div>
</div>`)}
${section('limit', `
<header class="duo"${rv()}><h2 id="limit-h" class="ev-big">${fmt(l.title)}</h2><p class="lead">${fmt(l.lead)}</p></header>
<ul class="piles">${l.piles.map((x, i) => `<li${rv(i)}>${pileSvg(`pile${i}`, x.n, x.n > 100 ? 30 : 10, i === l.piles.length - 1 ? PALE : GOLD)}<div><b>${fmt(x.value)}</b><p>${fmt(x.text)}</p></div></li>`).join('')}</ul>
<div class="caps">${l.groups.map((g, k) => `<div${rv(k)}><h3>${fmt(g.title)}</h3><dl>${g.items.map((x) => `<div><dt>${fmt(x.name)}</dt><dd>${fmt(x.value)}<small>${esc(l.unit)}</small></dd></div>`).join('')}</dl></div>`).join('')}</div>
<div class="cols ev-foot"><p>${fmt(l.note)}</p><p class="source">${fmt(l.limitSource)}. ${fmt(l.source)}</p></div>`, 'deep')}
${section('path', `
<h2 id="path-h"${rv()}>${fmt(p.path.title)}</h2>
<ol class="path"${rv()}>${p.path.steps.map((x) => `<li><h3>${fmt(x.title)}</h3><p>${fmt(x.text)}</p></li>`).join('')}</ol>
<p class="ev-close"${rv()}>${fmt(p.path.close)}</p>`)}`;
}

/* -------------------------------------------------------------- BUSINESS */
function business() {
  const p = pages.business, talks = p.research.conversations;
  return `
${pageHero(p.hero)}
${aside('gtm', p.gtm, steps(p.gtm.steps), 'tint')}
${section('pricing', `<header class="duo"${rv()}><h2 id="pricing-h">${fmt(p.pricing.title)}</h2><p class="lead">${fmt(p.pricing.lead)}</p></header>${prices(p.pricing.options)}`)}
${section('unit', `
<div class="result">
  <div>${unitChart(charts.unit)}</div>
  <div class="result-text"><h2 id="unit-h">${fmt(p.unit.title)}</h2>${paras(p.unit.paras)}<h3>${fmt(p.pricing.streamsTitle)}</h3>${paras(p.pricing.streams)}</div>
</div>`, 'tint')}
${aside('market', { title: p.market.title, lead: p.market.paras[0] }, `${rows(p.market.facts, 'label', 'value')}`)}
${talks.length ? aside('research', p.research, rows(talks.map((c) => ({ title: `${c.who}, ${c.when}`, text: `${c.said} ${c.learned}` })))) : ''}
${section('competition', `<header class="duo"${rv()}><h2 id="competition-h">${fmt(p.competition.title)}</h2><p class="lead">${fmt(p.competition.lead)}</p></header>${table(p.competition, p.competition.title)}<p class="after">${fmt(p.competition.signal)}</p>`, 'tint')}
${aside('eol', p.eol, `<div class="prose">${paras(p.eol.paras)}</div>`)}
${aside('advantage', p.advantage, `<div class="prose"><p>${fmt(p.advantage.text)}</p><p>${fmt(p.advantage.note)}</p></div>`)}
${aside('impact', p.impact, rows(p.impact.items), 'tint')}
${aside('risks', p.risks, rows(p.risks.items))}`;
}

/* ------------------------------------------------------------------ TEAM */
function team() {
  const p = pages.team, m = p.members, v = p.mvv, who = [...m.list, ...(m.coach ? [m.coach] : [])];
  return `
<section class="tm-hero" aria-labelledby="page-h">
  <div class="wrap">
    <header class="tm-top"><h1 id="page-h">${fmt(p.hero.title)}</h1><p class="lead">${fmt(p.hero.lead)}</p></header>
    <h2 class="sr-only">${fmt(m.title)}</h2>
    <ul class="crew">${who.map((x, i) => `
      <li${x.founder ? ' class="founder"' : ''}${rv(i)}>
        ${x.image ? `<img src="./team/${esc(x.image)}" alt="${esc(x.alt || '')}" width="720" height="960"${i ? '' : ' fetchpriority="high"'}>` : ''}
        <h3>${fmt(x.name)}</h3><p class="crew-role">${x.founder ? `${fmt(m.founderLabel)}, ` : ''}${fmt(x.role)}</p>${x.resp ? `<p>${fmt(x.resp)}</p>` : ''}
      </li>`).join('')}</ul>
    <p class="fine crew-note">${fmt(m.caption)}</p>
  </div>
</section>
${section('story', `
<div class="tm-story"><h2 id="story-h"${rv()}>${fmt(p.story.title)}</h2><div${rv(1)}>${paras(p.story.paras)}</div></div>`, 'tint')}
${section('vision', `
<div class="tm-vision"><h2 id="vision-h"${rv()}>${fmt(v.vision.title)}</h2><p class="tm-say"${rv()}>${fmt(v.vision.text)}</p>
<div class="tm-mission"${rv()}><h3>${fmt(v.mission.title)}</h3><p>${fmt(v.mission.text)}</p></div></div>`, 'deep')}
${section('values', `
<h2 id="values-h"${rv()}>${fmt(v.valuesTitle)}</h2>
<ul class="tm-values">${v.values.map((x, i) => `<li${rv(i)}><h3>${fmt(x.title)}</h3><p>${fmt(x.text)}</p></li>`).join('')}</ul>`)}
${HAS_EMAIL ? aside('contact', { title: p.contact.title, lead: p.contact.text }, `<p>${contactLink(p.contact.button)}</p>`, 'tint') : ''}`;
}

/* -------------------------------------------------------------- PARTNERS */
function partners() {
  const p = pages.partners, f = p.form;
  const field = (x) => `
      <div class="field"><label for="f-${x.name}">${fmt(x.label)}${x.required ? ' <span aria-hidden="true">*</span>' : ''}</label>
      <input id="f-${x.name}" name="${x.name}" type="${x.type}" data-label="${esc(x.label)}"${x.required ? ' required' : ''}${x.autocomplete ? ` autocomplete="${x.autocomplete}"` : ''}></div>`;
  const form = f.externalFormUrl
    ? `<p><a class="btn btn-solid" href="${esc(f.externalFormUrl)}" rel="noopener noreferrer">${esc(f.externalFormLabel)}</a></p>`
    : `<form class="reg-form" action="mailto:${esc(site.contactEmail)}" method="post" enctype="text/plain" data-mailto="${esc(site.contactEmail)}" data-subject="${esc(f.subject)}">
      <p class="fine">${fmt(f.requiredNote)}</p>
      <div class="field-grid">${f.fields.map(field).join('')}</div>
      <fieldset class="field"><legend>${fmt(f.rolesLabel)}</legend>${f.roles.map((x) => `<label class="check"><input type="checkbox" name="role" value="${esc(x)}"><span>${fmt(x)}</span></label>`).join('')}</fieldset>
      <div class="field"><label for="f-message">${fmt(f.messageLabel)}</label><textarea id="f-message" name="message" rows="4" data-label="${esc(f.messageLabel)}"></textarea></div>
      <p><button class="btn btn-solid" type="submit">${esc(f.submit)}</button></p>
      <p class="fine">${fmt(f.privacy)}${HAS_EMAIL ? '' : ` ${fmt(f.noEmail)}`}</p>
    </form>`;
  return `
${pageHero(p.hero, `<p class="fine">${fmt(p.hero.notice)}</p>`)}
${aside('role', p.role, rows(p.role.items), 'tint')}
${aside('register', f, form)}
${aside('next', p.next, steps(p.next.steps), 'tint')}`;
}

export const PAGE_MAP = {
  index: { data: pages.home, render: home, bodyClass: 'home' },
  'how-it-works': { data: pages.how, render: how, bodyClass: '' },
  customers: { data: pages.customers, render: customers, bodyClass: '' },
  evidence: { data: pages.evidence, render: evidence, bodyClass: '' },
  business: { data: pages.business, render: business, bodyClass: '' },
  team: { data: pages.team, render: team, bodyClass: '' },
  partners: { data: pages.partners, render: partners, bodyClass: '' },
};
