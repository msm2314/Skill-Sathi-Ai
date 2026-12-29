import { NextResponse } from "next/server";
import { getBackendOrigin, SESSION_COOKIE } from "@/lib/backend";

export async function POST(request: Request) {
  try {
    const body = await request.text();
    const backendRes = await fetch(new URL("/api/auth/register", getBackendOrigin()), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });

    const data = await backendRes.json().catch(() => ({ error: "Invalid backend response" }));
    if (!backendRes.ok) {
      return NextResponse.json(data, { status: backendRes.status });
    }

    const res = NextResponse.json({ user: data.user }, { status: 201 });
    res.cookies.set(SESSION_COOKIE, data.token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
    return res;
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Authentication service unavailable" }, { status: 502 });
  }
}
