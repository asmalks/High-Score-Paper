import Link from "next/link";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { GkNoteList } from "@/components/public/GkNoteList";
import { CommunityCard } from "@/components/public/CommunityCard";
import type { GkNoteSummary } from "@/lib/data/gk";
import type { CommunityChannel } from "@/lib/data/community";
import type { BreadcrumbItem } from "@/components/public/Breadcrumb";

/** One place's GK: India, a state or a UT. */
export function GkPlaceView({
  title,
  description,
  breadcrumbs,
  notes,
  channels,
  emptyText,
}: {
  title: string;
  description: string;
  breadcrumbs: BreadcrumbItem[];
  notes: GkNoteSummary[];
  channels: CommunityChannel[];
  emptyText: string;
}) {
  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader title={title} description={description} breadcrumbs={breadcrumbs}>
        {notes.length > 0 && (
          <p className="text-xs text-slate-500">
            {notes.length} {notes.length === 1 ? "note" : "notes"}
          </p>
        )}
      </PageHeroHeader>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {notes.length > 0 ? (
          <GkNoteList notes={notes} />
        ) : (
          <div className="bento-card p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-800">{emptyText}</p>
            <p className="text-sm text-slate-500">
              Meanwhile, start with{" "}
              <Link href="/gk/india" className="font-semibold text-[#059669] hover:underline">
                India GK
              </Link>{" "}
              or{" "}
              <Link href="/gk/kerala" className="font-semibold text-[#059669] hover:underline">
                Kerala GK
              </Link>
              .
            </p>
          </div>
        )}
        <CommunityCard channels={channels} />
      </div>
    </div>
  );
}
