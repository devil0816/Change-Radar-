import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { SERVICE_MAP } from "@/lib/catalog";
import { checkAllMvpSources, checkServiceSource } from "@/lib/monitor";
import type { ServiceId } from "@/lib/types";

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session || session.user.role !== "operator") {
    return NextResponse.json(
      { error: "Operator access required." },
      { status: session ? 403 : 401 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    serviceId?: ServiceId;
  };

  if (body.serviceId && SERVICE_MAP[body.serviceId]) {
    const result = await checkServiceSource(body.serviceId);
    return NextResponse.json({ results: [result] });
  }

  const results = await checkAllMvpSources();
  return NextResponse.json({ results });
}
