import { proxyToBackend } from "@/lib/backend";

export async function POST() {
  try {
    return await proxyToBackend("/api/catalog/reset", { method: "POST" });
  } catch (error) {
    console.error("Failed to reset catalog:", error);
    return Response.json({ error: "Backend API is unreachable" }, { status: 502 });
  }
}
