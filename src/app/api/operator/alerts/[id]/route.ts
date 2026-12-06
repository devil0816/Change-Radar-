import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { getDb, rowToAlert } from "@/lib/db";
import type { ConfidenceLevel, ReviewStatus, UrgencyLevel } from "@/lib/types";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session || session.user.role !== "operator") {
    return NextResponse.json(
      { error: "Operator access required." },
      { status: session ? 403 : 401 }
    );
  }

  const { id } = await context.params;
  const db = getDb();
  const existingRow = db
    .prepare("SELECT * FROM alerts WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;

  if (!existingRow) {
    return NextResponse.json({ error: "Alert not found" }, { status: 404 });
  }

  const existing = rowToAlert(existingRow);
  const body = (await request.json()) as {
    reviewStatus?: ReviewStatus;
    title?: string;
    urgency?: UrgencyLevel;
    confidence?: ConfidenceLevel;
    effectiveDate?: string;
    whatChanged?: string[];
    confirmedImpact?: string;
    estimatedImpact?: string;
    nextSteps?: string[];
  };

  const nextStatus = body.reviewStatus ?? existing.reviewStatus;
  const publishedAt =
    nextStatus === "published" && !existing.publishedAt
      ? new Date().toISOString()
      : existing.publishedAt;

  db.prepare(
    `UPDATE alerts
     SET review_status = ?,
         title = ?,
         urgency = ?,
         confidence = ?,
         effective_date = ?,
         what_changed_json = ?,
         confirmed_impact = ?,
         estimated_impact = ?,
         next_steps_json = ?,
         published_at = ?
     WHERE id = ?`
  ).run(
    nextStatus,
    body.title?.trim() || existing.title,
    body.urgency ?? existing.urgency,
    body.confidence ?? existing.confidence,
    body.effectiveDate?.trim() || existing.effectiveDate,
    JSON.stringify(body.whatChanged ?? existing.whatChanged),
    body.confirmedImpact?.trim() || existing.confirmedImpact,
    body.estimatedImpact?.trim() || existing.estimatedImpact,
    JSON.stringify(body.nextSteps ?? existing.nextSteps),
    publishedAt,
    id
  );

  const updated = rowToAlert(
    db.prepare("SELECT * FROM alerts WHERE id = ?").get(id) as Record<
      string,
      unknown
    >
  );

  return NextResponse.json({ alert: updated });
}
