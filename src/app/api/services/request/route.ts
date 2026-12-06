import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { getDb, newId, rowToServiceRequest } from "@/lib/db";

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    serviceName?: string;
    notes?: string;
  };
  const serviceName = body.serviceName?.trim() ?? "";
  if (!serviceName) {
    return NextResponse.json(
      { error: "Please enter the carrier or service name." },
      { status: 400 }
    );
  }

  const id = newId("req");
  const now = new Date().toISOString();
  const db = getDb();
  db.prepare(
    `INSERT INTO service_requests (id, user_id, service_name, notes, created_at)
     VALUES (?, ?, ?, ?, ?)`
  ).run(id, session.user.id, serviceName, body.notes?.trim() ?? "", now);

  const row = db
    .prepare("SELECT * FROM service_requests WHERE id = ?")
    .get(id) as Record<string, unknown>;

  return NextResponse.json(
    { request: rowToServiceRequest(row) },
    { status: 201 }
  );
}
