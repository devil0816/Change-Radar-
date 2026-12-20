import crypto from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { getDb, newId, rowToProfile, rowToUser } from "./db";
import { hashPassword, verifyPassword } from "./password";
import type { MerchantProfile, UserRecord } from "./types";

const SESSION_COOKIE = "cr_session";
const SESSION_TTL_MS = 14 * 24 * 60 * 60 * 1000;

export function createSession(userId: string): { token: string; expiresAt: string } {
  const db = getDb();
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  db.prepare("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)").run(
    token,
    userId,
    expiresAt
  );
  return { token, expiresAt };
}

export function isDemoModeEnabled(): boolean {
  if (process.env.ENABLE_DEMO_MODE === "true") return true;
  if (process.env.ENABLE_DEMO_MODE === "false") return false;
  return process.env.NODE_ENV !== "production";
}

export async function setSessionCookie(token: string, expiresAt: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expiresAt),
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    getDb().prepare("DELETE FROM sessions WHERE token = ?").run(token);
  }
  cookieStore.delete(SESSION_COOKIE);
}

export async function getCurrentSession(): Promise<{
  user: UserRecord;
  profile: MerchantProfile;
} | null> {
  await connection();
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const db = getDb();
  const sessionRow = db
    .prepare("SELECT user_id, expires_at FROM sessions WHERE token = ?")
    .get(token) as { user_id: string; expires_at: string } | undefined;

  if (!sessionRow) return null;
  if (new Date(sessionRow.expires_at).getTime() < Date.now()) {
    db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    return null;
  }

  const userRow = db
    .prepare("SELECT * FROM users WHERE id = ?")
    .get(sessionRow.user_id) as Record<string, unknown> | undefined;
  if (!userRow) return null;

  const profileRow = db
    .prepare("SELECT * FROM merchant_profiles WHERE user_id = ?")
    .get(sessionRow.user_id) as Record<string, unknown> | undefined;
  if (!profileRow) return null;

  return {
    user: rowToUser(userRow),
    profile: rowToProfile(profileRow),
  };
}

export function registerMerchant(
  email: string,
  password: string,
  storeName: string
): { user: UserRecord; profile: MerchantProfile } {
  const db = getDb();
  const normalizedEmail = email.trim().toLowerCase();
  const existing = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get(normalizedEmail);
  if (existing) {
    throw new Error("An account with this email already exists.");
  }

  const now = new Date().toISOString();
  const userId = newId("usr");

  db.prepare(
    `INSERT INTO users (id, email, password_hash, store_name, role, created_at)
     VALUES (?, ?, ?, ?, 'merchant', ?)`
  ).run(userId, normalizedEmail, hashPassword(password), storeName.trim(), now);

  db.prepare(
    `INSERT INTO merchant_profiles (
      user_id, onboarding_completed, services_json, shipping_scope,
      package_tiers_json, digest_frequency, digest_day, instant_urgent,
      notification_email, paused, updated_at
    ) VALUES (?, 0, ?, 'domestic_us', ?, 'weekly', 'tuesday', 1, ?, 0, ?)`
  ).run(
    userId,
    JSON.stringify(["shopify"]),
    JSON.stringify(["standard_1_10lb"]),
    normalizedEmail,
    now
  );

  const userRow = db
    .prepare("SELECT * FROM users WHERE id = ?")
    .get(userId) as Record<string, unknown>;
  const profileRow = db
    .prepare("SELECT * FROM merchant_profiles WHERE user_id = ?")
    .get(userId) as Record<string, unknown>;

  return {
    user: rowToUser(userRow),
    profile: rowToProfile(profileRow),
  };
}

export function authenticateUser(
  email: string,
  password: string
): UserRecord | null {
  const db = getDb();
  const normalizedEmail = email.trim().toLowerCase();
  const row = db
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(normalizedEmail) as Record<string, unknown> | undefined;

  if (!row) return null;
  if (!verifyPassword(password, String(row.password_hash))) return null;
  return rowToUser(row);
}
