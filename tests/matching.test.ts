import assert from "node:assert/strict";
import test from "node:test";
import { doesAlertMatchMerchant } from "../src/lib/catalog.ts";

test("matches published alert when service, scope, and weight tier align", () => {
  const alert = {
    serviceId: "ups" as const,
    targetScopes: ["domestic_us" as const],
    targetTiers: ["standard_1_10lb" as const],
    reviewStatus: "published" as const,
  };
  const profile = {
    services: ["usps" as const, "ups" as const],
    shippingScope: "domestic_us" as const,
    packageTiers: ["standard_1_10lb" as const],
  };

  assert.equal(doesAlertMatchMerchant(alert, profile), true);
});

test("excludes draft or suppressed alerts from merchant inbox", () => {
  const draftAlert = {
    serviceId: "ups" as const,
    targetScopes: ["domestic_us" as const],
    targetTiers: ["standard_1_10lb" as const],
    reviewStatus: "draft" as const,
  };
  const profile = {
    services: ["ups" as const],
    shippingScope: "domestic_us" as const,
    packageTiers: ["standard_1_10lb" as const],
  };

  assert.equal(doesAlertMatchMerchant(draftAlert, profile), false);
});

test("excludes alerts for unsubscribed services or mismatched weight tiers", () => {
  const heavyFedex = {
    serviceId: "fedex" as const,
    targetScopes: ["domestic_us" as const],
    targetTiers: ["heavy_over_10lb" as const],
    reviewStatus: "published" as const,
  };
  const lightUspsProfile = {
    services: ["usps" as const, "fedex" as const],
    shippingScope: "domestic_us" as const,
    packageTiers: ["light_under_1lb" as const],
  };

  assert.equal(doesAlertMatchMerchant(heavyFedex, lightUspsProfile), false);
});

test("domestic_and_intl merchant still receives domestic_us alerts", () => {
  const usAlert = {
    serviceId: "usps" as const,
    targetScopes: ["domestic_us" as const],
    targetTiers: ["light_under_1lb" as const],
    reviewStatus: "published" as const,
  };
  const intlProfile = {
    services: ["usps" as const],
    shippingScope: "domestic_and_intl" as const,
    packageTiers: ["light_under_1lb" as const],
  };

  assert.equal(doesAlertMatchMerchant(usAlert, intlProfile), true);
});
