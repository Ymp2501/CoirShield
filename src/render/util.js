// Small text helpers shared by every renderer.

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** ▲ ● ○ mark where a number comes from, for the team only. Visitors never see them. */
export const strip = (s) => String(s).replace(/\s?[▲●○]/g, '');

/** Escape text, then apply the small markup set: [[source|url]], {{hi|…}}, **bold**, and drop the source marks. */
export function fmt(s) {
  return esc(strip(s))
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, (_, label, url) => `<a class="src" href="${url}" rel="noopener noreferrer">${label}</a>`)
    .replace(/\[\[([^\]|]+)\]\]/g, (_, label) => `<span class="src">${label}</span>`)
    .replace(/\{\{hi\|([^}]+)\}\}/g, (_, t) => `<span lang="hi" class="hi">${t}</span>`)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

/** Relative link to another page. */
export const pageHref = (id) => `./${id}.html`;
