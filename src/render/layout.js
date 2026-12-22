// Shared page chrome: <head> tags, header, footer.
import { site } from '../content.js';
import { esc, fmt, pageHref } from './util.js';
import { logoMark } from './svg.js';

const FONTS = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Mukta:wght@500&family=Syne:wght@600;800&display=swap';
export const HAS_EMAIL = Boolean(site.contactEmail && site.contactEmail.trim());

export function renderHead(page) {
  return [
    // Marks the page as JS-enabled before first paint, so nothing is ever hidden without JS.
    "<script>document.documentElement.classList.add('js')</script>",
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}">`,
    site.noindex ? '<meta name="robots" content="noindex">' : '',
    '<meta name="theme-color" content="#f1ede4">',
    '<link rel="icon" href="./favicon.svg" type="image/svg+xml">',
    '<link rel="preconnect" href="https://fonts.googleapis.com">',
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
    `<link rel="stylesheet" href="${FONTS}">`,
  ]
    .filter(Boolean)
    .join('\n');
}

const brand = () =>
  `<a class="brand" href="${pageHref('index')}" aria-label="${esc(site.name)} home">${logoMark(28)}<span>${esc(site.name)}</span></a>`;

export function renderHeader(currentId) {
  const links = site.nav
    .filter((n) => n.id !== 'index')
    .map((n) => `<li><a href="${pageHref(n.id)}"${n.id === currentId ? ' aria-current="page"' : ''}>${esc(n.label)}</a></li>`)
    .join('');
  return `
<a class="skip-link" href="#main">${esc(site.skipLink)}</a>
<header class="site-header">
  <div class="header-inner">
    ${brand()}
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">${esc(site.navToggleLabel)}</button>
    <nav id="site-nav" class="site-nav" aria-label="Main"><ul>${links}</ul></nav>
  </div>
</header>`;
}

export const contactLink = (label) => `<a class="btn btn-solid" href="mailto:${esc(site.contactEmail)}">${esc(label)}</a>`;

export function renderFooter() {
  const f = site.footer;
  return `
<footer class="site-footer">
  <div class="wrap footer-inner">
    <div>
      ${brand()}
      <p class="footer-hi">${fmt(site.taglineHi)}</p>
      <p>${fmt(f.school)}</p>
    </div>
    <nav aria-label="Footer"><ul>${site.nav.map((n) => `<li><a href="${pageHref(n.id)}">${esc(n.label)}</a></li>`).join('')}</ul></nav>
    <div class="footer-note">
      <p>${fmt(site.disclaimer)}</p>
      ${HAS_EMAIL ? `<p>${contactLink(f.contactLabel)}</p>` : ''}
      <p>© ${new Date().getFullYear()} ${fmt(f.rights)}</p>
    </div>
  </div>
</footer>`;
}
