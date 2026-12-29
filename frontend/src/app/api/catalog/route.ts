import { proxyToBackend } from "@/lib/backend";

export async function GET() {
  try {
    return await proxyToBackend("/api/catalog", { method: "GET" });
  } catch (error) {
    console.error("Failed to fetch catalog:", error);
    return Response.json({ error: "Backend API is unreachable" }, { status: 502 });
  }
}
