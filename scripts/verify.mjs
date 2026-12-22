// Checks the built site in dist/. Run: npm run build && npm run verify
// 1. internal links resolve   2. every number in content.js carries a source mark (▲ ● ○)
// 3. no marks, status labels, placeholders or banned terms reach the site   4. structure
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
if (!existsSync(dist)) {
  console.error('dist/ not found. Run `npm run build` first.');
  process.exit(1);
}
const htmlFiles = readdirSync(dist).filter((f) => f.endsWith('.html'));
let failures = 0;
const fail = (msg) => {
  failures++;
  console.error('  FAIL ' + msg);
};

/* ---------------------------------------------------------------- 1. links */
console.log('1. Internal links');
let linkCount = 0;
for (const f of htmlFiles) {
  const html = readFileSync(join(dist, f), 'utf8');
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const url = m[1];
    if (/^(https?:|mailto:|data:)/.test(url)) continue;
    linkCount++;
    const [path, hash] = url.split('#');
    if (path) {
      const target = join(dist, path);
      if (!existsSync(target)) {
        fail(`${f}: broken link ${url}`);
        continue;
      }
      if (hash && path.endsWith('.html')) {
        const other = readFileSync(target, 'utf8');
        if (!other.includes(`id="${hash}"`)) fail(`${f}: missing anchor ${url}`);
      }
    } else if (hash && !ids.has(hash)) fail(`${f}: missing anchor #${hash}`);
  }
}
console.log(`  checked ${linkCount} internal links in ${htmlFiles.length} pages`);

/* ------------------------------------------------------- 2. numeral scan */
// Numerals that are names, not quantities, and so need no tag:
const ALLOW = [
  /\bzones? [0-2]\b/gi, // zone names
  /\bTable [23]\b/g, // table names inside BIS IS 10500:2012
  /\bIS 10500(?::2012)?/g, // the standard's identifier
  /\bNSF\/ANSI 53\b/g, // another standard's identifier
  /\bIS 3025 \(Part \d+\)/g, // test-method identifiers
  /\bESP32\b/g, // a part name
  /\bV[1-7]\b/g, // validation test labels
  /\b4th\b/g, // "4th edition" of the WHO guidelines
  /\b(?:19|20)\d\d(?:-\d\d)?\b/g, // years: citations, competition season, copyright
];
const TAG = /[▲●○]/;

console.log('2. Source marks in content.js (team-only, never shown)');
const content = await import(join(root, 'src/content.js'));
let numerals = 0;
// skipped: chemical equations (their digits are not quantities) and the colour names in atoms.key
const walk = (v, path) => {
  if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${path}[${i}]`));
  if (v && typeof v === 'object') return Object.entries(v).forEach(([k, x]) => walk(x, `${path}.${k}`));
  if (typeof v !== 'string' || /\.(id|href|name|type|autocomplete|externalFormUrl|equation|scene)$|\.equation\[\d+\]$|\.key\[\d+\]\[0\]$/.test(path)) return;
  let b = v.replace(/\[\[[^\]]*\]\]/g, ' '); // citations
  for (const re of ALLOW) b = b.replace(re, ' ');
  for (const m of b.matchAll(/\d[\d.,]*/g)) {
    numerals++;
    if (!TAG.test(b.slice(m.index, m.index + m[0].length + 60))) fail(`${path}: unmarked number "${m[0]}" in: ${b.slice(Math.max(0, m.index - 30), m.index + 50)}`);
  }
};
walk({ pages: content.pages, zones: content.zones, charts: content.charts, lifecycle: content.lifecycle }, 'content');
console.log(`  checked ${numerals} numbers`);

/* ------------------------------------------------------- 3. banned terms */
console.log('3. Labels, placeholders and banned terms');
const LABELS = [/[▲●○]/, /\[TBD/i, /\bunvalidated\b/i, /\bpending\b/i, /design target/i, /\bto be measured\b/i, /class="status/];
for (const f of htmlFiles) {
  const html = readFileSync(join(dist, f), 'utf8');
  for (const re of LABELS) if (re.test(html)) fail(`${f}: label or placeholder ${re}`);
}
const BANNED = [
  // names and wording
  'citize', 'boffin', 'two-stage', 'two stage', 'mercerised', 'mercerized', 'coirshield', 'coir shield', 'cartridge',
  'lid on your bucket', 'zero behaviour change', 'patent pending', 'pyrolysis', 'dithizone',
  // retired numbers
  '22–50 year', '3–8 year', 'log kf', '79×', '2.4×', '2.4x', '0.55 mmol', '85% removal', '200 million clay pot',
  '₹26', '₹75 delivered', '₹312',
  // claims we must never make
  'arsenic-free', '100% safe', 'safe to drink', 'certified safe', 'hardness exceeds who',
  'amphibian', 'ecocide', 'mining rig', 'battery',
  // retired team wording
  'swarit garg — ceo', 'ceo · strategy', 'vardaan potdar — cto', 'cto · materials', 'open role', 'role open',
];
const scanFiles = [
  ...htmlFiles.map((f) => join(dist, f)),
  ...readdirSync(join(dist, 'assets')).map((f) => join(dist, 'assets', f)),
];
let hits = 0;
for (const file of scanFiles) {
  const body = readFileSync(file, 'utf8').toLowerCase();
  for (const term of BANNED)
    if (body.includes(term)) {
      hits++;
      fail(`${file.replace(root + '/', '')}: banned term "${term}"`);
    }
}
console.log(`  scanned ${scanFiles.length} files for ${BANNED.length} terms: ${hits} hits`);

/* ---------------------------------------------------------- 4. structure */
console.log('4. Structure');
const { site } = await import(join(root, 'src/content.js'));
for (const f of htmlFiles) {
  const html = readFileSync(join(dist, f), 'utf8');
  let depth = 0;
  for (const m of html.matchAll(/<(\/?)svg\b/g)) {
    depth += m[1] ? -1 : 1;
    if (depth > 1) {
      fail(`${f}: nested <svg>`);
      break;
    }
  }
  const hasNoindex = /<meta name="robots" content="noindex">/.test(html);
  if (hasNoindex !== site.noindex) fail(`${f}: robots meta does not match site.noindex`);
  if ((html.match(/<h1\b/g) || []).length !== 1) fail(`${f}: page must have exactly one <h1>`);
}
console.log(`  no nested <svg>, one <h1> per page, robots noindex = ${site.noindex}`);

console.log(failures ? `\n${failures} problem(s) found.` : '\nAll checks passed.');
process.exit(failures ? 1 : 0);
