// Only the four approved-intent campaign codes may cross from portfolio to contact.
// Source metadata remains on the current URL; no storage, tracking or network calls.
const GUIDE_CODES = new Set([
  'fb-dm-sf360-workflow-guide',
  'fb-dm-sf360-enquiry-guide',
  'fb-dm-sf360-quote-guide',
  'fb-dm-sf360-invoice-guide',
]);
const SOURCE_FIELDS = ['utm_source', 'src', 'utm_campaign'];
export function portfolioGuideSource(pageHref) {
  let page;
  try { page = new URL(pageHref); } catch { return null; }
  if (page.origin !== 'https://serviceflow360.com.au' || page.pathname !== '/portfolio/' ||
      page.username || page.password) return null;
  // Fail closed on ambiguous, repeat or conflicting attribution (even identical duplicates).
  const entries = SOURCE_FIELDS.flatMap(key => page.searchParams.getAll(key));
  if (entries.length !== 1 || !GUIDE_CODES.has(entries[0])) return null;
  return entries[0];
}
export function contactHrefForGuide(rawHref, pageHref) {
  const source = portfolioGuideSource(pageHref);
  if (!source || typeof rawHref !== 'string' || !rawHref) return null;
  let page, target;
  try { page = new URL(pageHref); target = new URL(rawHref, page); } catch { return null; }
  if (target.origin !== page.origin || target.username || target.password ||
      target.pathname !== '/contact/' || target.search || target.hash ||
      rawHref.includes('?') || rawHref.includes('#')) return null;
  return '/contact/?src=' + encodeURIComponent(source);
}
export function tagPortfolioContactLinks(document, pageHref) {
  for (const link of document.querySelectorAll('a[href]')) {
    const next = contactHrefForGuide(link.getAttribute('href'), pageHref);
    if (next !== null) link.setAttribute('href', next);
  }
}
