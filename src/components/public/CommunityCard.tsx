import Link from "next/link";
import { ArrowUpRight, Send, MessageCircle, Youtube, Instagram, Users } from "lucide-react";
import type { CommunityChannel } from "@/lib/data/community";
import { COMMUNITY_PLATFORMS } from "@/lib/gk/content";

const ICON = {
  telegram: Send,
  whatsapp: MessageCircle,
  youtube: Youtube,
  instagram: Instagram,
  other: Users,
} as const;

export function ChannelButton({ channel }: { channel: CommunityChannel }) {
  const Icon = ICON[channel.platform] ?? Users;
  return (
    <a
      href={channel.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 hover:border-emerald-300 transition"
    >
      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ecfdf5] text-[#059669]">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-slate-900 truncate">{channel.name}</span>
        <span className="block text-xs text-slate-500 truncate">
          {[COMMUNITY_PLATFORMS[channel.platform].label, channel.postsWhat, channel.language].filter(Boolean).join(" · ")}
        </span>
      </span>
      <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-[#059669] shrink-0" aria-hidden="true" />
    </a>
  );
}

/** "Join our groups" box for notification, exam and GK pages. Renders nothing until channels are added. */
export function CommunityCard({
  channels,
  heading = "Get updates on Telegram and WhatsApp",
  text = "New notifications, last-date reminders and daily notes, from our own groups.",
}: {
  channels: CommunityChannel[];
  heading?: string;
  text?: string;
}) {
  if (channels.length === 0) return null;
  return (
    <section aria-label={heading} className="bento-card p-5 space-y-3 print:hidden">
      <div>
        <h2 className="text-base font-bold text-slate-900">{heading}</h2>
        <p className="text-xs text-slate-500 mt-0.5">{text}</p>
      </div>
      <div className="space-y-2">
        {channels.map((c) => (
          <ChannelButton key={c.id} channel={c} />
        ))}
      </div>
      <Link href="/community" className="inline-block text-xs font-semibold text-[#059669] hover:underline">
        All our groups and the group rules →
      </Link>
    </section>
  );
}
