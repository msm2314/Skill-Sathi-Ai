import { proxyToBackend } from "@/lib/backend";

export async function PUT(request: Request) {
  try {
    const body = await request.text();
    return await proxyToBackend("/api/catalog/settings", { method: "PUT", body });
  } catch (error) {
    console.error("Failed to update catalog settings:", error);
    return Response.json({ error: "Backend API is unreachable" }, { status: 502 });
  }
}
