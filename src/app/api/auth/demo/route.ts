import { NextResponse } from "next/server";
import {
  createSession,
  isDemoModeEnabled,
  setSessionCookie,
} from "@/lib/auth";
import { getDb, rowToUser } from "@/lib/db";

export async function GET() {
  return NextResponse.json({ enabled: isDemoModeEnabled() });
}

export async function POST(request: Request) {
  if (!isDemoModeEnabled()) {
    return NextResponse.json(
      { error: "Demo workspaces are disabled in production." },
      { status: 403 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    role?: "merchant" | "operator";
  };

  const targetEmail =
    body.role === "operator"
      ? "operator@changeradar.test"
      : "demo@merchant.test";

  const row = getDb()
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(targetEmail) as Record<string, unknown> | undefined;

  if (!row) {
    return NextResponse.json(
      { error: "Demo account not initialized." },
      { status: 500 }
    );
  }

  const user = rowToUser(row);
  const session = createSession(user.id);
  await setSessionCookie(session.token, session.expiresAt);

  return NextResponse.json({ user });
}
