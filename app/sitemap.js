import { getDestinations } from "@/lib/data/destinations";
import { getPackages } from "@/lib/data/packages";
import { getCampaigns, getServices } from "@/lib/data/content";
import { getBlogPosts } from "@/lib/data/blog";
import { SITE } from "@/lib/site";
import { VISA_PAGES } from "@/lib/content/visa-pages";
import { COUNTRIES } from "@/lib/content/visa-countries";

/**
 * Dynamic sitemap, served at /sitemap.xml.
 *
 * URLs carry a trailing slash to match `trailingSlash: true` in
 * next.config.mjs and the signed-off sitemap. Submitting the slashless form
 * would list URLs that 308-redirect, which wastes crawl budget.
 *
 * `/admin/*` is absent by construction — nothing under it is enumerated here,
 * and robots.js disallows it as well.
 */
export const revalidate = 3600;

const base = SITE.url.replace(/\/$/, "");
const url = (path) => `${base}${path}`;

export default async function sitemap() {
  const [destinations, packages, services, posts, campaigns] = await Promise.all([
    getDestinations(),
    getPackages({ limit: 500 }),
    getServices(),
    getBlogPosts(),
    getCampaigns(),
  ]);

  const now = new Date();

  /** Static routes, with priorities reflecting how much they actually earn. */
  const staticRoutes = [
    { path: "/", priority: 1.0, changeFrequency: "weekly" },
    { path: "/destinations/", priority: 0.9, changeFrequency: "weekly" },
    { path: "/destinations/international/", priority: 0.8, changeFrequency: "weekly" },
    { path: "/destinations/domestic/", priority: 0.8, changeFrequency: "weekly" },
    { path: "/packages/", priority: 0.9, changeFrequency: "weekly" },
    { path: "/packages/honeymoon/", priority: 0.8, changeFrequency: "weekly" },
    { path: "/packages/family/", priority: 0.8, changeFrequency: "weekly" },
    { path: "/packages/group-tours/", priority: 0.8, changeFrequency: "weekly" },
    // Departures change more often than anything else on the site.
    { path: "/fixed-departures/", priority: 0.9, changeFrequency: "daily" },
    { path: "/fixed-departures/international/", priority: 0.7, changeFrequency: "daily" },
    { path: "/fixed-departures/domestic/", priority: 0.7, changeFrequency: "daily" },
    { path: "/services/", priority: 0.8, changeFrequency: "monthly" },
    // Static routes, not Service documents, so the services loop below does
    // not list them. Visa rules change often, hence monthly.
    { path: VISA_PAGES.hub.href, priority: 0.8, changeFrequency: "monthly" },
    { path: VISA_PAGES.tourist.href, priority: 0.8, changeFrequency: "monthly" },
    { path: VISA_PAGES.dependant.href, priority: 0.8, changeFrequency: "monthly" },
    { path: VISA_PAGES.settlement.href, priority: 0.8, changeFrequency: "monthly" },
    { path: "/about/", priority: 0.7, changeFrequency: "monthly" },
    { path: "/about/ramzi-mohammed-ali/", priority: 0.5, changeFrequency: "yearly" },
    { path: "/reviews/", priority: 0.6, changeFrequency: "weekly" },
    { path: "/gallery/", priority: 0.4, changeFrequency: "monthly" },
    { path: "/blog/", priority: 0.6, changeFrequency: "weekly" },
    { path: "/campaigns/", priority: 0.4, changeFrequency: "monthly" },
    { path: "/privacy-policy/", priority: 0.2, changeFrequency: "yearly" },
    { path: "/terms-and-conditions/", priority: 0.2, changeFrequency: "yearly" },
    { path: "/contact/", priority: 0.8, changeFrequency: "monthly" },
  ].map((route) => ({
    url: url(route.path),
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const destinationRoutes = destinations.map((destination) => ({
    url: url(`/destinations/${destination.region}/${destination.slug}/`),
    lastModified: destination.updatedAt ? new Date(destination.updatedAt) : now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const packageRoutes = packages.map((pkg) => ({
    url: url(`/packages/${pkg.slug}/`),
    lastModified: pkg.updatedAt ? new Date(pkg.updatedAt) : now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const serviceRoutes = services
    // Redirects to /services/global-visa/ (next.config.mjs).
    .filter((service) => service.slug !== "global-tourist-visa")
    .map((service) => ({
      url: url(`/services/${service.slug}/`),
      lastModified: service.updatedAt ? new Date(service.updatedAt) : now,
      changeFrequency: "monthly",
      priority: 0.6,
    }));

  const blogRoutes = posts.map((post) => ({
    url: url(post.href),
    lastModified: post.updatedAt ? new Date(post.updatedAt) : now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const campaignRoutes = campaigns.map((campaign) => ({
    url: url(`/campaigns/${campaign.slug}/`),
    lastModified: campaign.updatedAt ? new Date(campaign.updatedAt) : now,
    changeFrequency: "yearly",
    priority: 0.4,
  }));

  // One page per visa country - built from code, not the database.
  const visaCountryRoutes = COUNTRIES.map((country) => ({
    url: url(`${VISA_PAGES.tourist.href}${country.slug}/`),
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [
    ...staticRoutes,
    ...destinationRoutes,
    ...packageRoutes,
    ...serviceRoutes,
    ...visaCountryRoutes,
    ...campaignRoutes,
    ...blogRoutes,
  ];
}
