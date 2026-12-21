import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { ChannelButton } from "@/components/public/CommunityCard";
import { getCommunityChannels, type CommunityChannel } from "@/lib/data/community";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Join Our Telegram and WhatsApp Groups for Government Job Updates",
  description:
    "The official High Score Paper Telegram and WhatsApp groups: new notifications, last-date reminders, daily GK and current affairs, for central exams and each state.",
  path: "/community",
});

const RULES = [
  "We post notifications only after checking them against the official website, with the official link.",
  "No paid promotions, coaching ads or forwards from unknown sources.",
  "Don't share phone numbers, documents or any personal details in the groups.",
  "Our admins will never ask you for money, an OTP or your login details. Anyone who does isn't us.",
  "Be respectful. Questions are welcome; arguments and spam get removed.",
];

function Group({ title, channels }: { title: string; channels: CommunityChannel[] }) {
  if (channels.length === 0) return null;
  return (
    <section className="space-y-3" aria-label={title}>
      <h3 className="text-sm font-bold text-slate-900">{title}</h3>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {channels.map((c) => (
          <li key={c.id}>
            <ChannelButton channel={c} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function CommunityPage() {
  const channels = await getCommunityChannels();
  const general = channels.filter((c) => c.audience === "all_india" || c.audience === "central");
  const regional = channels.filter((c) => c.audience === "state" || c.audience === "ut");
  const byPlace = [...new Set(regional.map((c) => c.placeName ?? "Other"))].sort().map((name) => ({
    name,
    channels: regional.filter((c) => (c.placeName ?? "Other") === name),
  }));
  const byCategory = [...new Set(channels.filter((c) => c.audience === "category").map((c) => c.categoryName ?? "Other"))]
    .sort()
    .map((name) => ({ name, channels: channels.filter((c) => c.audience === "category" && (c.categoryName ?? "Other") === name) }));

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        title="Our Telegram and WhatsApp groups"
        description="New notifications, last-date reminders, daily GK and current affairs, sent to your phone. Pick the groups for your exams and your state."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Community", path: "/community" },
        ]}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <div className="lg:col-span-2 space-y-8 min-w-0">
          {channels.length === 0 ? (
            <div className="bento-card p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-800">Our groups are being set up.</p>
              <p className="text-sm text-slate-500">
                The links will appear here first. Until then, the{" "}
                <Link href="/notifications" className="font-semibold text-[#059669] hover:underline">
                  latest notifications
                </Link>{" "}
                page has everything we post.
              </p>
            </div>
          ) : (
            <>
              <Group title="All India and central exams" channels={general} />
              {byPlace.map((g) => (
                <Group key={g.name} title={g.name} channels={g.channels} />
              ))}
              {byCategory.map((g) => (
                <Group key={g.name} title={g.name} channels={g.channels} />
              ))}
            </>
          )}

          <section aria-labelledby="archive-heading" className="bento-card p-5 sm:p-6 space-y-2">
            <h2 id="archive-heading" className="text-base font-bold text-slate-900">
              Missed a day?
            </h2>
            <p className="text-sm text-slate-600">
              Everything we post in the groups stays on the site:{" "}
              <Link href="/current-affairs" className="font-semibold text-[#059669] hover:underline">
                current affairs
              </Link>
              , the{" "}
              <Link href="/gk" className="font-semibold text-[#059669] hover:underline">
                GK library
              </Link>{" "}
              and the{" "}
              <Link href="/exam-calendar" className="font-semibold text-[#059669] hover:underline">
                exam calendar
              </Link>
              .
            </p>
          </section>
        </div>

        <aside className="space-y-6">
          <section aria-labelledby="rules-heading" className="bento-card p-5 space-y-3">
            <h2 id="rules-heading" className="text-base font-bold text-slate-900">
              Group rules
            </h2>
            <ol className="space-y-2 list-decimal pl-5 marker:text-slate-400 text-sm text-slate-700 leading-relaxed">
              {RULES.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ol>
          </section>
          <section className="rounded-[1.25rem] border border-amber-200 bg-[#fffbeb] p-5 space-y-2">
            <h2 className="flex items-center gap-2 text-sm font-bold text-amber-900">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" /> Watch out for fake groups
            </h2>
            <p className="text-xs text-amber-950 leading-relaxed">
              Only the links on this page are ours. If a group uses our name and asks for payment for &ldquo;guaranteed jobs&rdquo;, it&rsquo;s a scam.{" "}
              <Link href="/contact" className="font-semibold underline">
                Tell us about it
              </Link>
              .
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
