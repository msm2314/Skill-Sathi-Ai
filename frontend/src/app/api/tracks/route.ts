import { proxyToBackend } from "@/lib/backend";

export async function POST(request: Request) {
  try {
    const body = await request.text();
    return await proxyToBackend("/api/tracks", { method: "POST", body });
  } catch (error) {
    console.error("Failed to create track:", error);
    return Response.json({ error: "Backend API is unreachable" }, { status: 502 });
  }
}
