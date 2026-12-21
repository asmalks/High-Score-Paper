import { notFound } from "next/navigation";
import { GkPlaceView } from "@/components/public/GkPlaceView";
import { findGkPlace, getGkNotesFor, getGkPlaces } from "@/lib/data/gk";
import { getCommunityChannels, pickRelevantChannels } from "@/lib/data/community";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const revalidate = 300;

type Params = Promise<{ "place-slug": string }>;

export function generateStaticParams() {
  return getGkPlaces().map((p) => ({ "place-slug": p.slug }));
}

export async function generateMetadata({ params }: { params: Params }) {
  const { "place-slug": slug } = await params;
  const place = findGkPlace(slug);
  if (!place) return {};
  const notes = await getGkNotesFor(place.scope, place.slug);
  return buildPageMetadata({
    title: `${place.name} GK: History, Geography, Culture and Facts for PSC Exams`,
    description: `${place.name} general knowledge in short revision notes: history, geography, culture, economy, personalities and schemes, with a quick check after every note.`,
    path: `/gk/${place.slug}`,
    // A place with no notes yet stays out of search until it has content.
    noIndex: notes.length === 0,
  });
}

export default async function PlaceGkPage({ params }: { params: Params }) {
  const { "place-slug": slug } = await params;
  const place = findGkPlace(slug);
  if (!place) notFound();
  const [notes, channels] = await Promise.all([getGkNotesFor(place.scope, place.slug), getCommunityChannels()]);
  return (
    <GkPlaceView
      title={`${place.name} GK`}
      description={`${place.name} history, geography, culture, economy, personalities and schemes, in short notes for ${
        place.scope === "ut" ? "UT and central" : "state PSC and other"
      } exams.`}
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "GK library", path: "/gk" },
        { name: `${place.name} GK`, path: `/gk/${place.slug}` },
      ]}
      notes={notes}
      channels={pickRelevantChannels(channels, { level: place.scope, placeSlug: place.slug })}
      emptyText={`${place.name} GK notes are on the way. We're adding states one at a time.`}
    />
  );
}
