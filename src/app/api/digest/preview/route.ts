import { NextResponse } from "next/server";
import { getMerchantAlerts } from "@/lib/alerts";
import { getCurrentSession } from "@/lib/auth";
import { deliverOrLogEmail } from "@/lib/digest";

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    kind?: "weekly_digest" | "instant_urgent";
  };
  const kind =
    body.kind === "instant_urgent" ? "instant_urgent" : "weekly_digest";

  const alerts = getMerchantAlerts(session.user.id, session.profile);
  const entry = await deliverOrLogEmail({
    user: session.user,
    profile: session.profile,
    alerts,
    kind,
  });

  return NextResponse.json({ email: entry }, { status: 201 });
}
