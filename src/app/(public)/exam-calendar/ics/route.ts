import { NextResponse, type NextRequest } from "next/server";
import { getCalendarEventByKey } from "@/lib/data/calendar";
import { buildIcs } from "@/lib/calendar/events";
import { publicEnv } from "@/lib/env";

/** One calendar date as an .ics file, so it can be added to any phone or desktop calendar. */
export async function GET(request: NextRequest) {
  const key = request.nextUrl.searchParams.get("key") ?? "";
  if (key.length > 120) return new NextResponse("Not found", { status: 404 });

  const event = await getCalendarEventByKey(key);
  if (!event) return new NextResponse("Not found", { status: 404 });

  const fileName = `${event.kind}-${event.date}.ics`;
  return new NextResponse(buildIcs(event, publicEnv.siteUrl), {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${fileName}"`,
      "Cache-Control": "public, max-age=300",
      "X-Robots-Tag": "noindex",
    },
  });
}
