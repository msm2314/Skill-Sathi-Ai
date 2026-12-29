import { createServer } from "node:http";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { durations, levels, phases, tracks } from "./catalog.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const CATALOG_PATH = join(__dirname, "data", "catalog.json");
const USERS_PATH = join(__dirname, "data", "users.json");
const AUTH_SECRET = process.env.AUTH_SECRET || "skillsaathi-dev-secret-change-in-prod";
const ADMIN_INVITE_CODE = process.env.ADMIN_INVITE_CODE || "ADMIN2026";
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function seedCatalog() {
  return structuredClone({ tracks, durations, levels, phases });
}

function loadCatalog() {
  try {
    if (existsSync(CATALOG_PATH)) {
      const parsed = JSON.parse(readFileSync(CATALOG_PATH, "utf-8"));
      if (Array.isArray(parsed?.tracks) && parsed.tracks.length > 0) {
        return parsed;
      }
    }
  } catch (error) {
    console.error("Failed to read catalog.json, using defaults:", error);
  }
  const initial = seedCatalog();
  saveJson(CATALOG_PATH, initial);
  return initial;
}

function saveJson(filePath, data) {
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const [salt, keyHex] = String(storedHash ?? "").split(":");
  if (!salt || !keyHex) return false;
  const expected = Buffer.from(keyHex, "hex");
  const actual = scryptSync(password, salt, 64);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function seedUsers() {
  return [
    {
      id: "admin-1",
      name: "SkillSaathi Admin",
      email: "admin@skillsaathi.ai",
      role: "admin",
      passwordHash: hashPassword("admin123"),
      createdAt: new Date().toISOString(),
    },
    {
      id: "student-1",
      name: "Demo Student",
      email: "student@skillsaathi.ai",
      role: "student",
      passwordHash: hashPassword("student123"),
      createdAt: new Date().toISOString(),
    },
  ];
}

function loadUsers() {
  try {
    if (existsSync(USERS_PATH)) {
      const parsed = JSON.parse(readFileSync(USERS_PATH, "utf-8"));
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (error) {
    console.error("Failed to read users.json, seeding defaults:", error);
  }
  const initial = seedUsers();
  saveJson(USERS_PATH, initial);
  return initial;
}

function signToken(user) {
  const payload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf-8").toString("base64url");
  const sig = createHmac("sha256", AUTH_SECRET).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = createHmac("sha256", AUTH_SECRET).update(encoded).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf-8"));
    if (!payload?.sub || !payload?.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

function getAuthUser(request, usersList) {
  const header = request.headers.authorization || "";
  if (!header.startsWith("Bearer ")) return null;
  const token = header.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) return null;
  const found = usersList.find((u) => u.id === payload.sub);
  return found ? publicUser(found) : null;
}

function slugify(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function isHttpUrl(value) {
  try {
    const parsed = new URL(String(value ?? "").trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function normalizeTrack(input, fallbackId = "") {
  const title = String(input?.title ?? "").trim();
  if (!title) return { error: "Course / language title is required." };

  const id = slugify(input?.id || fallbackId || title);
  if (!id) return { error: "A valid track ID is required." };

  const icon = String(input?.icon ?? "{ }").trim() || "{ }";
  const focus = String(input?.focus ?? "").trim() || `Building with ${title}`;

  const rawSkills = Array.isArray(input?.skills) ? input.skills : [];
  const skills = rawSkills.map((s) => String(s ?? "").trim()).filter(Boolean);
  if (skills.length === 0) return { error: "At least one skill is required." };

  const rawResources = Array.isArray(input?.resources) ? input.resources : [];
  const resources = skills.map((_, idx) => {
    const list = Array.isArray(rawResources[idx]) ? rawResources[idx] : [];
    return list
      .map((item) => ({
        title: String(item?.title ?? "").trim(),
        url: String(item?.url ?? "").trim(),
      }))
      .filter((item) => item.title && isHttpUrl(item.url));
  });

  const rawProjects = Array.isArray(input?.projects) ? input.projects : [];
  const projects = rawProjects
    .map((proj) => {
      const projTitle = String(proj?.title ?? "").trim();
      if (!projTitle) return null;
      const brief = String(proj?.brief ?? "").trim();
      const description = String(proj?.description ?? "").trim() || brief;
      const techStack = Array.isArray(proj?.techStack)
        ? proj.techStack.map((t) => String(t ?? "").trim()).filter(Boolean)
        : [];
      const milestones = Array.isArray(proj?.milestones)
        ? proj.milestones.map((m) => String(m ?? "").trim()).filter(Boolean)
        : [];
      return {
        title: projTitle,
        brief: brief || description.slice(0, 120),
        description,
        techStack,
        milestones: milestones.length > 0 ? milestones : ["Define project scope and complete implementation"],
      };
    })
    .filter(Boolean);

  return {
    track: { id, title, icon, focus, skills, resources, projects },
  };
}

function readJsonBody(request, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    request.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error("Payload too large"));
        request.destroy();
        return;
      }
      chunks.push(chunk);
    });
    request.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf-8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    request.on("error", reject);
  });
}

function sendJson(response, status, data, extraHeaders = {}) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, HEAD, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    ...extraHeaders,
  });
  response.end(JSON.stringify(data));
}

function requireAdmin(request, response) {
  const user = getAuthUser(request, users);
  if (!user) {
    sendJson(response, 401, { error: "Authentication required. Please sign in." });
    return null;
  }
  if (user.role !== "admin") {
    sendJson(response, 403, { error: "Forbidden: Admin access is required." });
    return null;
  }
  return user;
}

let currentCatalog = loadCatalog();
let users = loadUsers();

const server = createServer(async (request, response) => {
  const path = (request.url || "/").split("?")[0];
  const method = request.method || "GET";

  if (method === "OPTIONS") {
    response.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, HEAD, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    });
    response.end();
    return;
  }

  // Auth routes
  if (method === "POST" && path === "/api/auth/register") {
    try {
      const body = await readJsonBody(request);
      const name = String(body?.name ?? "").trim();
      const email = String(body?.email ?? "").trim().toLowerCase();
      const password = String(body?.password ?? "");
      const requestedRole = body?.role === "admin" ? "admin" : "student";
      const adminCode = String(body?.adminCode ?? "").trim();

      if (!name || name.length < 2) {
        sendJson(response, 400, { error: "Full name must be at least 2 characters." });
        return;
      }
      if (!email || !email.includes("@")) {
        sendJson(response, 400, { error: "A valid email address is required." });
        return;
      }
      if (password.length < 6) {
        sendJson(response, 400, { error: "Password must be at least 6 characters." });
        return;
      }
      if (requestedRole === "admin" && adminCode !== ADMIN_INVITE_CODE) {
        sendJson(response, 403, { error: "Invalid admin invite code." });
        return;
      }
      if (users.some((u) => u.email === email)) {
        sendJson(response, 409, { error: "An account with this email already exists." });
        return;
      }

      const newUser = {
        id: `user-${randomBytes(6).toString("hex")}`,
        name,
        email,
        role: requestedRole,
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
      };
      users = [...users, newUser];
      saveJson(USERS_PATH, users);
      const token = signToken(newUser);
      sendJson(response, 201, { user: publicUser(newUser), token });
    } catch (err) {
      sendJson(response, 400, { error: err.message || "Invalid request" });
    }
    return;
  }

  if (method === "POST" && path === "/api/auth/login") {
    try {
      const body = await readJsonBody(request);
      const email = String(body?.email ?? "").trim().toLowerCase();
      const password = String(body?.password ?? "");
      const found = users.find((u) => u.email === email);
      if (!found || !verifyPassword(password, found.passwordHash)) {
        sendJson(response, 401, { error: "Invalid email or password." });
        return;
      }
      const token = signToken(found);
      sendJson(response, 200, { user: publicUser(found), token });
    } catch (err) {
      sendJson(response, 400, { error: err.message || "Invalid request" });
    }
    return;
  }

  if (method === "GET" && path === "/api/auth/me") {
    const user = getAuthUser(request, users);
    if (!user) {
      sendJson(response, 401, { error: "Not authenticated" });
      return;
    }
    sendJson(response, 200, { user });
    return;
  }

  if (method === "GET" || method === "HEAD") {
    if (path === "/health") {
      sendJson(response, 200, { status: "ok" });
      return;
    }
    if (path === "/api/catalog") {
      sendJson(response, 200, currentCatalog);
      return;
    }
    sendJson(response, 404, { error: "Endpoint not found" });
    return;
  }

  // Admin-only catalog mutation routes
  if (method === "POST" && path === "/api/tracks") {
    if (!requireAdmin(request, response)) return;
    try {
      const body = await readJsonBody(request);
      const { track, error } = normalizeTrack(body);
      if (error) {
        sendJson(response, 400, { error });
        return;
      }
      if (currentCatalog.tracks.some((item) => item.id === track.id)) {
        sendJson(response, 409, { error: `A course/track with ID "${track.id}" already exists.` });
        return;
      }
      currentCatalog = {
        ...currentCatalog,
        tracks: [...currentCatalog.tracks, track],
      };
      saveJson(CATALOG_PATH, currentCatalog);
      sendJson(response, 201, { track, catalog: currentCatalog });
    } catch (err) {
      sendJson(response, 400, { error: err.message || "Invalid request" });
    }
    return;
  }

  if (path.startsWith("/api/tracks/")) {
    if (!requireAdmin(request, response)) return;
    const trackId = decodeURIComponent(path.slice("/api/tracks/".length));
    const existingIndex = currentCatalog.tracks.findIndex((item) => item.id === trackId);

    if (method === "PUT") {
      if (existingIndex === -1) {
        sendJson(response, 404, { error: "Track not found" });
        return;
      }
      try {
        const body = await readJsonBody(request);
        const { track, error } = normalizeTrack(body, trackId);
        if (error) {
          sendJson(response, 400, { error });
          return;
        }
        if (
          track.id !== trackId &&
          currentCatalog.tracks.some((item, idx) => idx !== existingIndex && item.id === track.id)
        ) {
          sendJson(response, 409, { error: `A course/track with ID "${track.id}" already exists.` });
          return;
        }
        const nextTracks = [...currentCatalog.tracks];
        nextTracks[existingIndex] = track;
        currentCatalog = { ...currentCatalog, tracks: nextTracks };
        saveJson(CATALOG_PATH, currentCatalog);
        sendJson(response, 200, { track, catalog: currentCatalog });
      } catch (err) {
        sendJson(response, 400, { error: err.message || "Invalid request" });
      }
      return;
    }

    if (method === "DELETE") {
      if (existingIndex === -1) {
        sendJson(response, 404, { error: "Track not found" });
        return;
      }
      if (currentCatalog.tracks.length <= 1) {
        sendJson(response, 400, { error: "Cannot delete the last remaining course track." });
        return;
      }
      const nextTracks = currentCatalog.tracks.filter((item) => item.id !== trackId);
      currentCatalog = { ...currentCatalog, tracks: nextTracks };
      saveJson(CATALOG_PATH, currentCatalog);
      sendJson(response, 200, { deleted: trackId, catalog: currentCatalog });
      return;
    }
  }

  if (method === "PUT" && path === "/api/catalog/settings") {
    if (!requireAdmin(request, response)) return;
    try {
      const body = await readJsonBody(request);
      const nextDurations = Array.isArray(body?.durations)
        ? body.durations.map(Number).filter((n) => Number.isFinite(n) && n > 0)
        : currentCatalog.durations;
      const nextLevels = Array.isArray(body?.levels)
        ? body.levels.map((l) => String(l ?? "").trim()).filter(Boolean)
        : currentCatalog.levels;
      const nextPhases = Array.isArray(body?.phases)
        ? body.phases
            .map((p) => (Array.isArray(p) ? [String(p[0] ?? "").trim(), String(p[1] ?? "").trim()] : null))
            .filter((p) => p && p[0] && p[1])
        : currentCatalog.phases;

      if (nextDurations.length === 0 || nextLevels.length === 0 || nextPhases.length === 0) {
        sendJson(response, 400, { error: "Durations, levels, and phases cannot be empty." });
        return;
      }

      currentCatalog = {
        ...currentCatalog,
        durations: nextDurations,
        levels: nextLevels,
        phases: nextPhases,
      };
      saveJson(CATALOG_PATH, currentCatalog);
      sendJson(response, 200, { catalog: currentCatalog });
    } catch (err) {
      sendJson(response, 400, { error: err.message || "Invalid request" });
    }
    return;
  }

  if (method === "POST" && path === "/api/catalog/reset") {
    if (!requireAdmin(request, response)) return;
    currentCatalog = seedCatalog();
    saveJson(CATALOG_PATH, currentCatalog);
    sendJson(response, 200, { catalog: currentCatalog });
    return;
  }

  sendJson(response, 405, { error: "Method not allowed" });
});

const port = Number(process.env.PORT ?? 4000);
server.listen(port, "0.0.0.0", () => {
  console.log(`SkillSaathi API listening on port ${server.address().port}`);
});
