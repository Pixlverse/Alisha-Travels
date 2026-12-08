import Link from "next/link";
import Image from "@/components/site/SmartImage";
import { ArrowRight, CalendarDays, Clock3 } from "lucide-react";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * The cover for a post: its photograph, or - since a post needs only a title
 * and a body - a branded panel built from the title, so a post without a
 * photo still looks deliberate in the list.
 */
export function BlogCover({ post, sizes, priority = false, className }) {
  if (post.coverImage?.url) {
    return (
      <div className={cn("relative overflow-hidden bg-mist-100", className)}>
        <Image
          src={post.coverImage.url}
          alt={post.coverImage.alt || post.title}
          fill
          sizes={sizes}
          preload={priority}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
      </div>
    );
  }

  const initial = (post.title || "A").trim().charAt(0).toUpperCase();
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative isolate overflow-hidden bg-[linear-gradient(135deg,var(--brand-700)_0%,var(--brand-900)_100%)]",
        className
      )}
    >
      {/* A chart grid and a dashed flight path - the site's travel motif. */}
      <div className="absolute inset-0 bg-[linear-gradient(rgb(255_255_255/0.07)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.07)_1px,transparent_1px)] bg-[size:2.5rem_2.5rem]" />
      <svg viewBox="0 0 400 300" preserveAspectRatio="none" className="absolute inset-0 size-full text-white/30">
        <path d="M-10 250 C 110 210, 170 90, 410 60" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round" />
      </svg>
      <span className="absolute -right-3 -bottom-10 font-display text-[11rem] leading-none text-white/12 italic transition-transform duration-700 ease-out group-hover:-translate-y-1 sm:text-[13rem]">
        {initial}
      </span>
      <span className="absolute top-5 left-5 font-display text-sm text-white/80 italic">Travel notes</span>
    </div>
  );
}

export function BlogMeta({ post, className, invert = false }) {
  return (
    <p
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.8125rem] font-medium",
        invert ? "text-white/75" : "text-ink-muted",
        className
      )}
    >
      {post.date ? (
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="size-3.5" aria-hidden="true" />
          <time dateTime={new Date(post.date).toISOString().slice(0, 10)}>{formatDate(post.date)}</time>
        </span>
      ) : null}
      <span className="inline-flex items-center gap-1.5">
        <Clock3 className="size-3.5" aria-hidden="true" />
        {post.minutes} min read
      </span>
      {post.author ? <span>By {post.author}</span> : null}
    </p>
  );
}

/**
 * One post as one row: photograph on one side, the story's opening on the
 * other. `featured` (the newest post) is larger and carries a "Latest" tag.
 */
export default function BlogCard({ post, featured = false, headingLevel = "h2" }) {
  const Heading = headingLevel;
  return (
    <article className="group relative">
      <Link
        href={post.href}
        className={cn(
          "grid overflow-hidden rounded-3xl bg-white ring-1 ring-line transition-all duration-300",
          "hover:-translate-y-0.5 hover:shadow-[0_28px_60px_-32px_rgba(16,32,42,0.45)] hover:ring-brand-200",
          "focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none",
          featured ? "md:grid-cols-[1.15fr_1fr]" : "md:grid-cols-[minmax(0,22rem)_1fr]"
        )}
      >
        <BlogCover
          post={post}
          priority={featured}
          sizes={featured ? "(min-width: 768px) 55vw, 100vw" : "(min-width: 768px) 22rem, 100vw"}
          className={cn("aspect-[16/10] md:aspect-auto", featured ? "md:min-h-[24rem]" : "md:min-h-[15rem]")}
        />

        <div className={cn("flex flex-col p-6 sm:p-8", featured && "lg:p-10")}>
          <div className="flex flex-wrap items-center gap-3">
            {featured ? (
              <span className="rounded-full bg-brand-50 px-3 py-1 text-[0.6875rem] font-bold tracking-[0.14em] text-brand-800 uppercase ring-1 ring-brand-100">
                Latest
              </span>
            ) : null}
            <BlogMeta post={post} />
          </div>

          <Heading
            className={cn(
              "mt-4 text-balance-heading leading-[1.15] font-extrabold tracking-[-0.015em] text-ink transition-colors group-hover:text-brand-800",
              featured ? "text-[1.625rem] sm:text-[2rem]" : "text-[1.375rem] sm:text-[1.5rem]"
            )}
          >
            {post.title}
          </Heading>

          {post.summary ? (
            <p
              className={cn(
                "mt-3 leading-relaxed text-ink-soft",
                featured ? "line-clamp-4 text-[1.0625rem]" : "line-clamp-3 text-[0.9375rem]"
              )}
            >
              {post.summary}
            </p>
          ) : null}

          <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold text-brand-700">
            Read the story
            <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </div>
      </Link>
    </article>
  );
}
