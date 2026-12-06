import { NextResponse } from "next/server";
import {
  createSession,
  registerMerchant,
  setSessionCookie,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
      storeName?: string;
    };

    const email = body.email?.trim() ?? "";
    const password = body.password ?? "";
    const storeName = body.storeName?.trim() ?? "";

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid work email." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }
    if (!storeName) {
      return NextResponse.json(
        { error: "Please enter your Shopify store name." },
        { status: 400 }
      );
    }

    const { user, profile } = registerMerchant(email, password, storeName);
    const session = createSession(user.id);
    await setSessionCookie(session.token, session.expiresAt);

    return NextResponse.json({ user, profile }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Could not create account.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
