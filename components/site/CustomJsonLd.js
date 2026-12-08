import JsonLd from "./JsonLd";
import { jsonLdFrom } from "@/lib/seo/customHead";
import { getPageSeo } from "@/lib/data/seo";

/**
 * JSON-LD blocks pasted into a "Custom SEO tags" box. Metadata (title, meta
 * tags, canonical) is applied in generateMetadata; structured data cannot be,
 * so it is rendered here, in the page body, where Google reads it just the same.
 */
export default function CustomJsonLd({ html }) {
  const blocks = jsonLdFrom(html);
  return blocks.length ? <JsonLd schema={blocks} /> : null;
}

/** The same, for a fixed page's record in the dashboard's "Page SEO" section. */
export async function PageSeoJsonLd({ path }) {
  const seo = await getPageSeo(path);
  return seo?.seoHead ? <CustomJsonLd html={seo.seoHead} /> : null;
}
