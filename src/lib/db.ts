import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { hashPassword } from "./password";
import type {
  AlertStatus,
  ConfidenceLevel,
  DigestFrequency,
  EmailOutboxEntry,
  MerchantAlertState,
  MerchantProfile,
  NotRelevantReason,
  PackageTier,
  RadarAlert,
  ReviewStatus,
  ServiceId,
  ServiceRequestRecord,
  ShippingScope,
  SourceSnapshot,
  UrgencyLevel,
  UserRecord,
} from "./types";

const globalForDb = globalThis as unknown as {
  __changeRadarDb?: DatabaseSync;
};

function getDbPath(): string {
  const dir = process.env.DATA_DIR
    ? path.resolve(process.env.DATA_DIR)
    : path.join(process.cwd(), "data");
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return path.join(dir, "change-radar.db");
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      store_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'merchant',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS merchant_profiles (
      user_id TEXT PRIMARY KEY,
      onboarding_completed INTEGER NOT NULL DEFAULT 0,
      services_json TEXT NOT NULL,
      shipping_scope TEXT NOT NULL,
      package_tiers_json TEXT NOT NULL,
      digest_frequency TEXT NOT NULL DEFAULT 'weekly',
      digest_day TEXT NOT NULL DEFAULT 'tuesday',
      instant_urgent INTEGER NOT NULL DEFAULT 1,
      notification_email TEXT NOT NULL,
      paused INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS source_snapshots (
      id TEXT PRIMARY KEY,
      service_id TEXT NOT NULL,
      source_url TEXT NOT NULL,
      fetch_status TEXT NOT NULL,
      http_status INTEGER,
      content_hash TEXT,
      extracted_title TEXT,
      extracted_excerpt TEXT,
      captured_at TEXT NOT NULL,
      error_message TEXT
    );

    CREATE TABLE IF NOT EXISTS alerts (
      id TEXT PRIMARY KEY,
      service_id TEXT NOT NULL,
      title TEXT NOT NULL,
      urgency TEXT NOT NULL,
      confidence TEXT NOT NULL,
      effective_date TEXT NOT NULL,
      what_changed_json TEXT NOT NULL,
      confirmed_impact TEXT NOT NULL,
      estimated_impact TEXT NOT NULL,
      next_steps_json TEXT NOT NULL,
      target_scopes_json TEXT NOT NULL,
      target_tiers_json TEXT NOT NULL,
      source_name TEXT NOT NULL,
      source_url TEXT NOT NULL,
      source_excerpt TEXT NOT NULL,
      source_captured_at TEXT NOT NULL,
      is_sample INTEGER NOT NULL DEFAULT 0,
      review_status TEXT NOT NULL DEFAULT 'draft',
      created_at TEXT NOT NULL,
      published_at TEXT
    );

    CREATE TABLE IF NOT EXISTS merchant_alert_states (
      user_id TEXT NOT NULL,
      alert_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'unread',
      not_relevant_reason TEXT,
      checklist_done_json TEXT NOT NULL DEFAULT '[]',
      updated_at TEXT NOT NULL,
      PRIMARY KEY (user_id, alert_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (alert_id) REFERENCES alerts(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS email_outbox (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      email_to TEXT NOT NULL,
      subject TEXT NOT NULL,
      kind TEXT NOT NULL,
      html_body TEXT NOT NULL,
      alert_ids_json TEXT NOT NULL,
      delivery_status TEXT NOT NULL DEFAULT 'simulated',
      delivery_error TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS service_requests (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      service_name TEXT NOT NULL,
      notes TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  const outboxCols = db
    .prepare("PRAGMA table_info(email_outbox)")
    .all() as Array<{ name: string }>;
  const hasDeliveryStatus = outboxCols.some((c) => c.name === "delivery_status");
  if (!hasDeliveryStatus) {
    db.exec(
      "ALTER TABLE email_outbox ADD COLUMN delivery_status TEXT NOT NULL DEFAULT 'simulated';"
    );
    db.exec("ALTER TABLE email_outbox ADD COLUMN delivery_error TEXT;");
  }
}

function shouldSeedDemoData(): boolean {
  if (process.env.ENABLE_DEMO_MODE === "true") return true;
  if (process.env.ENABLE_DEMO_MODE === "false") return false;
  return process.env.NODE_ENV !== "production";
}

function ensureEnvOperator(db: DatabaseSync): void {
  const email = process.env.OPERATOR_EMAIL?.trim().toLowerCase();
  const password = process.env.OPERATOR_PASSWORD;
  if (!email || !password) return;

  const existing = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get(email) as { id: string } | undefined;
  if (existing) return;

  const now = new Date().toISOString();
  const opId = newId("usr_op");
  db.prepare(
    `INSERT INTO users (id, email, password_hash, store_name, role, created_at)
     VALUES (?, ?, ?, 'Change Radar Ops', 'operator', ?)`
  ).run(opId, email, hashPassword(password), now);

  db.prepare(
    `INSERT INTO merchant_profiles (
      user_id, onboarding_completed, services_json, shipping_scope,
      package_tiers_json, digest_frequency, digest_day, instant_urgent,
      notification_email, paused, updated_at
    ) VALUES (?, 1, ?, 'domestic_us', ?, 'weekly', 'tuesday', 1, ?, 0, ?)`
  ).run(
    opId,
    JSON.stringify(["usps", "ups", "fedex", "shopify", "etsy"]),
    JSON.stringify(["standard_1_10lb"]),
    email,
    now
  );
}

function seedIfEmpty(db: DatabaseSync): void {
  if (!shouldSeedDemoData()) return;

  const row = db.prepare("SELECT COUNT(*) as count FROM users").get() as {
    count: number;
  };
  if (row.count > 0) return;

  const now = new Date().toISOString();
  const demoMerchantId = "usr_demo_merchant";
  const demoOperatorId = "usr_demo_operator";

  const insertUser = db.prepare(`
    INSERT INTO users (id, email, password_hash, store_name, role, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  insertUser.run(
    demoMerchantId,
    "demo@merchant.test",
    hashPassword("demo1234"),
    "Pine & Parcel Goods",
    "merchant",
    now
  );

  insertUser.run(
    demoOperatorId,
    "operator@changeradar.test",
    hashPassword("operator1234"),
    "Change Radar Ops",
    "operator",
    now
  );

  const insertProfile = db.prepare(`
    INSERT INTO merchant_profiles (
      user_id, onboarding_completed, services_json, shipping_scope,
      package_tiers_json, digest_frequency, digest_day, instant_urgent,
      notification_email, paused, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertProfile.run(
    demoMerchantId,
    1,
    JSON.stringify(["usps", "ups", "fedex", "shopify", "shopify_payments", "etsy"]),
    "domestic_us",
    JSON.stringify(["light_under_1lb", "standard_1_10lb"]),
    "weekly",
    "tuesday",
    1,
    "demo@merchant.test",
    0,
    now
  );

  insertProfile.run(
    demoOperatorId,
    1,
    JSON.stringify(["usps", "ups", "fedex", "shopify", "etsy"]),
    "domestic_us",
    JSON.stringify(["standard_1_10lb"]),
    "weekly",
    "tuesday",
    1,
    "operator@changeradar.test",
    0,
    now
  );

  const insertAlert = db.prepare(`
    INSERT INTO alerts (
      id, service_id, title, urgency, confidence, effective_date,
      what_changed_json, confirmed_impact, estimated_impact, next_steps_json,
      target_scopes_json, target_tiers_json, source_name, source_url,
      source_excerpt, source_captured_at, is_sample, review_status,
      created_at, published_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const daysAgo = (d: number) =>
    new Date(Date.now() - d * 24 * 60 * 60 * 1000).toISOString();

  // Verified real carrier notice: USPS 2026-2027 temporary peak-season price change
  insertAlert.run(
    "alt_usps_peak_2026",
    "usps",
    "USPS temporary peak-season parcel rates active through January 17, 2027",
    "action_needed",
    "confirmed",
    "Oct 4, 2026 – Jan 17, 2027 (12 a.m. CT)",
    JSON.stringify([
      "USPS implemented temporary peak-season price increases on retail and commercial domestic parcels—including USPS Ground Advantage, Priority Mail, Priority Mail Express, and Parcel Select—effective October 4, 2026 through January 17, 2027.",
      "Standard mailing services such as First-Class Mail letters/stamps were not affected by the temporary holiday adjustment.",
    ]),
    "You selected USPS and Domestic US shipping in your store profile.",
    "If you offer flat-rate or free shipping on Ground Advantage or Priority Mail parcels (< 10 lb), shipping margins stay slightly compressed until temporary rates end and 2027 base rates transition on Jan 17, 2027.",
    JSON.stringify([
      "Compare actual label costs on your top 5 SKUs in Shopify Shipping or Pirate Ship right now.",
      "Schedule a check on January 17, 2027 to update free-shipping thresholds when peak rates expire and 2027 rates take effect.",
    ]),
    JSON.stringify(["domestic_us", "domestic_and_intl"]),
    JSON.stringify(["light_under_1lb", "standard_1_10lb", "heavy_over_10lb"]),
    "USPS Postal Explorer — Price Change",
    "https://pe.usps.com/PriceChange",
    "Temporary peak-season price adjustments apply to retail and commercial domestic competitive parcels (USPS Ground Advantage, Priority Mail, Priority Mail Express, Parcel Select) from Oct. 4, 2026 at 12 a.m. CT through Jan. 17, 2027 at 12 a.m. CT.",
    daysAgo(0),
    0,
    "published",
    daysAgo(0),
    daysAgo(0)
  );

  // Sample 1: Carrier Pricing / Service Term Change (Illustrative)
  insertAlert.run(
    "alt_sample_ups_surcharge",
    "ups",
    "[Sample] UPS adjusting residential & peak-demand surcharges for US Ground parcels",
    "action_needed",
    "estimated_impact",
    "Upcoming effective date (see illustrative notice)",
    JSON.stringify([
      "UPS published an illustrative tariff notice updating US Domestic Ground Residential surcharges and clarifying dimensional-weight rounding rules for non-standard parcels.",
      "List-rate adjustments are specified in the notice; negotiated or platform-discounted rates (such as Shopify Shipping) may differ.",
    ]),
    "You selected UPS and Domestic US shipping in your store profile.",
    "Because you ship standard home-delivered parcels (1–10 lb), your discounted label cost may rise on residential deliveries. Exact net dollar impact depends on your Shopify Shipping tier, which UPS's public tariff notice does not list.",
    JSON.stringify([
      "Compare label rates on your top 3 best-selling SKUs in Shopify Shipping or Pirate Ship after the effective date.",
      "If shipping margin narrows on free-shipping orders, test raising your free-shipping threshold by $5 or shifting light parcels under 1 lb to USPS Ground Advantage.",
    ]),
    JSON.stringify(["domestic_us", "domestic_and_intl"]),
    JSON.stringify(["standard_1_10lb", "heavy_over_10lb"]),
    "UPS Service & Tariff Updates (Illustrative Example)",
    "https://www.ups.com/us/en/support/shipping-support/legal-terms-conditions.page",
    "[Illustrative excerpt] Residential Delivery Surcharge and Additional Handling dimensional criteria updated for US Domestic Ground services. Published tariff rates apply unless modified by platform or commercial agreement.",
    daysAgo(1),
    1,
    "published",
    daysAgo(1),
    daysAgo(1)
  );

  // Sample 2: Carrier Operational Disruption (Illustrative)
  insertAlert.run(
    "alt_sample_fedex_weather",
    "fedex",
    "[Sample] FedEx reporting severe weather delays at Memphis & Midwest hubs",
    "urgent",
    "developing",
    "Not specified by source (ongoing until weather clears)",
    JSON.stringify([
      "FedEx issued an illustrative service alert citing severe winter weather impacting inbound and outbound air/express sorting at its Memphis hub.",
      "Money-back delivery guarantees are temporarily suspended for affected express shipments; recovery timeline is not specified by source.",
    ]),
    "You rely on FedEx for domestic fulfillment. Active Express/2-Day packages may miss promised delivery windows and guarantee refunds are paused.",
    "Expect a potential uptick in 'Where is my order?' customer emails over the next 2–4 days for any FedEx Express orders shipped recently.",
    JSON.stringify([
      "Temporarily route today's time-sensitive or expedited orders to UPS or USPS if available in your shipping app.",
      "Prepare a short 2-line customer support reply noting the carrier weather alert so your team can respond proactively.",
    ]),
    JSON.stringify(["domestic_us", "domestic_and_intl"]),
    JSON.stringify(["light_under_1lb", "standard_1_10lb", "heavy_over_10lb"]),
    "FedEx Service Alerts (Illustrative Example)",
    "https://www.fedex.com/en-us/service-alerts.html",
    "[Illustrative excerpt] Severe winter weather in the Memphis hub region may cause delays for FedEx Express shipments across the US. Money-back guarantee suspended for impacted lanes; operations will resume as weather permits.",
    daysAgo(0),
    1,
    "published",
    daysAgo(0),
    daysAgo(0)
  );

  // Sample 3: Marketplace Seller Policy Change (Illustrative)
  insertAlert.run(
    "alt_sample_etsy_tracking",
    "etsy",
    "[Sample] Etsy updating valid-tracking requirements for orders over $10",
    "informational",
    "confirmed",
    "30 days from announcement (illustrative)",
    JSON.stringify([
      "Etsy announced an illustrative update to its Seller Protection & Shipping Policy requiring valid carrier tracking on physical orders over $10 to maintain Star Seller eligibility and payment protection.",
      "Digital items and specified low-cost letter-mail categories remain exempt per the notice.",
    ]),
    "You indicated you sell physical goods on Etsy. Any $10–$25 orders currently shipped via untracked stamps/flats could lose seller protection once the rule takes effect.",
    "If most of your Etsy orders already use Shopify/Pirate Ship tracked labels, no margin change is expected—just verify sync settings.",
    JSON.stringify([
      "Audit any Etsy listings priced between $10 and $25 that currently ship without carrier tracking.",
      "Verify your Shopify-to-Etsy order sync tool pushes carrier tracking numbers back to Etsy automatically.",
    ]),
    JSON.stringify(["domestic_us", "domestic_and_intl"]),
    JSON.stringify(["light_under_1lb", "standard_1_10lb"]),
    "Etsy Seller Handbook & Policy Updates (Illustrative Example)",
    "https://www.etsy.com/seller-handbook",
    "[Illustrative excerpt] Physical orders totaling $10 or more require valid tracking or Etsy-purchased labels to qualify for Star Seller dispatch metrics and Etsy Purchase Protection.",
    daysAgo(3),
    1,
    "published",
    daysAgo(3),
    daysAgo(3)
  );

  // Sample 4: Resolved historical example for History screen
  insertAlert.run(
    "alt_sample_shopify_shipping",
    "shopify",
    "[Sample] Shopify Shipping adding USPS Ground Advantage cubic pricing options",
    "informational",
    "confirmed",
    "Live now (illustrative)",
    JSON.stringify([
      "Shopify updated Shopify Shipping rate calculations to surface USPS Ground Advantage cubic tiers for small, dense parcels under 20 lb.",
    ]),
    "You use Shopify and ship light/standard parcels (< 1 lb and 1–10 lb).",
    "Small heavy items (e.g., candles, jars, hardware in compact boxes) may qualify for lower cubic rates compared to standard weight-based Ground Advantage.",
    JSON.stringify([
      "Enter accurate box dimensions (not just weight) in Shopify package presets so cubic rates appear automatically at label purchase.",
    ]),
    JSON.stringify(["domestic_us", "domestic_and_intl"]),
    JSON.stringify(["light_under_1lb", "standard_1_10lb"]),
    "Shopify Changelog (Illustrative Example)",
    "https://changelog.shopify.com/",
    "[Illustrative excerpt] Merchants using Shopify Shipping in the US can now access USPS Ground Advantage Cubic rates directly when package dimensions are saved.",
    daysAgo(10),
    1,
    "published",
    daysAgo(10),
    daysAgo(10)
  );

  // Draft alert waiting in Operator Queue
  insertAlert.run(
    "alt_draft_usps_holiday",
    "usps",
    "[Draft] USPS holiday & peak-season ground cutoff reminder",
    "action_needed",
    "confirmed",
    "Not specified by source (awaiting operator verification)",
    JSON.stringify([
      "Draft captured from USPS service notice regarding upcoming seasonal shipping cutoff dates and temporary peak handling timelines.",
    ]),
    "Applies to merchants selecting USPS and Domestic US shipping.",
    "May require updating storefront 'Order by' holiday banners 5–7 days earlier than standard transit times.",
    JSON.stringify([
      "Verify exact cutoff dates in the original USPS schedule before publishing to merchants.",
    ]),
    JSON.stringify(["domestic_us", "domestic_and_intl"]),
    JSON.stringify(["light_under_1lb", "standard_1_10lb", "heavy_over_10lb"]),
    "USPS Service Alerts",
    "https://about.usps.com/newsroom/service-alerts/",
    "[Sample draft excerpt awaiting review] Seasonal delivery timelines and recommended ship-by dates for Ground Advantage and Priority Mail.",
    daysAgo(0),
    1,
    "draft",
    daysAgo(0),
    null
  );

  const insertState = db.prepare(`
    INSERT INTO merchant_alert_states (
      user_id, alert_id, status, not_relevant_reason, checklist_done_json, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?)
  `);

  insertState.run(demoMerchantId, "alt_sample_etsy_tracking", "needs_followup", null, JSON.stringify([0]), daysAgo(2));
  insertState.run(demoMerchantId, "alt_sample_shopify_shipping", "resolved", null, JSON.stringify([0]), daysAgo(8));
}

export function getDb(): DatabaseSync {
  if (!globalForDb.__changeRadarDb) {
    const db = new DatabaseSync(getDbPath());
    initSchema(db);
    seedIfEmpty(db);
    ensureEnvOperator(db);
    globalForDb.__changeRadarDb = db;
  }
  return globalForDb.__changeRadarDb;
}

export function newId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
}

// --- Mappers ---

export function rowToUser(row: Record<string, unknown>): UserRecord {
  return {
    id: String(row.id),
    email: String(row.email),
    storeName: String(row.store_name),
    role: row.role === "operator" ? "operator" : "merchant",
    createdAt: String(row.created_at),
  };
}

export function rowToProfile(row: Record<string, unknown>): MerchantProfile {
  return {
    userId: String(row.user_id),
    onboardingCompleted: Number(row.onboarding_completed) === 1,
    services: JSON.parse(String(row.services_json || "[]")) as ServiceId[],
    shippingScope: (row.shipping_scope as ShippingScope) || "domestic_us",
    packageTiers: JSON.parse(
      String(row.package_tiers_json || '["standard_1_10lb"]')
    ) as PackageTier[],
    digestFrequency: (row.digest_frequency as DigestFrequency) || "weekly",
    digestDay: String(row.digest_day || "tuesday"),
    instantUrgent: Number(row.instant_urgent) === 1,
    notificationEmail: String(row.notification_email),
    paused: Number(row.paused) === 1,
    updatedAt: String(row.updated_at),
  };
}

export function rowToAlert(row: Record<string, unknown>): RadarAlert {
  return {
    id: String(row.id),
    serviceId: row.service_id as ServiceId,
    title: String(row.title),
    urgency: row.urgency as UrgencyLevel,
    confidence: row.confidence as ConfidenceLevel,
    effectiveDate: String(row.effective_date),
    whatChanged: JSON.parse(String(row.what_changed_json || "[]")) as string[],
    confirmedImpact: String(row.confirmed_impact),
    estimatedImpact: String(row.estimated_impact),
    nextSteps: JSON.parse(String(row.next_steps_json || "[]")) as string[],
    targetScopes: JSON.parse(String(row.target_scopes_json || "[]")) as ShippingScope[],
    targetTiers: JSON.parse(String(row.target_tiers_json || "[]")) as PackageTier[],
    sourceName: String(row.source_name),
    sourceUrl: String(row.source_url),
    sourceExcerpt: String(row.source_excerpt),
    sourceCapturedAt: String(row.source_captured_at),
    isSample: Number(row.is_sample) === 1,
    reviewStatus: row.review_status as ReviewStatus,
    createdAt: String(row.created_at),
    publishedAt: row.published_at ? String(row.published_at) : null,
  };
}

export function rowToMerchantState(row: Record<string, unknown>): MerchantAlertState {
  return {
    userId: String(row.user_id),
    alertId: String(row.alert_id),
    status: row.status as AlertStatus,
    notRelevantReason: row.not_relevant_reason
      ? (String(row.not_relevant_reason) as NotRelevantReason)
      : null,
    checklistDone: JSON.parse(String(row.checklist_done_json || "[]")) as number[],
    updatedAt: String(row.updated_at),
  };
}

export function rowToSnapshot(row: Record<string, unknown>): SourceSnapshot {
  return {
    id: String(row.id),
    serviceId: row.service_id as ServiceId,
    sourceUrl: String(row.source_url),
    fetchStatus: row.fetch_status as SourceSnapshot["fetchStatus"],
    httpStatus: row.http_status !== null ? Number(row.http_status) : null,
    contentHash: row.content_hash ? String(row.content_hash) : null,
    extractedTitle: row.extracted_title ? String(row.extracted_title) : null,
    extractedExcerpt: row.extracted_excerpt ? String(row.extracted_excerpt) : null,
    capturedAt: String(row.captured_at),
    errorMessage: row.error_message ? String(row.error_message) : null,
  };
}

export function rowToOutbox(row: Record<string, unknown>): EmailOutboxEntry {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    emailTo: String(row.email_to),
    subject: String(row.subject),
    kind: row.kind as EmailOutboxEntry["kind"],
    htmlBody: String(row.html_body),
    alertIds: JSON.parse(String(row.alert_ids_json || "[]")) as string[],
    deliveryStatus:
      (row.delivery_status as EmailOutboxEntry["deliveryStatus"]) || "simulated",
    deliveryError: row.delivery_error ? String(row.delivery_error) : null,
    createdAt: String(row.created_at),
  };
}

export function rowToServiceRequest(row: Record<string, unknown>): ServiceRequestRecord {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    serviceName: String(row.service_name),
    notes: String(row.notes),
    createdAt: String(row.created_at),
  };
}
