import { NextResponse } from "next/server";
import { createAlertDraft } from "@/lib/alerts";
import { getCurrentSession } from "@/lib/auth";
import { SERVICE_MAP } from "@/lib/catalog";
import type {
  ConfidenceLevel,
  PackageTier,
  ServiceId,
  ShippingScope,
  UrgencyLevel,
} from "@/lib/types";

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session || session.user.role !== "operator") {
    return NextResponse.json(
      { error: "Operator access required." },
      { status: session ? 403 : 401 }
    );
  }

  const body = (await request.json()) as {
    serviceId?: ServiceId;
    title?: string;
    urgency?: UrgencyLevel;
    confidence?: ConfidenceLevel;
    effectiveDate?: string;
    whatChanged?: string[];
    confirmedImpact?: string;
    estimatedImpact?: string;
    nextSteps?: string[];
    targetScopes?: ShippingScope[];
    targetTiers?: PackageTier[];
    sourceName?: string;
    sourceUrl?: string;
    sourceExcerpt?: string;
    isSample?: boolean;
  };

  if (!body.serviceId || !SERVICE_MAP[body.serviceId]) {
    return NextResponse.json({ error: "Invalid serviceId" }, { status: 400 });
  }
  if (!body.title?.trim() || !body.sourceUrl?.trim() || !body.sourceExcerpt?.trim()) {
    return NextResponse.json(
      { error: "Title, source URL, and source excerpt are required." },
      { status: 400 }
    );
  }

  const draft = createAlertDraft({
    serviceId: body.serviceId,
    title: body.title,
    urgency: body.urgency ?? "informational",
    confidence: body.confidence ?? "confirmed",
    effectiveDate: body.effectiveDate || "Not specified by source",
    whatChanged:
      body.whatChanged?.filter(Boolean) ?? ["See verified source notice."],
    confirmedImpact:
      body.confirmedImpact?.trim() ||
      `Applies to merchants using ${SERVICE_MAP[body.serviceId].name}.`,
    estimatedImpact:
      body.estimatedImpact?.trim() ||
      "Exact store margin impact depends on your label volume and shipping settings.",
    nextSteps:
      body.nextSteps?.filter(Boolean) ?? [
        "Open the linked official notice to review applicable terms.",
      ],
    targetScopes: body.targetScopes?.length
      ? body.targetScopes
      : ["domestic_us", "domestic_and_intl"],
    targetTiers: body.targetTiers?.length
      ? body.targetTiers
      : ["light_under_1lb", "standard_1_10lb", "heavy_over_10lb"],
    sourceName: body.sourceName?.trim() || SERVICE_MAP[body.serviceId].name,
    sourceUrl: body.sourceUrl.trim(),
    sourceExcerpt: body.sourceExcerpt.trim(),
    isSample: Boolean(body.isSample),
  });

  return NextResponse.json({ alert: draft }, { status: 201 });
}
