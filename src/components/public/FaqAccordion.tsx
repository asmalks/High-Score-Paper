import { sanitizeRichHtml } from "@/lib/security/sanitize";

export interface FaqItem {
  id: string;
  question: string;
  answer_html: string;
}

export function FaqAccordion({ faqs, heading = "Frequently Asked Questions" }: { faqs: FaqItem[]; heading?: string }) {
  if (!faqs || faqs.length === 0) return null;

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-extrabold text-slate-900">{heading}</h2>
      <div className="rounded-2xl border border-slate-200/80 bg-white divide-y divide-slate-100">
        {faqs.map((faq) => (
          <details key={faq.id} className="group px-6 py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900 text-sm sm:text-base hover:text-[#059669] transition">
              <span>{faq.question}</span>
              <span className="text-lg font-bold text-[#059669] shrink-0 group-open:hidden">+</span>
              <span className="text-lg font-bold text-[#059669] shrink-0 hidden group-open:inline">−</span>
            </summary>
            <div
              className="mt-2.5 text-sm text-slate-500 prose-editorial"
              dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(faq.answer_html) }}
            />
          </details>
        ))}
      </div>
    </section>
  );
}
