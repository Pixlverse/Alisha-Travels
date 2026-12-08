import { cache } from "react";
import { PageSeo } from "@/models";
import { withDb, plain } from "./_helpers";

/** The dashboard's SEO record for one fixed page, or null. */
export const getPageSeo = cache((path) =>
  withDb(async () => {
    const doc = await PageSeo.findOne({ path }).lean();
    return doc ? plain(doc) : null;
  }, null).catch((error) => {
    // SEO overrides must never take a page down.
    console.error("[seo] could not load page SEO for", path, error?.message);
    return null;
  })
);
