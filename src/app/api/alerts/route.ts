import { NextResponse } from "next/server";
import {
  computeRelevanceMetrics,
  getMerchantAlerts,
} from "@/lib/alerts";
import { getCurrentSession } from "@/lib/auth";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const alerts = getMerchantAlerts(session.user.id, session.profile);
  const metrics = computeRelevanceMetrics(alerts);

  return NextResponse.json({ alerts, metrics });
}
