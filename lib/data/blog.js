import { BlogPost } from "@/models";
import { excerptFrom, readingMinutes } from "@/lib/rich-html";
import { withDb, plain } from "./_helpers";

/**
 * Blog posts for the public site, with the derived fields every view needs:
 * the date shown (publishedAt, else when it was created), the card summary
 * (excerpt, else the opening of the body) and the reading time.
 */
function shape(doc) {
  const post = plain(doc);
  return {
    ...post,
    href: `/blog/${post.slug}/`,
    date: post.publishedAt || post.createdAt,
    summary: post.excerpt || excerptFrom(post.body),
    minutes: readingMinutes(post.body),
  };
}

const NEWEST = { publishedAt: -1, createdAt: -1 };

/** Every published post, newest first. Bodies are dropped - cards never need them. */
export function getBlogPosts({ limit } = {}) {
  return withDb(async () => {
    const docs = await BlogPost.find({ status: "active" }).sort(NEWEST).limit(limit || 0).lean();
    return docs.map((doc) => {
      const { body, ...card } = shape(doc);
      void body;
      return card;
    });
  }, []);
}

export function getBlogPostBySlug(slug) {
  return withDb(async () => {
    const doc = await BlogPost.findOne({ slug, status: "active" }).lean();
    return doc ? shape(doc) : null;
  }, null);
}
