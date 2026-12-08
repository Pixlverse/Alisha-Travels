import mongoose from "mongoose";
import { registerModel, seoSchema } from "./_shared.js";

/**
 * SEO for the site's fixed pages - Home, About, Contact, the listing pages -
 * which have no document of their own in the dashboard to hang the fields on.
 * One record per page path; lib/seo/metadata.js applies it on top of the
 * page's built-in title and description.
 */
const pageSeoSchema = new mongoose.Schema(
  {
    path: { type: String, required: true, unique: true, trim: true, index: true },
    /** The page's name in the dashboard list - filled in from lib/seo/pages.js. */
    name: { type: String, trim: true, default: "" },
    ...seoSchema,
  },
  { timestamps: true }
);

export default registerModel("PageSeo", pageSeoSchema);
