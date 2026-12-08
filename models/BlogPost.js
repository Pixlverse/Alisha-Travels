import mongoose from "mongoose";
import { imageSchema, seoSchema, registerModel, slugify } from "./_shared.js";

/**
 * A blog post.
 *
 * The brief: "only title and body is needed". Everything else here is either
 * optional or derived - the slug from the title, the card excerpt and reading
 * time from the body, the date from when it was created - so a post can be
 * written and published with nothing but a title and the editor.
 *
 * `body` is HTML from the dashboard's rich-text editor. It is sanitised on save
 * (lib/rich-html.js) to a fixed allow-list of tags, so the public page can
 * render it as stored.
 */
const blogPostSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    body: { type: String, required: true },
    /** Optional. Without one the card and the post header use a typographic panel. */
    coverImage: { type: imageSchema },
    /** Optional. Without one the first ~180 characters of the body are used. */
    excerpt: { type: String, trim: true, default: "", maxlength: 400 },
    author: { type: String, trim: true, default: "" },
    /** Optional. Without one the post is dated when it was created. */
    publishedAt: { type: Date },
    status: { type: String, enum: ["active", "draft"], default: "active", index: true },
    ...seoSchema,
  },
  { timestamps: true }
);

blogPostSchema.index({ status: 1, publishedAt: -1, createdAt: -1 });

blogPostSchema.pre("validate", function () {
  if (!this.slug && this.title) this.slug = slugify(this.title);
});

export default registerModel("BlogPost", blogPostSchema);
