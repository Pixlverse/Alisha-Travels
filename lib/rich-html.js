import sanitizeHtml from "sanitize-html";

/**
 * The one gate between the dashboard's rich-text editor and the public site.
 *
 * Blog bodies are stored as HTML and rendered as HTML, so they are cleaned on
 * SAVE to exactly what the editor can produce - headings, paragraphs, lists,
 * quotes, links, alignment, tables - and nothing that can run code or restyle
 * the page. A paste from Word or another website arrives with all sorts of
 * inline styles and spans; those are stripped here too, so every post looks
 * like the site rather than like wherever it was copied from.
 */
const OPTIONS = {
  allowedTags: [
    "h2", "h3", "h4", "p", "br", "hr",
    "strong", "b", "em", "i", "u", "s", "mark", "code", "pre",
    "ul", "ol", "li", "blockquote", "a",
    "table", "thead", "tbody", "tr", "th", "td",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel"],
    th: ["colspan", "rowspan"],
    td: ["colspan", "rowspan"],
    "*": ["style"],
  },
  // Only text alignment survives from inline styles.
  allowedStyles: {
    "*": { "text-align": [/^(left|right|center|justify)$/] },
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  transformTags: {
    // A heading-1 is the post title; any in the body become section headings.
    h1: "h2",
    a: (tagName, attribs) => {
      const external = /^https?:\/\//i.test(attribs.href || "") && !/alishatravels\.in/i.test(attribs.href || "");
      return {
        tagName,
        attribs: {
          href: attribs.href,
          ...(external ? { target: "_blank", rel: "noopener noreferrer" } : {}),
        },
      };
    },
  },
  exclusiveFilter: (frame) => frame.tag === "p" && !frame.text.trim(),
};

export function sanitizeRichHtml(html) {
  return sanitizeHtml(String(html || ""), OPTIONS).trim();
}

/**
 * For the public page: every table in a body gets a scrolling wrapper, so a
 * wide comparison table scrolls sideways on a phone instead of pushing the
 * whole page wider than the screen.
 */
export function wrapTables(html) {
  return String(html || "")
    .replace(/<table(\s[^>]*)?>/g, (tag) => `<div class="rich-table">${tag}`)
    .replace(/<\/table>/g, "</table></div>");
}

/** Plain text of an HTML body - for excerpts, reading time and emptiness checks. */
export function htmlToText(html) {
  return sanitizeHtml(String(html || "").replace(/<\/(p|h\d|li|blockquote)>/gi, " </$1>"), {
    allowedTags: [],
    allowedAttributes: {},
  })
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

export function excerptFrom(html, length = 180) {
  const text = htmlToText(html);
  if (text.length <= length) return text;
  return `${text.slice(0, length).replace(/\s+\S*$/, "")}…`;
}

export function readingMinutes(html) {
  const words = htmlToText(html).split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
