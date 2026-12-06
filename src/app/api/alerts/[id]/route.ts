import { NextResponse } from "next/server";
import {
  getMerchantAlertById,
  updateMerchantAlertState,
} from "@/lib/alerts";
import { getCurrentSession } from "@/lib/auth";
import type { AlertStatus, NotRelevantReason } from "@/lib/types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const alert = getMerchantAlertById(session.user.id, session.profile, id);
  if (!alert) {
    return NextResponse.json({ error: "Alert not found" }, { status: 404 });
  }

  return NextResponse.json({ alert });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const alert = getMerchantAlertById(session.user.id, session.profile, id);
  if (!alert) {
    return NextResponse.json({ error: "Alert not found" }, { status: 404 });
  }

  const body = (await request.json()) as {
    status?: AlertStatus;
    notRelevantReason?: NotRelevantReason | null;
    checklistDone?: number[];
  };

  updateMerchantAlertState({
    userId: session.user.id,
    alertId: id,
    status: body.status,
    notRelevantReason: body.notRelevantReason,
    checklistDone: body.checklistDone,
  });

  const updated = getMerchantAlertById(session.user.id, session.profile, id);
  return NextResponse.json({ alert: updated });
}
