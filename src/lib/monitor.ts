import crypto from "node:crypto";
import { createAlertDraft } from "./alerts";
import { SERVICE_CATALOG, SERVICE_MAP } from "./catalog";
import { getDb, newId, rowToSnapshot } from "./db";
import type { ServiceId, SourceSnapshot } from "./types";

function stripHtmlAndWhitespace(raw: string): string {
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function extractTitleAndExcerpt(
  body: string,
  kind: "rss" | "html",
  fallbackTitle: string
): { title: string; excerpt: string } {
  if (kind === "rss") {
    const entryMatch = body.match(/<(?:entry|item)[\s\S]*?<\/(?:entry|item)>/i);
    const block = entryMatch ? entryMatch[0] : body;
    const titleMatch = block.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const summaryMatch = block.match(
      /<(?:summary|description|content)[^>]*>([\s\S]*?)<\/(?:summary|description|content)>/i
    );
    const title = titleMatch
      ? stripHtmlAndWhitespace(titleMatch[1]).slice(0, 180)
      : fallbackTitle;
    const excerpt = summaryMatch
      ? stripHtmlAndWhitespace(summaryMatch[1]).slice(0, 480)
      : stripHtmlAndWhitespace(block).slice(0, 480);
    return { title: title || fallbackTitle, excerpt };
  }

  const titleMatch = body.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch
    ? stripHtmlAndWhitespace(titleMatch[1]).slice(0, 180)
    : fallbackTitle;
  const cleaned = stripHtmlAndWhitespace(body);
  return {
    title: title || fallbackTitle,
    excerpt: cleaned.slice(0, 480),
  };
}

export interface MonitorCheckResult {
  serviceId: ServiceId;
  serviceName: string;
  snapshot: SourceSnapshot;
  changedFromPrevious: boolean;
  draftCreatedId: string | null;
}

export async function checkServiceSource(
  serviceId: ServiceId
): Promise<MonitorCheckResult> {
  const service = SERVICE_MAP[serviceId];
  const db = getDb();
  const now = new Date().toISOString();
  const snapshotId = newId("snp");

  const previousRow = db
    .prepare(
      `SELECT * FROM source_snapshots
       WHERE service_id = ? AND fetch_status = 'ok'
       ORDER BY captured_at DESC LIMIT 1`
    )
    .get(serviceId) as Record<string, unknown> | undefined;
  const previous = previousRow ? rowToSnapshot(previousRow) : null;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(service.monitorSourceUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent": "ChangeRadarMonitor/0.1 (+https://changeradar.local)",
        Accept: "application/rss+xml, application/atom+xml, text/html, */*",
      },
      cache: "no-store",
    });
    clearTimeout(timeout);

    if (!res.ok) {
      const fetchStatus =
        res.status === 403 || res.status === 429 ? "blocked" : "error";
      const errMsg = `HTTP ${res.status} ${res.statusText}`;
      db.prepare(
        `INSERT INTO source_snapshots (
          id, service_id, source_url, fetch_status, http_status,
          content_hash, extracted_title, extracted_excerpt, captured_at, error_message
        ) VALUES (?, ?, ?, ?, ?, NULL, NULL, NULL, ?, ?)`
      ).run(
        snapshotId,
        serviceId,
        service.monitorSourceUrl,
        fetchStatus,
        res.status,
        now,
        errMsg
      );

      const saved = rowToSnapshot(
        db
          .prepare("SELECT * FROM source_snapshots WHERE id = ?")
          .get(snapshotId) as Record<string, unknown>
      );
      return {
        serviceId,
        serviceName: service.name,
        snapshot: saved,
        changedFromPrevious: false,
        draftCreatedId: null,
      };
    }

    const rawText = await res.text();
    const { title, excerpt } = extractTitleAndExcerpt(
      rawText,
      service.monitorKind,
      `${service.name} Official Update`
    );
    const contentHash = crypto
      .createHash("sha256")
      .update(`${title}|${excerpt}`)
      .digest("hex")
      .slice(0, 24);

    db.prepare(
      `INSERT INTO source_snapshots (
        id, service_id, source_url, fetch_status, http_status,
        content_hash, extracted_title, extracted_excerpt, captured_at, error_message
      ) VALUES (?, ?, ?, 'ok', ?, ?, ?, ?, ?, NULL)`
    ).run(
      snapshotId,
      serviceId,
      service.monitorSourceUrl,
      res.status,
      contentHash,
      title,
      excerpt,
      now
    );

    const saved = rowToSnapshot(
      db
        .prepare("SELECT * FROM source_snapshots WHERE id = ?")
        .get(snapshotId) as Record<string, unknown>
    );

    const changedFromPrevious =
      !previous || previous.contentHash !== contentHash;

    let draftCreatedId: string | null = null;
    if (changedFromPrevious && excerpt.length > 30) {
      const draft = createAlertDraft({
        serviceId,
        title: `[Captured Update] ${title.slice(0, 110)}`,
        urgency: "informational",
        confidence: "developing",
        effectiveDate: "Not specified by source (verify excerpt)",
        whatChanged: [
          `Automated source check captured a new or updated notice on ${service.name}: "${title}".`,
          "Operator review required to confirm whether this affects US Shopify physical-goods merchants.",
        ],
        confirmedImpact: `Captured directly from ${service.name} official source URL at ${now}. No store impact confirmed until operator review.`,
        estimatedImpact:
          "Impact not yet estimated. Review the captured source excerpt before publishing to merchants.",
        nextSteps: [
          "Open the original source URL below to verify effective dates, affected regions, and exact merchant action.",
        ],
        targetScopes: ["domestic_us", "domestic_and_intl"],
        targetTiers: ["light_under_1lb", "standard_1_10lb", "heavy_over_10lb"],
        sourceName: `${service.name} Official Source`,
        sourceUrl: service.monitorSourceUrl,
        sourceExcerpt: excerpt,
        sourceCapturedAt: now,
        isSample: false,
      });
      draftCreatedId = draft.id;
    }

    return {
      serviceId,
      serviceName: service.name,
      snapshot: saved,
      changedFromPrevious,
      draftCreatedId,
    };
  } catch (err) {
    const errMsg =
      err instanceof Error ? err.message : "Network error during fetch";
    db.prepare(
      `INSERT INTO source_snapshots (
        id, service_id, source_url, fetch_status, http_status,
        content_hash, extracted_title, extracted_excerpt, captured_at, error_message
      ) VALUES (?, ?, ?, 'error', NULL, NULL, NULL, NULL, ?, ?)`
    ).run(snapshotId, serviceId, service.monitorSourceUrl, now, errMsg);

    const saved = rowToSnapshot(
      db
        .prepare("SELECT * FROM source_snapshots WHERE id = ?")
        .get(snapshotId) as Record<string, unknown>
    );
    return {
      serviceId,
      serviceName: service.name,
      snapshot: saved,
      changedFromPrevious: false,
      draftCreatedId: null,
    };
  }
}

export async function checkAllMvpSources(): Promise<MonitorCheckResult[]> {
  const results: MonitorCheckResult[] = [];
  for (const item of SERVICE_CATALOG) {
    const res = await checkServiceSource(item.id);
    results.push(res);
  }
  return results;
}
