import { proxyToBackend } from "@/lib/backend";

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = await request.text();
    return await proxyToBackend(`/api/tracks/${encodeURIComponent(id)}`, { method: "PUT", body });
  } catch (error) {
    console.error("Failed to update track:", error);
    return Response.json({ error: "Backend API is unreachable" }, { status: 502 });
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    return await proxyToBackend(`/api/tracks/${encodeURIComponent(id)}`, { method: "DELETE" });
  } catch (error) {
    console.error("Failed to delete track:", error);
    return Response.json({ error: "Backend API is unreachable" }, { status: 502 });
  }
}
