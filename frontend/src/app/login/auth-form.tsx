"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { useRouter } from "next/navigation";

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

export default function AuthForm({ initialMode }: { initialMode: "login" | "register" }) {
  const router = useRouter();
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, () => "light" as const);
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"student" | "admin">("student");
  const [adminCode, setAdminCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { name, email, password, role, ...(role === "admin" ? { adminCode } : {}) };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Authentication failed.");
        setBusy(false);
        return;
      }

      if (data.user?.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/");
      }
      router.refresh();
    } catch {
      setError("Network error. Please make sure the server is running.");
      setBusy(false);
    }
  }

  function fillDemo(demoEmail: string, demoPass: string) {
    setMode("login");
    setEmail(demoEmail);
    setPassword(demoPass);
    setError("");
  }

  return (
    <div className="site auth-page" data-theme={theme}>
      <main className="container auth-container">
        <div className="auth-header">
          <div className="brand">
            <span className="brand-icon" aria-hidden="true">↗</span>
            SkillSaathi<span className="brand-ai">AI</span>
          </div>
          <p className="intro">
            Sign in or register to access your learning workspace or the admin control center.
          </p>
        </div>

        <section className="card auth-card">
          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              className={`auth-tab ${mode === "login" ? "active" : ""}`}
              onClick={() => {
                setMode("login");
                setError("");
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              className={`auth-tab ${mode === "register" ? "active" : ""}`}
              onClick={() => {
                setMode("register");
                setError("");
              }}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="admin-banner error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="admin-form">
            {mode === "register" && (
              <>
                <label>
                  Full Name
                  <input
                    required
                    minLength={2}
                    placeholder="e.g. Aarav Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>

                <fieldset>
                  <legend>Account Role</legend>
                  <div className="auth-role-grid">
                    <label className="track-option">
                      <input
                        type="radio"
                        name="role"
                        value="student"
                        checked={role === "student"}
                        onChange={() => setRole("student")}
                      />
                      <strong>Student</strong>
                      <small>Access courses, weekly resources, projects &amp; portfolio</small>
                    </label>
                    <label className="track-option">
                      <input
                        type="radio"
                        name="role"
                        value="admin"
                        checked={role === "admin"}
                        onChange={() => setRole("admin")}
                      />
                      <strong>Admin</strong>
                      <small>Full access to manage courses, languages &amp; settings</small>
                    </label>
                  </div>
                </fieldset>

                {role === "admin" && (
                  <label>
                    Admin Invite Code
                    <input
                      required
                      type="password"
                      placeholder="Enter admin invite code"
                      value={adminCode}
                      onChange={(e) => setAdminCode(e.target.value)}
                    />
                  </label>
                )}
              </>
            )}

            <label>
              Email Address
              <input
                required
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <label>
              Password
              <input
                required
                type="password"
                minLength={6}
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>

            <button type="submit" className="button primary" disabled={busy}>
              {busy ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          <div className="auth-demo-box">
            <span className="eyebrow">Quick Demo Accounts</span>
            <p className="hint" style={{ marginTop: "0.25rem" }}>
              Test role-based access immediately (Admin invite code: <code>ADMIN2026</code>):
            </p>
            <div className="auth-demo-actions">
              <button
                type="button"
                className="button secondary"
                onClick={() => fillDemo("student@skillsaathi.ai", "student123")}
              >
                Use Student Demo
              </button>
              <button
                type="button"
                className="button secondary"
                onClick={() => fillDemo("admin@skillsaathi.ai", "admin123")}
              >
                Use Admin Demo
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
