import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { SERVICE_MAP } from "@/lib/catalog";
import { getDb, rowToProfile } from "@/lib/db";
import type {
  DigestFrequency,
  PackageTier,
  ServiceId,
  ShippingScope,
} from "@/lib/types";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(session);
}

export async function PUT(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    storeName?: string;
    onboardingCompleted?: boolean;
    services?: ServiceId[];
    shippingScope?: ShippingScope;
    packageTiers?: PackageTier[];
    digestFrequency?: DigestFrequency;
    digestDay?: string;
    instantUrgent?: boolean;
    notificationEmail?: string;
    paused?: boolean;
  };

  const validServices = (body.services ?? session.profile.services).filter(
    (id): id is ServiceId => Boolean(SERVICE_MAP[id])
  );
  if (validServices.length === 0) {
    return NextResponse.json(
      { error: "Select at least one service or carrier to monitor." },
      { status: 400 }
    );
  }

  const validTiers = body.packageTiers ?? session.profile.packageTiers;
  if (validTiers.length === 0) {
    return NextResponse.json(
      { error: "Select at least one package weight tier." },
      { status: 400 }
    );
  }

  const db = getDb();
  const now = new Date().toISOString();

  if (body.storeName && body.storeName.trim()) {
    db.prepare("UPDATE users SET store_name = ? WHERE id = ?").run(
      body.storeName.trim(),
      session.user.id
    );
  }

  db.prepare(
    `UPDATE merchant_profiles
     SET onboarding_completed = ?,
         services_json = ?,
         shipping_scope = ?,
         package_tiers_json = ?,
         digest_frequency = ?,
         digest_day = ?,
         instant_urgent = ?,
         notification_email = ?,
         paused = ?,
         updated_at = ?
     WHERE user_id = ?`
  ).run(
    body.onboardingCompleted ?? session.profile.onboardingCompleted ? 1 : 0,
    JSON.stringify(validServices),
    body.shippingScope ?? session.profile.shippingScope,
    JSON.stringify(validTiers),
    body.digestFrequency ?? session.profile.digestFrequency,
    body.digestDay ?? session.profile.digestDay,
    (body.instantUrgent ?? session.profile.instantUrgent) ? 1 : 0,
    (body.notificationEmail ?? session.profile.notificationEmail).trim(),
    (body.paused ?? session.profile.paused) ? 1 : 0,
    now,
    session.user.id
  );

  const updated = rowToProfile(
    db
      .prepare("SELECT * FROM merchant_profiles WHERE user_id = ?")
      .get(session.user.id) as Record<string, unknown>
  );

  return NextResponse.json({ profile: updated });
}
