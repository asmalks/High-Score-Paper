import { GkPlaceView } from "@/components/public/GkPlaceView";
import { getGkNotesFor } from "@/lib/data/gk";
import { getCommunityChannels, pickRelevantChannels } from "@/lib/data/community";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const revalidate = 300;

export async function generateMetadata() {
  const notes = await getGkNotesFor("india");
  return buildPageMetadata({
    title: "India GK Notes: Static GK for UPSC, SSC, Banking and PSC Exams",
    description:
      "Short revision notes on Indian history, geography, polity, economy, science, culture, personalities and awards, with a quick check after every note.",
    path: "/gk/india",
    noIndex: notes.length === 0,
  });
}

export default async function IndiaGkPage() {
  const [notes, channels] = await Promise.all([getGkNotesFor("india"), getCommunityChannels()]);
  return (
    <GkPlaceView
      title="India GK"
      description="Static GK that every central and state exam asks: history, geography, polity, economy, science, culture, personalities, firsts and awards."
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "GK library", path: "/gk" },
        { name: "India GK", path: "/gk/india" },
      ]}
      notes={notes}
      channels={pickRelevantChannels(channels, { level: "central" })}
      emptyText="India GK notes are being written."
    />
  );
}
