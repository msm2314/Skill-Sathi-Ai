import Link from "next/link";
import { redirect } from "next/navigation";
import type { Catalog } from "../catalog";
import { getSessionUser } from "@/lib/auth";
import { getBackendOrigin } from "@/lib/backend";
import AdminDashboard from "./admin-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  if (user.role !== "admin") {
    return (
      <div className="site">
        <main className="container" style={{ paddingBlock: "4rem", maxWidth: "620px" }}>
          <section className="card" style={{ display: "grid", gap: "1rem" }}>
            <span className="eyebrow">Access Restricted</span>
            <h1>Admin Access Required</h1>
            <p className="intro" style={{ margin: 0 }}>
              You are signed in as <strong>{user.name}</strong> (<code>student</code>). Students only have access to their learning workspace, courses, weekly resources, and projects.
            </p>
            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              <Link className="button primary" href="/">Go to My Courses</Link>
            </div>
          </section>
        </main>
      </div>
    );
  }

  const origin = getBackendOrigin();
  let catalog: Catalog;
  try {
    const response = await fetch(new URL("/api/catalog", origin), {
      cache: "no-store",
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) throw new Error(`Catalog API returned ${response.status}`);
    catalog = await response.json();
  } catch (error) {
    console.error("Unable to load catalog for admin", error);
    return (
      <main className="container" style={{ paddingBlock: "3rem" }}>
        <h1>Admin dashboard unavailable</h1>
        <p>Make sure the SkillSaathi backend API is running and try again.</p>
        <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem" }}>
          <Link className="button primary" href="/admin">Try again</Link>
          <Link className="button secondary" href="/">Back to Workspace</Link>
        </div>
      </main>
    );
  }

  return <AdminDashboard initialCatalog={catalog} user={user} />;
}
