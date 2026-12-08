import BlogCard from "@/components/site/BlogCard";
import EnquiryCta from "@/components/site/EnquiryCta";
import JsonLd from "@/components/site/JsonLd";
import PageHeader from "@/components/site/PageHeader";
import { Section } from "@/components/site/Section";
import { getBlogPosts } from "@/lib/data/blog";
import { breadcrumbSchema } from "@/lib/seo/schema";
import { staticPageMetadata } from "@/lib/seo/metadata";
import { PageSeoJsonLd } from "@/components/site/CustomJsonLd";

export const revalidate = 600;

export const generateMetadata = staticPageMetadata({
  title: "Travel Blog - Guides, Tips & Stories",
  description:
    "Travel guides, visa tips and stories from the Alisha Tours & Travels team in Kottayam - where to go, when to go and what to know before you fly.",
  path: "/blog/",
});

/**
 * /blog/ - every published post, one per row, newest first.
 *
 * One post per row rather than a grid of three: a travel story sells on its
 * photograph and its opening lines, and at a third of the page width there is
 * room for neither. The newest post leads, larger.
 */
export default async function BlogPage() {
  const posts = await getBlogPosts();
  const [latest, ...rest] = posts;

  return (
    <>
      <PageSeoJsonLd path="/blog/" />
      <JsonLd schema={breadcrumbSchema([{ label: "Blog" }])} />

      <PageHeader
        eyebrow="Travel notes"
        title="Guides, tips and stories from the road."
        lead="What we have learned from sending travellers across the world since 2013 - where to go, when to go, and what to sort out before you fly."
        breadcrumbs={[{ label: "Blog" }]}
      />

      <Section className="py-8 sm:py-12">
        <div className="container-page">
          {latest ? (
            <div className="mx-auto max-w-5xl space-y-6 sm:space-y-8">
              <BlogCard post={latest} featured />
              {rest.map((post) => (
                <BlogCard key={post._id} post={post} />
              ))}
            </div>
          ) : (
            <p className="mx-auto max-w-2xl rounded-3xl border border-dashed border-line p-12 text-center text-ink-muted">
              The first posts are on their way.
            </p>
          )}
        </div>
      </Section>

      <Section tone="mist" className="pt-0">
        <div className="container-page">
          <EnquiryCta />
        </div>
      </Section>
    </>
  );
}
