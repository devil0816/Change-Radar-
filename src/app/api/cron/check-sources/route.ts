import { NextResponse } from "next/server";
import { isAuthorizedCronRequest } from "@/lib/cronAuth";
import { checkAllMvpSources } from "@/lib/monitor";

export async function POST(request: Request) {
  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const results = await checkAllMvpSources();
  const okCount = results.filter((r) => r.snapshot.fetchStatus === "ok").length;
  const draftsCreated = results.filter((r) => r.draftCreatedId !== null).length;

  return NextResponse.json({
    checked: results.length,
    okCount,
    draftsCreated,
  });
}
