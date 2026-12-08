/**
 * Pasted SEO tags -> Next.js metadata.
 *
 * The SEO consultant pastes whatever their tool produced into the "Custom SEO
 * tags" box in the dashboard: a <title>, <meta> tags, a canonical <link>,
 * JSON-LD <script> blocks. Injecting that HTML raw into <head> would let one
 * bad paste break every page (or run a script), so instead it is PARSED:
 *
 *   <title>…</title>                      -> title (used as-is, no brand suffix)
 *   <meta name="description">             -> description
 *   <meta name="keywords">                -> keywords
 *   <meta name="robots">                  -> robots
 *   <meta property="og:…">                -> Open Graph (merged over the defaults)
 *   <meta name="twitter:…">               -> Twitter card (merged over the defaults)
 *   <link rel="canonical" href>           -> canonical URL
 *   any other <meta name|property=…>      -> rendered as that same meta tag
 *   <script type="application/ld+json">   -> structured data, see jsonLdFrom()
 *
 * Anything else (other scripts, styles, iframes) is ignored on purpose.
 */

const decode = (value = "") =>
  value
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .trim();

function attributes(tag) {
  const out = {};
  const rx = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
  let match;
  while ((match = rx.exec(tag))) {
    out[match[1].toLowerCase()] = decode(match[3] ?? match[4] ?? match[5] ?? "");
  }
  return out;
}

/** Parse pasted tags into a plain description of what they set. */
export function parseCustomHead(html) {
  const result = { title: "", description: "", keywords: "", robots: "", canonical: "", og: {}, twitter: {}, other: {} };
  if (!html || typeof html !== "string") return result;

  // Scripts first, and removed, so a "<meta" inside JSON is never read as a tag.
  const withoutScripts = html.replace(/<script\b[\s\S]*?<\/script>/gi, "");

  const title = withoutScripts.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (title) result.title = decode(title[1]);

  for (const [tag] of withoutScripts.matchAll(/<meta\b[^>]*>/gi)) {
    const a = attributes(tag);
    const key = (a.name || a.property || "").trim();
    const content = a.content ?? "";
    if (!key || !content) continue;
    const lower = key.toLowerCase();

    if (lower === "description") result.description = content;
    else if (lower === "keywords") result.keywords = content;
    else if (lower === "robots") result.robots = content;
    else if (lower.startsWith("og:")) result.og[lower.slice(3)] = content;
    else if (lower.startsWith("twitter:")) result.twitter[lower.slice(8)] = content;
    else result.other[key] = content;
  }

  for (const [tag] of withoutScripts.matchAll(/<link\b[^>]*>/gi)) {
    const a = attributes(tag);
    if ((a.rel || "").toLowerCase() === "canonical" && a.href) result.canonical = a.href;
  }

  return result;
}

/**
 * JSON-LD blocks from the pasted tags, as parsed objects. A block that is not
 * valid JSON is skipped rather than rendered broken.
 */
export function jsonLdFrom(html) {
  if (!html || typeof html !== "string") return [];
  const blocks = [];
  const rx = /<script\b[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi;
  for (const [, body] of html.matchAll(rx)) {
    try {
      blocks.push(JSON.parse(body));
    } catch {
      /* invalid JSON-LD - ignored */
    }
  }
  return blocks;
}

/**
 * Lay pasted tags over a page's metadata. Whatever the consultant set wins;
 * whatever they did not set keeps the page's own value.
 */
export function applyCustomHead(metadata, html) {
  const c = parseCustomHead(html);
  const out = { ...metadata };

  if (c.title) out.title = { absolute: c.title };
  if (c.description) out.description = c.description;
  if (c.keywords) out.keywords = c.keywords.split(",").map((k) => k.trim()).filter(Boolean);
  if (c.robots) out.robots = c.robots;
  if (c.canonical) out.alternates = { ...(out.alternates || {}), canonical: c.canonical };

  if (Object.keys(c.og).length) {
    const og = { ...(out.openGraph || {}) };
    for (const [key, value] of Object.entries(c.og)) {
      if (key === "image" || key === "image:url" || key === "image:secure_url") og.images = [{ url: value }];
      else if (key === "site_name") og.siteName = value;
      else if (!key.includes(":")) og[key] = value;
    }
    // Title/description not given for OG fall back to the pasted page ones.
    if (!c.og.title && c.title) og.title = c.title;
    if (!c.og.description && c.description) og.description = c.description;
    out.openGraph = og;
  } else if (out.openGraph && (c.title || c.description)) {
    out.openGraph = {
      ...out.openGraph,
      ...(c.title ? { title: c.title } : {}),
      ...(c.description ? { description: c.description } : {}),
    };
  }

  if (Object.keys(c.twitter).length || c.title || c.description) {
    const tw = { ...(out.twitter || {}) };
    for (const [key, value] of Object.entries(c.twitter)) {
      if (key === "image" || key === "image:src") tw.images = [value];
      else if (!key.includes(":")) tw[key] = value;
    }
    if (!c.twitter.title && c.title) tw.title = c.title;
    if (!c.twitter.description && c.description) tw.description = c.description;
    out.twitter = tw;
  }

  if (Object.keys(c.other).length) out.other = { ...(out.other || {}), ...c.other };

  return out;
}
