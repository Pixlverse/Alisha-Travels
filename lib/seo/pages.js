import { VISA_PAGES } from "@/lib/content/visa-pages";
import { COUNTRIES } from "@/lib/content/visa-countries";

/**
 * The site's fixed pages - the ones built in code rather than from a
 * dashboard document - as the "Page SEO" section of the dashboard offers them.
 * Packages, destinations, services, campaigns and blog posts carry their own
 * SEO fields on their own forms, so they are not listed here.
 */
export const SEO_PAGES = [
  { path: "/", label: "Home" },
  { path: "/about/", label: "About" },
  { path: "/about/ramzi-mohammed-ali/", label: "Our Founder" },
  { path: "/contact/", label: "Contact" },
  { path: "/destinations/", label: "Destinations" },
  { path: "/destinations/international/", label: "Destinations - International" },
  { path: "/destinations/domestic/", label: "Destinations - Domestic" },
  { path: "/packages/", label: "Packages" },
  { path: "/packages/honeymoon/", label: "Packages - Honeymoon" },
  { path: "/packages/family/", label: "Packages - Family" },
  { path: "/packages/group-tours/", label: "Packages - Group tours" },
  { path: "/fixed-departures/", label: "Fixed Departures" },
  { path: "/fixed-departures/international/", label: "Fixed Departures - International" },
  { path: "/fixed-departures/domestic/", label: "Fixed Departures - Domestic" },
  { path: "/services/", label: "Services" },
  { path: VISA_PAGES.hub.href, label: "Global Visa" },
  { path: VISA_PAGES.tourist.href, label: "Global Visa - Tourist visa" },
  { path: VISA_PAGES.dependant.href, label: "Global Visa - UK & Ireland dependant visa" },
  { path: VISA_PAGES.settlement.href, label: "Global Visa - UK settlement visa" },
  { path: "/blog/", label: "Blog" },
  { path: "/campaigns/", label: "Campaigns" },
  { path: "/reviews/", label: "Customer Reviews" },
  { path: "/gallery/", label: "Gallery" },
  { path: "/privacy-policy/", label: "Privacy Policy" },
  { path: "/terms-and-conditions/", label: "Terms & Conditions" },
  { path: "/pay/", label: "Pay Online" },
  // One page per visa country - built from code, so they have no form of their own.
  ...COUNTRIES.map((country) => ({
    path: `${VISA_PAGES.tourist.href}${country.slug}/`,
    label: `Tourist visa - ${country.name}`,
  })).sort((a, b) => a.label.localeCompare(b.label)),
];
