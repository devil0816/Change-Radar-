import { connection, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  await connection();
  try {
    const row = getDb()
      .prepare("SELECT COUNT(*) as count FROM users")
      .get() as { count: number };
    return NextResponse.json({
      ok: true,
      db: "connected",
      users: row.count,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Database error",
      },
      { status: 500 }
    );
  }
}
