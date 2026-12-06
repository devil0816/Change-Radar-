import { doesAlertMatchMerchant } from "./catalog";
import { getDb, newId, rowToAlert, rowToMerchantState } from "./db";
import type {
  AlertStatus,
  EnrichedMerchantAlert,
  MerchantProfile,
  NotRelevantReason,
  RadarAlert,
} from "./types";

export function getMerchantAlerts(
  userId: string,
  profile: MerchantProfile
): EnrichedMerchantAlert[] {
  const db = getDb();
  const alertRows = db
    .prepare(
      `SELECT * FROM alerts
       WHERE review_status = 'published'
       ORDER BY COALESCE(published_at, created_at) DESC`
    )
    .all() as Record<string, unknown>[];

  const stateRows = db
    .prepare("SELECT * FROM merchant_alert_states WHERE user_id = ?")
    .all(userId) as Record<string, unknown>[];

  const stateMap = new Map(
    stateRows.map((row) => {
      const state = rowToMerchantState(row);
      return [state.alertId, state];
    })
  );

  const matched: EnrichedMerchantAlert[] = [];
  for (const row of alertRows) {
    const alert = rowToAlert(row);
    if (!doesAlertMatchMerchant(alert, profile)) continue;

    const state = stateMap.get(alert.id);
    matched.push({
      ...alert,
      merchantStatus: state?.status ?? "unread",
      notRelevantReason: state?.notRelevantReason ?? null,
      checklistDone: state?.checklistDone ?? [],
      stateUpdatedAt: state?.updatedAt ?? null,
    });
  }

  return matched;
}

export function getMerchantAlertById(
  userId: string,
  profile: MerchantProfile,
  alertId: string
): EnrichedMerchantAlert | null {
  const alerts = getMerchantAlerts(userId, profile);
  return alerts.find((a) => a.id === alertId) ?? null;
}

export function updateMerchantAlertState(params: {
  userId: string;
  alertId: string;
  status?: AlertStatus;
  notRelevantReason?: NotRelevantReason | null;
  checklistDone?: number[];
}): void {
  const db = getDb();
  const existingRow = db
    .prepare(
      "SELECT * FROM merchant_alert_states WHERE user_id = ? AND alert_id = ?"
    )
    .get(params.userId, params.alertId) as Record<string, unknown> | undefined;

  const existing = existingRow ? rowToMerchantState(existingRow) : null;
  const now = new Date().toISOString();

  const nextStatus = params.status ?? existing?.status ?? "unread";
  const nextReason =
    nextStatus === "not_relevant"
      ? params.notRelevantReason ?? existing?.notRelevantReason ?? null
      : null;
  const nextChecklist =
    params.checklistDone ?? existing?.checklistDone ?? [];

  if (existing) {
    db.prepare(
      `UPDATE merchant_alert_states
       SET status = ?, not_relevant_reason = ?, checklist_done_json = ?, updated_at = ?
       WHERE user_id = ? AND alert_id = ?`
    ).run(
      nextStatus,
      nextReason,
      JSON.stringify(nextChecklist),
      now,
      params.userId,
      params.alertId
    );
  } else {
    db.prepare(
      `INSERT INTO merchant_alert_states (
        user_id, alert_id, status, not_relevant_reason, checklist_done_json, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      params.userId,
      params.alertId,
      nextStatus,
      nextReason,
      JSON.stringify(nextChecklist),
      now
    );
  }
}

export function computeRelevanceMetrics(alerts: EnrichedMerchantAlert[]) {
  const resolved = alerts.filter((a) => a.merchantStatus === "resolved").length;
  const followup = alerts.filter(
    (a) => a.merchantStatus === "needs_followup"
  ).length;
  const notRelevant = alerts.filter(
    (a) => a.merchantStatus === "not_relevant"
  ).length;
  const unread = alerts.filter((a) => a.merchantStatus === "unread").length;

  const feedbackTotal = resolved + followup + notRelevant;
  const relevanceRatio =
    feedbackTotal > 0
      ? Math.round(((resolved + followup) / feedbackTotal) * 100)
      : null;

  const reasonCounts: Record<string, number> = {};
  for (const alert of alerts) {
    if (alert.merchantStatus === "not_relevant" && alert.notRelevantReason) {
      reasonCounts[alert.notRelevantReason] =
        (reasonCounts[alert.notRelevantReason] ?? 0) + 1;
    }
  }

  return {
    totalMatched: alerts.length,
    unread,
    followup,
    resolved,
    notRelevant,
    relevanceRatio,
    reasonCounts,
  };
}

export function createAlertDraft(input: {
  serviceId: RadarAlert["serviceId"];
  title: string;
  urgency: RadarAlert["urgency"];
  confidence: RadarAlert["confidence"];
  effectiveDate: string;
  whatChanged: string[];
  confirmedImpact: string;
  estimatedImpact: string;
  nextSteps: string[];
  targetScopes: RadarAlert["targetScopes"];
  targetTiers: RadarAlert["targetTiers"];
  sourceName: string;
  sourceUrl: string;
  sourceExcerpt: string;
  sourceCapturedAt?: string;
  isSample?: boolean;
}): RadarAlert {
  const db = getDb();
  const id = newId("alt");
  const now = new Date().toISOString();
  const capturedAt = input.sourceCapturedAt ?? now;

  db.prepare(
    `INSERT INTO alerts (
      id, service_id, title, urgency, confidence, effective_date,
      what_changed_json, confirmed_impact, estimated_impact, next_steps_json,
      target_scopes_json, target_tiers_json, source_name, source_url,
      source_excerpt, source_captured_at, is_sample, review_status,
      created_at, published_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, NULL)`
  ).run(
    id,
    input.serviceId,
    input.title.trim(),
    input.urgency,
    input.confidence,
    input.effectiveDate.trim() || "Not specified by source",
    JSON.stringify(input.whatChanged),
    input.confirmedImpact.trim(),
    input.estimatedImpact.trim(),
    JSON.stringify(input.nextSteps),
    JSON.stringify(input.targetScopes),
    JSON.stringify(input.targetTiers),
    input.sourceName.trim(),
    input.sourceUrl.trim(),
    input.sourceExcerpt.trim(),
    capturedAt,
    input.isSample ? 1 : 0,
    now
  );

  const row = db
    .prepare("SELECT * FROM alerts WHERE id = ?")
    .get(id) as Record<string, unknown>;
  return rowToAlert(row);
}
