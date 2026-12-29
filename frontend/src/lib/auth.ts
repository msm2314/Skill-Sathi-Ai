import { cookies } from "next/headers";
import { getBackendOrigin, SESSION_COOKIE } from "./backend";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "student" | "admin";
};

export async function getSessionUser(): Promise<AuthUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    if (!token) return null;

    const response = await fetch(new URL("/api/auth/me", getBackendOrigin()), {
      method: "GET",
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!response.ok) return null;
    const data = await response.json();
    return data?.user ?? null;
  } catch {
    return null;
  }
}
