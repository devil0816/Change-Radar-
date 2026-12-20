import { getMerchantAlerts } from "./alerts";
import { SERVICE_MAP } from "./catalog";
import { getDb, newId, rowToOutbox, rowToProfile, rowToUser } from "./db";
import type {
  EmailOutboxEntry,
  EnrichedMerchantAlert,
  MerchantProfile,
  UserRecord,
} from "./types";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildDigestEmailHtml(
  user: UserRecord,
  profile: MerchantProfile,
  alerts: EnrichedMerchantAlert[],
  kind: "weekly_digest" | "instant_urgent"
): { subject: string; htmlBody: string } {
  const activeAlerts = alerts.filter(
    (a) =>
      a.merchantStatus !== "resolved" && a.merchantStatus !== "not_relevant"
  );

  if (kind === "weekly_digest" && activeAlerts.length === 0) {
    const subject = `Change Radar: All clear for ${user.storeName} (${profile.services.length} services watched)`;
    const htmlBody = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; color: #0f172a; padding: 24px;">
        <p style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: #059669; font-weight: 600;">Change Radar Weekly Check</p>
        <h2 style="margin: 8px 0 12px;">All clear for ${escapeHtml(user.storeName)}</h2>
        <p style="color: #475569; line-height: 1.6;">
          We monitored <strong>${profile.services.length} selected services</strong> this week and found no new external changes affecting your shipping profile.
        </p>
        <p style="color: #64748b; font-size: 13px; margin-top: 20px;">
          Quiet weeks mean zero filler alerts. Manage your watched services anytime in Change Radar.
        </p>
      </div>
    `.trim();
    return { subject, htmlBody };
  }

  const targetAlerts =
    kind === "instant_urgent"
      ? activeAlerts.filter((a) => a.urgency === "urgent").slice(0, 3)
      : activeAlerts.slice(0, 5);

  const subject =
    kind === "instant_urgent"
      ? `[Urgent] Change Radar alert for ${user.storeName}`
      : `Change Radar Weekly Digest: ${targetAlerts.length} update${targetAlerts.length === 1 ? "" : "s"} for ${user.storeName}`;

  const cardsHtml = targetAlerts
    .map((alert) => {
      const serviceName = SERVICE_MAP[alert.serviceId]?.name ?? alert.serviceId;
      const urgencyLabel =
        alert.urgency === "urgent"
          ? "URGENT"
          : alert.urgency === "action_needed"
          ? "ACTION NEEDED"
          : "INFORMATIONAL";
      return `
        <div style="border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; margin-bottom: 16px; background: #ffffff;">
          <div style="font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.05em;">
            ${escapeHtml(serviceName)} &middot; ${urgencyLabel}
          </div>
          <h3 style="margin: 6px 0 10px; font-size: 16px; color: #0f172a;">${escapeHtml(alert.title)}</h3>
          <p style="margin: 0 0 8px; font-size: 14px; color: #334155;"><strong>What changed:</strong> ${escapeHtml(alert.whatChanged[0] ?? "")}</p>
          <p style="margin: 0 0 8px; font-size: 14px; color: #334155;"><strong>Estimated impact:</strong> ${escapeHtml(alert.estimatedImpact)}</p>
          <p style="margin: 0 0 10px; font-size: 14px; color: #065f46;"><strong>Next step:</strong> ${escapeHtml(alert.nextSteps[0] ?? "Review source notice.")}</p>
          <div style="font-size: 12px; color: #64748b;">
            Source: <a href="${escapeHtml(alert.sourceUrl)}" style="color: #0284c7;">${escapeHtml(alert.sourceName)}</a>
          </div>
        </div>
      `;
    })
    .join("");

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; color: #0f172a; padding: 24px; background: #f8fafc;">
      <p style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: #0284c7; font-weight: 600; margin: 0;">Change Radar</p>
      <h2 style="margin: 6px 0 16px; font-size: 20px;">Updates for ${escapeHtml(user.storeName)}</h2>
      ${cardsHtml || "<p style='color:#475569;'>No urgent alerts right now.</p>"}
      <p style="font-size: 12px; color: #64748b; margin-top: 20px;">
        Every alert separates confirmed source facts from store impact estimates. Open Change Radar to mark items Resolved or Not Relevant.
      </p>
    </div>
  `.trim();

  return { subject, htmlBody };
}

async function sendViaResend(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ status: "sent" | "simulated" | "failed"; error: string | null }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { status: "simulated", error: null };
  }

  const from =
    process.env.EMAIL_FROM?.trim() || "Change Radar <alerts@changeradar.online>";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        html: params.html,
      }),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      return {
        status: "failed",
        error: `Resend HTTP ${res.status}: ${body.slice(0, 200)}`,
      };
    }
    return { status: "sent", error: null };
  } catch (err) {
    return {
      status: "failed",
      error: err instanceof Error ? err.message : "Email send failed",
    };
  }
}

export async function deliverOrLogEmail(params: {
  user: UserRecord;
  profile: MerchantProfile;
  alerts: EnrichedMerchantAlert[];
  kind: "weekly_digest" | "instant_urgent";
}): Promise<EmailOutboxEntry> {
  const { subject, htmlBody } = buildDigestEmailHtml(
    params.user,
    params.profile,
    params.alerts,
    params.kind
  );

  const delivery = await sendViaResend({
    to: params.profile.notificationEmail,
    subject,
    html: htmlBody,
  });

  const id = newId("eml");
  const now = new Date().toISOString();
  const alertIds = params.alerts.map((a) => a.id);

  getDb()
    .prepare(
      `INSERT INTO email_outbox (
        id, user_id, email_to, subject, kind, html_body, alert_ids_json,
        delivery_status, delivery_error, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      id,
      params.user.id,
      params.profile.notificationEmail,
      subject,
      params.kind,
      htmlBody,
      JSON.stringify(alertIds),
      delivery.status,
      delivery.error,
      now
    );

  const row = getDb()
    .prepare("SELECT * FROM email_outbox WHERE id = ?")
    .get(id) as Record<string, unknown>;
  return rowToOutbox(row);
}

export async function sendScheduledDigests(): Promise<{
  processed: number;
  sent: number;
  skippedQuiet: number;
}> {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT u.*, p.* FROM users u
       JOIN merchant_profiles p ON u.id = p.user_id
       WHERE u.role = 'merchant' AND p.onboarding_completed = 1 AND p.paused = 0`
    )
    .all() as Record<string, unknown>[];

  let processed = 0;
  let sent = 0;
  let skippedQuiet = 0;

  for (const row of rows) {
    const user = rowToUser(row);
    const profile = rowToProfile(row);
    if (profile.digestFrequency === "urgent_only") continue;

    processed += 1;
    const alerts = getMerchantAlerts(user.id, profile).filter(
      (a) =>
        a.merchantStatus !== "resolved" && a.merchantStatus !== "not_relevant"
    );

    if (alerts.length === 0) {
      skippedQuiet += 1;
      continue;
    }

    await deliverOrLogEmail({
      user,
      profile,
      alerts,
      kind: "weekly_digest",
    });
    sent += 1;
  }

  return { processed, sent, skippedQuiet };
}
