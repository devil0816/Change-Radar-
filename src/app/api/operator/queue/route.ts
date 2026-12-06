import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import {
  getDb,
  rowToAlert,
  rowToServiceRequest,
  rowToSnapshot,
} from "@/lib/db";

export async function GET() {
  const session = await getCurrentSession();
  if (!session || session.user.role !== "operator") {
    return NextResponse.json(
      { error: "Operator access required." },
      { status: session ? 403 : 401 }
    );
  }

  const db = getDb();
  const alerts = (
    db
      .prepare("SELECT * FROM alerts ORDER BY created_at DESC")
      .all() as Record<string, unknown>[]
  ).map(rowToAlert);

  const snapshots = (
    db
      .prepare(
        "SELECT * FROM source_snapshots ORDER BY captured_at DESC LIMIT 30"
      )
      .all() as Record<string, unknown>[]
  ).map(rowToSnapshot);

  const requests = (
    db
      .prepare(
        "SELECT * FROM service_requests ORDER BY created_at DESC LIMIT 20"
      )
      .all() as Record<string, unknown>[]
  ).map(rowToServiceRequest);

  return NextResponse.json({ alerts, snapshots, requests });
}
