import { MessageCircleQuestion, Plus } from "lucide-react";

/**
 * A package's FAQs - the optional "FAQs" section of the package form.
 *
 * Numbered question cards on native <details>, so the answers are in the
 * server HTML (which is what keeps the FAQPage structured data honest), work
 * without JavaScript and open with the keyboard. The panel at the end turns
 * "my question isn't here" into a conversation: `children` carries the
 * page's own enquiry and WhatsApp buttons, already set up for this package.
 *
 * Renders nothing when the package has no FAQs.
 */
export default function PackageFaqs({ faqs = [], id = "package-faqs", children }) {
  if (!faqs.length) return null;

  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-28">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Good to know</p>
          <h2 id={`${id}-heading`} className="mt-2 text-2xl font-semibold text-ink sm:text-3xl">
            Questions about this tour
          </h2>
        </div>
        <p className="text-sm text-ink-muted">
          {faqs.length} {faqs.length === 1 ? "answer" : "answers"}
        </p>
      </div>

      <div className="mt-6 space-y-3">
        {faqs.map((faq, index) => (
          <details
            key={`${faq.question}-${index}`}
            name={`${id}-accordion`}
            className="group rounded-2xl bg-white ring-1 ring-line transition-[box-shadow,background-color] duration-300 open:bg-brand-50/40 open:shadow-[0_18px_40px_-28px_rgba(16,32,42,0.45)] open:ring-brand-200 hover:ring-brand-200"
          >
            <summary className="flex cursor-pointer list-none items-start gap-4 rounded-2xl p-5 text-left focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:outline-none sm:p-6 [&::-webkit-details-marker]:hidden">
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-50 font-sans text-[0.8125rem] font-bold text-brand-700 tabular-nums ring-1 ring-brand-100 transition-colors group-open:bg-brand-600 group-open:text-white group-open:ring-brand-600"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="flex-1 pt-1 font-sans text-base leading-snug font-semibold text-ink sm:text-[1.0625rem]">
                {faq.question}
              </h3>
              <span
                aria-hidden="true"
                className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-line text-ink-muted transition-all duration-300 group-open:rotate-45 group-open:border-brand-300 group-open:bg-white group-open:text-brand-600"
              >
                <Plus className="size-4" />
              </span>
            </summary>
            <div className="-mt-1 px-5 pb-6 pl-[4.25rem] text-[0.9375rem] leading-relaxed whitespace-pre-line text-ink-soft sm:px-6 sm:pl-[4.5rem]">
              {faq.answer}
            </div>
          </details>
        ))}
      </div>

      {children ? (
        <div className="mt-5 flex flex-col gap-4 rounded-2xl bg-mist-50 p-5 ring-1 ring-line sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3">
            <MessageCircleQuestion className="mt-0.5 size-5 shrink-0 text-brand-600" aria-hidden="true" />
            <div>
              <p className="font-semibold text-ink">Still have a question?</p>
              <p className="mt-0.5 text-sm text-ink-muted">Ask us directly - a person replies, usually the same day.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5">{children}</div>
        </div>
      ) : null}
    </section>
  );
}
