export type ServiceId =
  | "usps"
  | "ups"
  | "fedex"
  | "dhl"
  | "shopify"
  | "shopify_payments"
  | "paypal"
  | "etsy"
  | "amazon"
  | "tiktok_shop";

export type ServiceCategory = "carrier" | "platform" | "payment" | "marketplace";

export interface ServiceCatalogItem {
  id: ServiceId;
  name: string;
  category: ServiceCategory;
  shortDescription: string;
  officialUrl: string;
  monitorSourceUrl: string;
  monitorKind: "rss" | "html";
  mvpIncluded: boolean;
}

export type ShippingScope = "domestic_us" | "domestic_and_intl";

export type PackageTier =
  | "light_under_1lb"
  | "standard_1_10lb"
  | "heavy_over_10lb";

export type DigestFrequency = "weekly" | "daily" | "urgent_only";

export type UrgencyLevel = "urgent" | "action_needed" | "informational";

export type ConfidenceLevel = "confirmed" | "estimated_impact" | "developing";

export type AlertStatus =
  | "unread"
  | "needs_followup"
  | "resolved"
  | "not_relevant";

export type NotRelevantReason =
  | "wrong_service_tier"
  | "already_knew"
  | "too_minor"
  | "unclear";

export type ReviewStatus = "draft" | "published" | "suppressed";

export interface UserRecord {
  id: string;
  email: string;
  storeName: string;
  role: "merchant" | "operator";
  createdAt: string;
}

export interface MerchantProfile {
  userId: string;
  onboardingCompleted: boolean;
  services: ServiceId[];
  shippingScope: ShippingScope;
  packageTiers: PackageTier[];
  digestFrequency: DigestFrequency;
  digestDay: string;
  instantUrgent: boolean;
  notificationEmail: string;
  paused: boolean;
  updatedAt: string;
}

export interface RadarAlert {
  id: string;
  serviceId: ServiceId;
  title: string;
  urgency: UrgencyLevel;
  confidence: ConfidenceLevel;
  effectiveDate: string;
  whatChanged: string[];
  confirmedImpact: string;
  estimatedImpact: string;
  nextSteps: string[];
  targetScopes: ShippingScope[];
  targetTiers: PackageTier[];
  sourceName: string;
  sourceUrl: string;
  sourceExcerpt: string;
  sourceCapturedAt: string;
  isSample: boolean;
  reviewStatus: ReviewStatus;
  createdAt: string;
  publishedAt: string | null;
}

export interface MerchantAlertState {
  userId: string;
  alertId: string;
  status: AlertStatus;
  notRelevantReason: NotRelevantReason | null;
  checklistDone: number[];
  updatedAt: string;
}

export interface EnrichedMerchantAlert extends RadarAlert {
  merchantStatus: AlertStatus;
  notRelevantReason: NotRelevantReason | null;
  checklistDone: number[];
  stateUpdatedAt: string | null;
}

export interface SourceSnapshot {
  id: string;
  serviceId: ServiceId;
  sourceUrl: string;
  fetchStatus: "ok" | "blocked" | "error";
  httpStatus: number | null;
  contentHash: string | null;
  extractedTitle: string | null;
  extractedExcerpt: string | null;
  capturedAt: string;
  errorMessage: string | null;
}

export interface EmailOutboxEntry {
  id: string;
  userId: string;
  emailTo: string;
  subject: string;
  kind: "instant_urgent" | "weekly_digest";
  htmlBody: string;
  alertIds: string[];
  deliveryStatus: "simulated" | "sent" | "failed";
  deliveryError: string | null;
  createdAt: string;
}

export interface ServiceRequestRecord {
  id: string;
  userId: string;
  serviceName: string;
  notes: string;
  createdAt: string;
}
