export const SITE_CONFIG = {
  productName: "Change Radar",
  founderName: process.env.NEXT_PUBLIC_FOUNDER_NAME?.trim() || "Himanshu",
  contactEmail:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() ||
    "support@changeradar.online",
  marketingUrl:
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://changeradar.online",
  appUrl:
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://app.changeradar.online",
  lastUpdated: "December 20, 2026",
};
