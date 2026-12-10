import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail } from "lucide-react";

import BlogCard, { BlogCover, BlogMeta } from "@/components/site/BlogCard";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import CustomJsonLd from "@/components/site/CustomJsonLd";
import EnquiryCta from "@/components/site/EnquiryCta";
import JsonLd from "@/components/site/JsonLd";
import { Section } from "@/components/site/Section";
import WhatsAppIcon from "@/components/site/icons/WhatsAppIcon";
import { FacebookIcon } from "@/components/site/icons/SocialIcons";
import { getBlogPostBySlug, getBlogPosts } from "@/lib/data/blog";
import { pageMetadata } from "@/lib/seo/metadata";
import { wrapTables } from "@/lib/rich-html";
import { ORG_ID, breadcrumbSchema } from "@/lib/seo/schema";
import { SITE } from "@/lib/site";

export const revalidate = 600;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) return {};

  return pageMetadata({
    title: post.metaTitle || post.title,
    description: post.metaDescription || post.summary,
    path: post.href,
    image: post.coverImage?.url,
    imageAlt: post.coverImage?.alt || post.title,
    type: "article",
    customHead: post.seoHead,
  });
}

const absolute = (path) => `${SITE.url.replace(/\/$/, "")}${path}`;

function blogPostingSchema(post) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${absolute(post.href)}#post`,
    headline: post.title,
    description: post.summary,
    url: absolute(post.href),
    mainEntityOfPage: absolute(post.href),
    ...(post.coverImage?.url ? { image: post.coverImage.url } : {}),
    datePublished: new Date(post.date).toISOString(),
    dateModified: new Date(post.updatedAt || post.date).toISOString(),
    author: post.author ? { "@type": "Person", name: post.author } : { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    inLanguage: "en-IN",
  };
}

/**
 * One blog post: title and meta, the cover, then the body at a comfortable
 * reading measure, sharing links, and the next posts to read.
 */
export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const [post, all] = await Promise.all([getBlogPostBySlug(slug), getBlogPosts()]);
  if (!post) notFound();

  const others = all.filter((item) => item.slug !== slug).slice(0, 2);
  const crumbs = [{ label: "Blog", href: "/blog/" }, { label: post.title }];
  const url = encodeURIComponent(absolute(post.href));
  const shareLinks = [
    { label: "Share on WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${post.title} `)}${url}`, icon: WhatsAppIcon },
    { label: "Share on Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${url}`, icon: FacebookIcon },
    { label: "Share by email", href: `mailto:?subject=${encodeURIComponent(post.title)}&body=${url}`, icon: Mail },
  ];

  return (
    <>
      <CustomJsonLd html={post.seoHead} />
      <JsonLd schema={[blogPostingSchema(post), breadcrumbSchema(crumbs)]} />

      <article>
        <header className="relative isolate overflow-hidden border-b border-line bg-gradient-to-b from-brand-50/70 to-white">
          <div className="container-page py-7 sm:py-10">
            <Breadcrumbs items={crumbs} className="mb-6" />
            <div className="mx-auto max-w-3xl text-center">
              <p className="eyebrow justify-center">Travel notes</p>
              <h1 className="mt-4 text-balance-heading text-[2rem] leading-[1.1] font-extrabold tracking-[-0.02em] text-ink sm:text-[2.75rem]">
                {post.title}
              </h1>
              <BlogMeta post={post} className="mt-5 justify-center" />
            </div>
          </div>
        </header>

        <div className="container-page">
          <BlogCover
            post={post}
            priority
            sizes="(min-width: 1024px) 64rem, 100vw"
            className="mx-auto -mt-px aspect-[16/9] max-w-5xl rounded-b-3xl sm:mt-8 sm:rounded-3xl"
          />
        </div>

        <Section className="py-10 sm:py-14">
          <div className="container-page">
            <div
              className="rich-text mx-auto max-w-3xl [&>p:first-child]:text-[1.1875rem] [&>p:first-child]:text-ink sm:[&>p:first-child]:text-xl"
              // Sanitised on save by lib/rich-html.js to a fixed allow-list.
              dangerouslySetInnerHTML={{ __html: wrapTables(post.body) }}
            />

            <footer className="mx-auto mt-12 flex max-w-3xl flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
              <Link
                href="/blog/"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-brand-700 underline-offset-4 hover:underline"
              >
                <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
                All posts
              </Link>
              <div className="flex items-center gap-2">
                <span className="mr-1 text-sm text-ink-muted">Share</span>
                {shareLinks.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex size-9 items-center justify-center rounded-full text-ink-soft ring-1 ring-line transition-colors hover:bg-brand-50 hover:text-brand-800 hover:ring-brand-200"
                  >
                    <span className="sr-only">{label}</span>
                    <Icon className="size-4" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </footer>
          </div>
        </Section>
      </article>

      {others.length ? (
        <Section tone="mist" className="py-10 sm:py-12">
          <div className="container-page">
            <div className="mx-auto max-w-5xl">
              <h2 className="eyebrow">Keep reading</h2>
              <div className="mt-5 space-y-5">
                {others.map((item) => (
                  <BlogCard key={item._id} post={item} headingLevel="h3" />
                ))}
              </div>
            </div>
          </div>
        </Section>
      ) : null}

      <Section tone="mist" className="pt-0">
        <div className="container-page">
          <EnquiryCta />
        </div>
      </Section>
    </>
  );
}
