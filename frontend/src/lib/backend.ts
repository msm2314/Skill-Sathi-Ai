import { cookies } from "next/headers";

export const SESSION_COOKIE = "skillsaathi_session";

export function getBackendOrigin() {
  return process.env.API_BASE_URL || "http://127.0.0.1:4000";
}

export async function proxyToBackend(path: string, init?: RequestInit) {
  const origin = getBackendOrigin();
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((init?.headers as Record<string, string>) ?? {}),
  };
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(new URL(path, origin), {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(30000),
    headers,
  });

  const data = await response.json().catch(() => ({ error: "Invalid backend response" }));
  return Response.json(data, { status: response.status });
}
