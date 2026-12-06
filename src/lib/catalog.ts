import type {
  MerchantProfile,
  PackageTier,
  RadarAlert,
  ServiceCatalogItem,
  ServiceId,
  ShippingScope,
} from "./types";

export const SERVICE_CATALOG: ServiceCatalogItem[] = [
  {
    id: "usps",
    name: "USPS",
    category: "carrier",
    shortDescription:
      "Rate updates, Ground Advantage terms, postal surcharges, and service alerts.",
    officialUrl: "https://about.usps.com/newsroom/service-alerts/",
    monitorSourceUrl: "https://about.usps.com/newsroom/service-alerts/",
    monitorKind: "html",
    mvpIncluded: true,
  },
  {
    id: "ups",
    name: "UPS",
    category: "carrier",
    shortDescription:
      "Tariff & surcharge revisions, residential fees, dimensional weight, and hub delays.",
    officialUrl: "https://www.ups.com/us/en/support/shipping-support/legal-terms-conditions.page",
    monitorSourceUrl: "https://www.ups.com/us/en/support/shipping-support/service-alerts.page",
    monitorKind: "html",
    mvpIncluded: true,
  },
  {
    id: "fedex",
    name: "FedEx",
    category: "carrier",
    shortDescription:
      "Service alerts, money-back guarantee suspensions, fuel/peak surcharges.",
    officialUrl: "https://www.fedex.com/en-us/service-alerts.html",
    monitorSourceUrl: "https://www.fedex.com/en-us/service-alerts.html",
    monitorKind: "html",
    mvpIncluded: true,
  },
  {
    id: "dhl",
    name: "DHL Express",
    category: "carrier",
    shortDescription:
      "International customs rules, de minimis updates, and demand surcharges.",
    officialUrl: "https://www.dhl.com/us-en/home/important-information.html",
    monitorSourceUrl: "https://www.dhl.com/us-en/home/important-information.html",
    monitorKind: "html",
    mvpIncluded: true,
  },
  {
    id: "shopify",
    name: "Shopify & Shopify Shipping",
    category: "platform",
    shortDescription:
      "Shopify Shipping label updates, checkout shipping rules, and merchant policy notices.",
    officialUrl: "https://changelog.shopify.com/",
    monitorSourceUrl: "https://changelog.shopify.com/feed.xml",
    monitorKind: "rss",
    mvpIncluded: true,
  },
  {
    id: "shopify_payments",
    name: "Shopify Payments",
    category: "payment",
    shortDescription:
      "Payout holds, verification requirements, chargeback rules, and restricted goods.",
    officialUrl: "https://www.shopify.com/legal/terms-payments-us",
    monitorSourceUrl: "https://www.shopify.com/legal/terms-payments-us",
    monitorKind: "html",
    mvpIncluded: true,
  },
  {
    id: "paypal",
    name: "PayPal",
    category: "payment",
    shortDescription:
      "Seller protection tracking rules, reserve policies, and fee updates.",
    officialUrl: "https://www.paypal.com/us/legalhub/upcoming-policies-full",
    monitorSourceUrl: "https://www.paypal.com/us/legalhub/upcoming-policies-full",
    monitorKind: "html",
    mvpIncluded: true,
  },
  {
    id: "etsy",
    name: "Etsy",
    category: "marketplace",
    shortDescription:
      "Valid tracking thresholds, Star Seller shipping SLAs, and seller protection rules.",
    officialUrl: "https://www.etsy.com/seller-handbook",
    monitorSourceUrl: "https://www.etsy.com/seller-handbook",
    monitorKind: "html",
    mvpIncluded: true,
  },
  {
    id: "amazon",
    name: "Amazon Seller Central",
    category: "marketplace",
    shortDescription:
      "FBM handling time defaults, valid tracking rate rules, and carrier pickup policies.",
    officialUrl: "https://sell.amazon.com/blog",
    monitorSourceUrl: "https://sell.amazon.com/blog",
    monitorKind: "html",
    mvpIncluded: true,
  },
  {
    id: "tiktok_shop",
    name: "TikTok Shop",
    category: "marketplace",
    shortDescription:
      "Dispatch SLA windows, auto-cancellation thresholds, and approved carrier lists.",
    officialUrl: "https://seller-us.tiktok.com/",
    monitorSourceUrl: "https://seller-us.tiktok.com/",
    monitorKind: "html",
    mvpIncluded: true,
  },
];

export const SERVICE_MAP: Record<ServiceId, ServiceCatalogItem> = Object.fromEntries(
  SERVICE_CATALOG.map((item) => [item.id, item])
) as Record<ServiceId, ServiceCatalogItem>;

export const SHIPPING_SCOPE_LABELS: Record<ShippingScope, string> = {
  domestic_us: "Domestic US only",
  domestic_and_intl: "Domestic US + International",
};

export const PACKAGE_TIER_LABELS: Record<PackageTier, string> = {
  light_under_1lb: "Light parcels (< 1 lb)",
  standard_1_10lb: "Standard parcels (1–10 lb)",
  heavy_over_10lb: "Heavy / oversized (> 10 lb)",
};

export const NOT_RELEVANT_LABELS: Record<string, string> = {
  wrong_service_tier: "Wrong service or weight tier",
  already_knew: "Already knew about this",
  too_minor: "Too minor to matter",
  unclear: "Impact or action was unclear",
};

export function doesAlertMatchMerchant(
  alert: Pick<RadarAlert, "serviceId" | "targetScopes" | "targetTiers" | "reviewStatus">,
  profile: Pick<MerchantProfile, "services" | "shippingScope" | "packageTiers">
): boolean {
  if (alert.reviewStatus !== "published") return false;
  if (!profile.services.includes(alert.serviceId)) return false;

  if (alert.targetScopes.length > 0) {
    const scopeMatch =
      alert.targetScopes.includes(profile.shippingScope) ||
      (profile.shippingScope === "domestic_and_intl" &&
        alert.targetScopes.includes("domestic_us"));
    if (!scopeMatch) return false;
  }

  if (alert.targetTiers.length > 0 && profile.packageTiers.length > 0) {
    const tierMatch = alert.targetTiers.some((tier) =>
      profile.packageTiers.includes(tier)
    );
    if (!tierMatch) return false;
  }

  return true;
}
