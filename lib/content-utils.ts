/** Utilities for guide/blog content rendering and QA */

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// Authored fragments are public links. Use the rendered id for both contents
// menus, including when the author chose a shorter name than the heading.
function headingId(attributes: string): string | undefined {
  const match = /\sid\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s"'>]+))/i.exec(attributes);
  return match?.[1] ?? match?.[2] ?? match?.[3];
}

export function extractHeadingsFromHtml(html: string): TocHeading[] {
  const headings: TocHeading[] = [];
  const regex = /<h([23])\b([^>]*)>([\s\S]*?)<\/h\1>/gi;
  for (const match of html.matchAll(regex)) {
    const level = Number(match[1]) as 2 | 3;
    const text = match[3].replace(/<[^>]+>/g, '').trim();
    if (!text) continue;
    headings.push({ id: headingId(match[2]) ?? slugifyHeading(text), text, level });
  }
  return headings;
}

export function injectHeadingIds(html: string): string {
  const reserved = new Set<string>();
  for (const tag of html.matchAll(/<[a-z][^>]*>/gi)) {
    const id = headingId(tag[0]);
    if (id) reserved.add(id);
  }
  return html.replace(/<h([23])\b([^>]*)>([\s\S]*?)<\/h\1>/gi, (full, level, attrs, inner) => {
    if (headingId(attrs)) return full;
    const base = slugifyHeading(inner.replace(/<[^>]+>/g, '').trim()) || 'section';
    let id = base;
    for (let n = 2; reserved.has(id); n++) id = base + '-' + n;
    reserved.add(id);
    return `<h${level}${attrs} id="${id}">${inner}</h${level}>`;
  });
}

/** Remove legacy SEO filler blocks before word count / reading time. */
export function stripSummaryBlocks(html: string): string {
  return html.replace(/<div class="summary-block">[\s\S]*?<\/div>/gi, '');
}

export function countWords(html: string): number {
  const text = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!text) return 0;
  return text.split(' ').filter((w) => w.length > 0).length;
}

export function countSubstantiveWords(html: string): number {
  return countWords(stripSummaryBlocks(html));
}

export function countH2Headings(html: string): number {
  return (html.match(/<h2[^>]*>/gi) ?? []).length;
}

export function countInternalLinks(html: string): number {
  return (html.match(/href="\/(?:blog|guides|services|areas)[^"]*"/g) ?? []).length;
}

export function countCitiesMentioned(html: string, cities: readonly string[]): number {
  return cities.filter((c) => html.includes(c)).length;
}

export function estimateReadingTime(wordCount: number): number {
  return Math.max(1, Math.ceil(wordCount / 220));
}
