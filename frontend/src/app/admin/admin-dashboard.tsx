"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import type { AuthUser } from "@/lib/auth";
import type { Catalog, ProjectTemplate, ResourceLink, Track } from "../catalog";

type EditableProject = {
  title: string;
  brief: string;
  description: string;
  techStackText: string;
  milestones: string[];
};

type EditableTrack = {
  id: string;
  title: string;
  icon: string;
  focus: string;
  skills: string[];
  resources: ResourceLink[][];
  projects: EditableProject[];
};

const STORAGE_KEY = "skillsaathi.workspace.v1";

function subscribeTheme(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

function getThemeSnapshot(): "light" | "dark" {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = JSON.parse(raw ?? "{}");
    return parsed?.theme === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

function toggleStoredTheme(next: "light" | "dark") {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = JSON.parse(raw ?? "{}");
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...parsed, theme: next }));
    window.dispatchEvent(new Event("storage"));
  } catch {
    // Ignore storage errors
  }
}

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function toEditableTrack(track: Track): EditableTrack {
  return {
    id: track.id,
    title: track.title,
    icon: track.icon,
    focus: track.focus,
    skills: track.skills.length ? [...track.skills] : [""],
    resources: track.skills.map((_, idx) =>
      (track.resources?.[idx] ?? []).map((r) => ({ ...r }))
    ),
    projects: track.projects.map((p: ProjectTemplate) => ({
      title: p.title,
      brief: p.brief,
      description: p.description ?? p.brief,
      techStackText: (p.techStack ?? []).join(", "),
      milestones: p.milestones.length ? [...p.milestones] : [""],
    })),
  };
}

function emptyEditableTrack(): EditableTrack {
  return {
    id: "",
    title: "",
    icon: "{ }",
    focus: "",
    skills: ["Core syntax & fundamentals", "Data structures & libraries", "Building real features", "Testing & deployment"],
    resources: [[{ title: "", url: "" }], [{ title: "", url: "" }], [{ title: "", url: "" }], [{ title: "", url: "" }]],
    projects: [
      {
        title: "",
        brief: "",
        description: "",
        techStackText: "",
        milestones: ["Design & setup", "Core implementation", "Testing & documentation"],
      },
    ],
  };
}

export default function AdminDashboard({ initialCatalog, user }: { initialCatalog: Catalog; user: AuthUser }) {
  const router = useRouter();
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, () => "light" as const);
  const [catalog, setCatalog] = useState<Catalog>(initialCatalog);
  const [activeTab, setActiveTab] = useState<"tracks" | "settings">("tracks");
  const [selectedId, setSelectedId] = useState<string | "new">(initialCatalog.tracks[0]?.id ?? "new");
  const [draft, setDraft] = useState<EditableTrack>(() =>
    initialCatalog.tracks[0] ? toEditableTrack(initialCatalog.tracks[0]) : emptyEditableTrack()
  );
  const [autoSlug, setAutoSlug] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  // Settings state
  const [durationsText, setDurationsText] = useState(initialCatalog.durations.join(", "));
  const [levelsText, setLevelsText] = useState(initialCatalog.levels.join(", "));
  const [phases, setPhases] = useState<[string, string][]>(
    initialCatalog.phases.map(([t, a]) => [t, a])
  );

  const totalResources = catalog.tracks.reduce(
    (sum, t) => sum + (t.resources?.reduce((s, list) => s + list.length, 0) ?? 0),
    0
  );
  const totalProjects = catalog.tracks.reduce((sum, t) => sum + t.projects.length, 0);
  const totalSkills = catalog.tracks.reduce((sum, t) => sum + t.skills.length, 0);

  function selectTrack(track: Track) {
    setSelectedId(track.id);
    setDraft(toEditableTrack(track));
    setAutoSlug(false);
    setStatus(null);
  }

  function startNewTrack() {
    setSelectedId("new");
    setDraft(emptyEditableTrack());
    setAutoSlug(true);
    setStatus(null);
  }

  function updateSkill(index: number, value: string) {
    setDraft((prev) => ({
      ...prev,
      skills: prev.skills.map((s, i) => (i === index ? value : s)),
    }));
  }

  function addSkill() {
    setDraft((prev) => ({
      ...prev,
      skills: [...prev.skills, ""],
      resources: [...prev.resources, [{ title: "", url: "" }]],
    }));
  }

  function removeSkill(index: number) {
    if (draft.skills.length <= 1) return;
    setDraft((prev) => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index),
      resources: prev.resources.filter((_, i) => i !== index),
    }));
  }

  function addResource(skillIndex: number) {
    setDraft((prev) => ({
      ...prev,
      resources: prev.resources.map((list, i) =>
        i === skillIndex ? [...list, { title: "", url: "" }] : list
      ),
    }));
  }

  function updateResource(skillIndex: number, resIndex: number, field: "title" | "url", value: string) {
    setDraft((prev) => ({
      ...prev,
      resources: prev.resources.map((list, i) =>
        i === skillIndex
          ? list.map((item, j) => (j === resIndex ? { ...item, [field]: value } : item))
          : list
      ),
    }));
  }

  function removeResource(skillIndex: number, resIndex: number) {
    setDraft((prev) => ({
      ...prev,
      resources: prev.resources.map((list, i) =>
        i === skillIndex ? list.filter((_, j) => j !== resIndex) : list
      ),
    }));
  }

  function addProject() {
    setDraft((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        {
          title: "",
          brief: "",
          description: "",
          techStackText: "",
          milestones: ["Setup & architecture", "Core build", "Testing & docs"],
        },
      ],
    }));
  }

  function updateProjectField(
    projIndex: number,
    field: "title" | "brief" | "description" | "techStackText",
    value: string
  ) {
    setDraft((prev) => ({
      ...prev,
      projects: prev.projects.map((p, i) => (i === projIndex ? { ...p, [field]: value } : p)),
    }));
  }

  function removeProject(projIndex: number) {
    setDraft((prev) => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== projIndex),
    }));
  }

  function addMilestone(projIndex: number) {
    setDraft((prev) => ({
      ...prev,
      projects: prev.projects.map((p, i) =>
        i === projIndex ? { ...p, milestones: [...p.milestones, ""] } : p
      ),
    }));
  }

  function updateMilestone(projIndex: number, mIndex: number, value: string) {
    setDraft((prev) => ({
      ...prev,
      projects: prev.projects.map((p, i) =>
        i === projIndex
          ? { ...p, milestones: p.milestones.map((m, j) => (j === mIndex ? value : m)) }
          : p
      ),
    }));
  }

  function removeMilestone(projIndex: number, mIndex: number) {
    setDraft((prev) => ({
      ...prev,
      projects: prev.projects.map((p, i) =>
        i === projIndex
          ? { ...p, milestones: p.milestones.filter((_, j) => j !== mIndex) }
          : p
      ),
    }));
  }

  async function handleSaveTrack(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setStatus(null);

    const payload = {
      id: draft.id.trim() || slugify(draft.title),
      title: draft.title.trim(),
      icon: draft.icon.trim() || "{ }",
      focus: draft.focus.trim(),
      skills: draft.skills.map((s) => s.trim()).filter(Boolean),
      resources: draft.resources.map((list) =>
        list
          .map((r) => ({ title: r.title.trim(), url: r.url.trim() }))
          .filter((r) => r.title && r.url)
      ),
      projects: draft.projects
        .map((p) => ({
          title: p.title.trim(),
          brief: p.brief.trim(),
          description: p.description.trim(),
          techStack: p.techStackText
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          milestones: p.milestones.map((m) => m.trim()).filter(Boolean),
        }))
        .filter((p) => p.title),
    };

    try {
      const isNew = selectedId === "new";
      const response = await fetch(
        isNew ? "/api/tracks" : `/api/tracks/${encodeURIComponent(selectedId)}`,
        {
          method: isNew ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await response.json();
      if (!response.ok) {
        setStatus({ kind: "error", text: data.error || "Failed to save course / language." });
      } else {
        setCatalog(data.catalog);
        setSelectedId(data.track.id);
        setDraft(toEditableTrack(data.track));
        setAutoSlug(false);
        setStatus({
          kind: "ok",
          text: isNew
            ? `Added "${data.track.title}" to SkillSaathi.`
            : `Updated "${data.track.title}".`,
        });
      }
    } catch {
      setStatus({ kind: "error", text: "Network error while saving course." });
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteTrack() {
    if (selectedId === "new") return;
    if (!window.confirm(`Delete "${draft.title}"? This removes the course track and its projects from the catalog.`)) {
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      const response = await fetch(`/api/tracks/${encodeURIComponent(selectedId)}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) {
        setStatus({ kind: "error", text: data.error || "Failed to delete course." });
      } else {
        setCatalog(data.catalog);
        const first = data.catalog.tracks[0];
        if (first) {
          setSelectedId(first.id);
          setDraft(toEditableTrack(first));
        } else {
          startNewTrack();
        }
        setStatus({ kind: "ok", text: "Course track deleted." });
      }
    } catch {
      setStatus({ kind: "error", text: "Network error while deleting course." });
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setStatus(null);
    const parsedDurations = durationsText
      .split(",")
      .map((n) => Number(n.trim()))
      .filter((n) => Number.isFinite(n) && n > 0);
    const parsedLevels = levelsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const response = await fetch("/api/catalog/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          durations: parsedDurations,
          levels: parsedLevels,
          phases,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setStatus({ kind: "error", text: data.error || "Failed to save settings." });
      } else {
        setCatalog(data.catalog);
        setStatus({ kind: "ok", text: "Roadmap & platform settings saved." });
      }
    } catch {
      setStatus({ kind: "error", text: "Network error while saving settings." });
    } finally {
      setBusy(false);
    }
  }

  async function handleResetCatalog() {
    if (!window.confirm("Reset all courses, resources, projects, and settings back to the default seed catalog?")) {
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      const response = await fetch("/api/catalog/reset", { method: "POST" });
      const data = await response.json();
      if (!response.ok) {
        setStatus({ kind: "error", text: data.error || "Failed to reset catalog." });
      } else {
        setCatalog(data.catalog);
        const first = data.catalog.tracks[0];
        if (first) {
          setSelectedId(first.id);
          setDraft(toEditableTrack(first));
        }
        setDurationsText(data.catalog.durations.join(", "));
        setLevelsText(data.catalog.levels.join(", "));
        setPhases(data.catalog.phases);
        setStatus({ kind: "ok", text: "Catalog reset to defaults." });
      }
    } catch {
      setStatus({ kind: "error", text: "Network error while resetting catalog." });
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="site" data-theme={theme}>
      <header className="header">
        <div className="container header-inner">
          <Link className="brand" href="/">
            <span className="brand-icon" aria-hidden="true">↗</span>
            SkillSaathi<span className="brand-ai">Admin</span>
          </Link>
          <nav aria-label="Admin navigation">
            <button
              type="button"
              className={`tab-link ${activeTab === "tracks" ? "active" : ""}`}
              onClick={() => setActiveTab("tracks")}
            >
              Courses &amp; Languages
            </button>
            <button
              type="button"
              className={`tab-link ${activeTab === "settings" ? "active" : ""}`}
              onClick={() => setActiveTab("settings")}
            >
              Roadmap Settings
            </button>
            <Link href="/">← Back to Workspace</Link>
          </nav>
          <div className="header-user">
            <span className="user-pill" title={user.email}>
              <strong>{user.name}</strong>
              <small>{user.role}</small>
            </span>
            <button type="button" className="button secondary logout-btn" onClick={handleSignOut}>
              Sign out
            </button>
            <button
              className="theme-button"
              aria-label="Dark mode"
              aria-pressed={theme === "dark"}
              onClick={() => toggleStoredTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? "☀" : "☾"}
            </button>
          </div>
        </div>
      </header>

      <main className="container admin-main">
        <div className="admin-hero">
          <div>
            <span className="eyebrow">Admin Control Center</span>
            <h1>Manage Courses, Languages &amp; Resources</h1>
            <p className="intro">
              Add new programming languages or career tracks, attach weekly learning resource links, and write full project specifications.
            </p>
          </div>
          <div className="admin-stats">
            <div className="stat-box"><strong>{catalog.tracks.length}</strong><span>Courses</span></div>
            <div className="stat-box"><strong>{totalSkills}</strong><span>Skills</span></div>
            <div className="stat-box"><strong>{totalResources}</strong><span>Resources</span></div>
            <div className="stat-box"><strong>{totalProjects}</strong><span>Projects</span></div>
          </div>
        </div>

        {status && (
          <div className={`admin-banner ${status.kind}`} role="status">
            {status.text}
          </div>
        )}

        {activeTab === "tracks" ? (
          <div className="admin-layout">
            <aside className="card admin-sidebar">
              <div className="metric">
                <h2>Courses / Tracks</h2>
                <button type="button" className="button primary" onClick={startNewTrack}>
                  + Add Course
                </button>
              </div>
              <ul className="admin-track-list">
                {catalog.tracks.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`admin-track-item ${selectedId === item.id ? "selected" : ""}`}
                      onClick={() => selectTrack(item)}
                    >
                      <span className="track-icon" aria-hidden="true">{item.icon}</span>
                      <span>
                        <strong>{item.title}</strong>
                        <small>{item.skills.length} skills · {item.projects.length} projects</small>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </aside>

            <section className="card admin-editor">
              <form onSubmit={handleSaveTrack} className="admin-form">
                <div className="metric">
                  <h2>{selectedId === "new" ? "Add New Course / Language" : `Edit: ${draft.title}`}</h2>
                  {selectedId !== "new" && (
                    <button
                      type="button"
                      className="text-button danger-text"
                      disabled={busy || catalog.tracks.length <= 1}
                      onClick={handleDeleteTrack}
                    >
                      Delete course
                    </button>
                  )}
                </div>

                <div className="admin-grid-2">
                  <label>
                    Course / Language Name
                    <input
                      required
                      placeholder="e.g. Go Backend, Rust Systems, C++"
                      value={draft.title}
                      onChange={(e) => {
                        const title = e.target.value;
                        setDraft((prev) => ({
                          ...prev,
                          title,
                          id: autoSlug ? slugify(title) : prev.id,
                        }));
                      }}
                    />
                  </label>
                  <label>
                    Track ID (slug)
                    <input
                      required
                      placeholder="e.g. go-backend"
                      value={draft.id}
                      onChange={(e) => {
                        setAutoSlug(false);
                        setDraft((prev) => ({ ...prev, id: e.target.value }));
                      }}
                    />
                  </label>
                  <label>
                    Icon / Badge
                    <input
                      placeholder="e.g. Go, 🦀, { }, ∿"
                      maxLength={8}
                      value={draft.icon}
                      onChange={(e) => setDraft((prev) => ({ ...prev, icon: e.target.value }))}
                    />
                  </label>
                  <label>
                    Focus / Tagline
                    <input
                      placeholder="e.g. Building fast cloud microservices"
                      value={draft.focus}
                      onChange={(e) => setDraft((prev) => ({ ...prev, focus: e.target.value }))}
                    />
                  </label>
                </div>

                <div className="admin-subsection">
                  <div className="metric">
                    <h3>Skills &amp; Weekly Learning Resources</h3>
                    <button type="button" className="button secondary" onClick={addSkill}>
                      + Add Skill
                    </button>
                  </div>
                  <p className="hint">Each skill powers the Skill Gap Analysis and maps to weekly roadmap items with its resource links.</p>

                  <div className="admin-stack">
                    {draft.skills.map((skill, skillIndex) => (
                      <div className="admin-subcard" key={skillIndex}>
                        <div className="admin-row-between">
                          <label className="grow">
                            Skill #{skillIndex + 1}
                            <input
                              required
                              placeholder="e.g. Goroutines & Channels"
                              value={skill}
                              onChange={(e) => updateSkill(skillIndex, e.target.value)}
                            />
                          </label>
                          {draft.skills.length > 1 && (
                            <button
                              type="button"
                              className="text-button danger-text"
                              onClick={() => removeSkill(skillIndex)}
                            >
                              Remove skill
                            </button>
                          )}
                        </div>

                        <div className="admin-resources-block">
                          <div className="admin-row-between">
                            <span className="eyebrow">Learning Resource Links</span>
                            <button
                              type="button"
                              className="text-button"
                              onClick={() => addResource(skillIndex)}
                            >
                              + Add resource link
                            </button>
                          </div>
                          {(draft.resources[skillIndex] ?? []).map((res, resIndex) => (
                            <div className="admin-resource-row" key={resIndex}>
                              <input
                                placeholder="Resource title (e.g. Official Go Tour)"
                                value={res.title}
                                onChange={(e) => updateResource(skillIndex, resIndex, "title", e.target.value)}
                              />
                              <input
                                type="url"
                                placeholder="https://..."
                                value={res.url}
                                onChange={(e) => updateResource(skillIndex, resIndex, "url", e.target.value)}
                              />
                              <button
                                type="button"
                                className="text-button danger-text"
                                onClick={() => removeResource(skillIndex, resIndex)}
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="admin-subsection">
                  <div className="metric">
                    <h3>Projects &amp; Full Descriptions</h3>
                    <button type="button" className="button secondary" onClick={addProject}>
                      + Add Project
                    </button>
                  </div>
                  <p className="hint">Students see the full description, tech stack, and milestones after adding a project.</p>

                  <div className="admin-stack">
                    {draft.projects.map((proj, projIndex) => (
                      <div className="admin-subcard" key={projIndex}>
                        <div className="admin-row-between">
                          <h4>Project #{projIndex + 1}</h4>
                          <button
                            type="button"
                            className="text-button danger-text"
                            onClick={() => removeProject(projIndex)}
                          >
                            Remove project
                          </button>
                        </div>

                        <div className="admin-grid-2">
                          <label>
                            Project Title
                            <input
                              required
                              placeholder="e.g. Distributed URL Shortener"
                              value={proj.title}
                              onChange={(e) => updateProjectField(projIndex, "title", e.target.value)}
                            />
                          </label>
                          <label>
                            Tech Stack (comma-separated)
                            <input
                              placeholder="e.g. Go, PostgreSQL, Redis, Docker"
                              value={proj.techStackText}
                              onChange={(e) => updateProjectField(projIndex, "techStackText", e.target.value)}
                            />
                          </label>
                        </div>

                        <label>
                          Short Brief
                          <input
                            placeholder="One-sentence summary shown on the Project Lab card"
                            value={proj.brief}
                            onChange={(e) => updateProjectField(projIndex, "brief", e.target.value)}
                          />
                        </label>

                        <label>
                          Full Project Description
                          <textarea
                            rows={4}
                            placeholder="Write everything about the project: architecture, features, requirements, and expected outcome..."
                            value={proj.description}
                            onChange={(e) => updateProjectField(projIndex, "description", e.target.value)}
                          />
                        </label>

                        <div className="admin-resources-block">
                          <div className="admin-row-between">
                            <span className="eyebrow">Milestones</span>
                            <button
                              type="button"
                              className="text-button"
                              onClick={() => addMilestone(projIndex)}
                            >
                              + Add milestone
                            </button>
                          </div>
                          {proj.milestones.map((milestone, mIndex) => (
                            <div className="admin-milestone-row" key={mIndex}>
                              <input
                                placeholder={`Milestone ${mIndex + 1}`}
                                value={milestone}
                                onChange={(e) => updateMilestone(projIndex, mIndex, e.target.value)}
                              />
                              {proj.milestones.length > 1 && (
                                <button
                                  type="button"
                                  className="text-button danger-text"
                                  onClick={() => removeMilestone(projIndex, mIndex)}
                                >
                                  Remove
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="admin-actions">
                  <button type="submit" className="button primary" disabled={busy}>
                    {busy ? "Saving..." : selectedId === "new" ? "Create Course / Language" : "Save Changes"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        ) : (
          <section className="card admin-editor">
            <form onSubmit={handleSaveSettings} className="admin-form">
              <div className="metric">
                <h2>Roadmap &amp; Platform Settings</h2>
                <button
                  type="button"
                  className="text-button danger-text"
                  disabled={busy}
                  onClick={handleResetCatalog}
                >
                  Reset catalog to defaults
                </button>
              </div>

              <div className="admin-grid-2">
                <label>
                  Plan Durations (weeks, comma-separated)
                  <input
                    value={durationsText}
                    onChange={(e) => setDurationsText(e.target.value)}
                  />
                </label>
                <label>
                  Skill Readiness Levels (comma-separated)
                  <input
                    value={levelsText}
                    onChange={(e) => setLevelsText(e.target.value)}
                  />
                </label>
              </div>

              <div className="admin-subsection">
                <div className="metric">
                  <h3>Roadmap Phases</h3>
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => setPhases((prev) => [...prev, ["New phase", "Describe the weekly learning action."]])}
                  >
                    + Add Phase
                  </button>
                </div>
                <div className="admin-stack">
                  {phases.map(([title, action], index) => (
                    <div className="admin-subcard" key={index}>
                      <div className="admin-row-between">
                        <strong>Phase #{index + 1}</strong>
                        {phases.length > 1 && (
                          <button
                            type="button"
                            className="text-button danger-text"
                            onClick={() => setPhases((prev) => prev.filter((_, i) => i !== index))}
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="admin-grid-2">
                        <label>
                          Phase Title
                          <input
                            value={title}
                            onChange={(e) =>
                              setPhases((prev) =>
                                prev.map((p, i) => (i === index ? [e.target.value, p[1]] : p))
                              )
                            }
                          />
                        </label>
                        <label>
                          Weekly Action Guidance
                          <input
                            value={action}
                            onChange={(e) =>
                              setPhases((prev) =>
                                prev.map((p, i) => (i === index ? [p[0], e.target.value] : p))
                              )
                            }
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-actions">
                <button type="submit" className="button primary" disabled={busy}>
                  {busy ? "Saving..." : "Save Roadmap Settings"}
                </button>
              </div>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
