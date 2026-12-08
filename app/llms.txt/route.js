import { getDestinations } from "@/lib/data/destinations";
import { getPackages } from "@/lib/data/packages";
import { getServices } from "@/lib/data/content";
import { getBlogPosts } from "@/lib/data/blog";
import { VISA_PAGES } from "@/lib/content/visa-pages";
import { COUNTRIES } from "@/lib/content/visa-countries";
import { EMAILS, PRIMARY_PHONE, SITE } from "@/lib/site";

/**
 * /llms.txt - a plain-Markdown guide to the site for AI assistants and
 * answer engines (the llmstxt.org convention): who the business is, and
 * links to the pages worth reading. Built from the same data as the sitemap,
 * so new packages, destinations and blog posts appear here by themselves.
 */
export const revalidate = 3600;

const base = SITE.url.replace(/\/$/, "");
const link = (label, path, note) => `- [${label}](${base}${path})${note ? `: ${note}` : ""}`;
const inr = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

export async function GET() {
  const [destinations, packages, services, posts] = await Promise.all([
    getDestinations(),
    getPackages({ limit: 500 }),
    getServices(),
    getBlogPosts(),
  ]);

  const byRegion = (region) => destinations.filter((d) => d.region === region);
  const lines = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.description}`,
    "",
    `IATA-accredited travel agency and TAFI member, founded in ${SITE.founded} by ${SITE.founder}, based in Ettumanoor, Kottayam, Kerala, India. Customized holidays, fixed group departures, honeymoon and family packages, MICE and corporate travel, air tickets, hotels and visa services. Prices are in Indian rupees (INR).`,
    "",
    `Contact: ${PRIMARY_PHONE.display} (phone and WhatsApp), ${EMAILS.primary}. Office hours Monday to Saturday, 9:30 am to 6:00 pm IST.`,
    "",
    "## Main pages",
    link("Home", "/"),
    link("Tour packages", "/packages/", "every package, filterable by destination, budget and duration"),
    link("Fixed departures", "/fixed-departures/", "group tours on set dates at set prices"),
    link("Destinations", "/destinations/"),
    link("Services", "/services/"),
    link("Global visa services", VISA_PAGES.hub.href),
    link("About", "/about/"),
    link("Customer reviews", "/reviews/"),
    link("Blog", "/blog/"),
    link("Contact", "/contact/"),
    "",
    "## Packages",
    ...packages.map((p) =>
      link(
        p.title,
        `/packages/${p.slug}/`,
        [p.durationDays ? `${p.durationDays} days` : "", p.priceFrom ? `from ${inr(p.priceFrom)}` : ""].filter(Boolean).join(", ")
      )
    ),
    "",
    "## International destinations",
    ...byRegion("international").map((d) => link(d.name, `/destinations/international/${d.slug}/`, d.tagline)),
    "",
    "## Domestic destinations (India)",
    ...byRegion("domestic").map((d) => link(d.name, `/destinations/domestic/${d.slug}/`, d.tagline)),
    "",
    "## Services",
    ...services.map((s) => link(s.title, s.href || `/services/${s.slug}/`, s.shortDescription)),
    "",
    "## Visa services",
    link("Tourist visa", VISA_PAGES.tourist.href),
    link("UK & Ireland dependant visa", VISA_PAGES.dependant.href),
    link("UK settlement visa", VISA_PAGES.settlement.href),
    ...COUNTRIES.map((c) => link(`${c.name} tourist visa`, `${VISA_PAGES.tourist.href}${c.slug}/`)),
    ...(posts.length ? ["", "## Blog", ...posts.map((p) => link(p.title, p.href, p.summary))] : []),
    "",
    "## Optional",
    link("Privacy policy", "/privacy-policy/"),
    link("Terms and conditions", "/terms-and-conditions/"),
    link("Sitemap", "/sitemap.xml"),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
