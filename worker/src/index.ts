/**
 * VIDEJO project-API (Cloudflare Worker).
 *
 * Eén losse backend voor de statische site: bewaart de projecten (KLANTEN) in
 * KV onder één key ("projects") als JSON-array. Lezen is publiek (de site heeft
 * het nodig); schrijven (toevoegen/bewerken/verwijderen) vereist een token die
 * je krijgt via POST /login met het admin-wachtwoord.
 *
 * Endpoints:
 *   POST   /login            { password }            -> { token }
 *   GET    /me                                       -> { authed: boolean }
 *   GET    /projects                                 -> AdminProject[]
 *   POST   /projects         (auth) AdminProject     -> AdminProject
 *   PUT    /projects/:slug    (auth) AdminProject     -> AdminProject
 *   DELETE /projects/:slug    (auth)                  -> 204
 *
 * Video-originelen (R2-bucket "videjo-media"):
 *   GET|HEAD /media/<key>                                  -> het bestand (met Range-support)
 *   POST   /media/uploads          (auth) { filename, contentType } -> { key, uploadId, partSize }
 *   PUT    /media/uploads/part?key=&uploadId=&part=N (auth) <bytes> -> { partNumber, etag }
 *   POST   /media/uploads/complete (auth) { key, uploadId, parts }  -> { key, url }
 *   POST   /media/uploads/abort    (auth) { key, uploadId }         -> 204
 */

export interface Env {
  PROJECTS: KVNamespace;
  /** R2-bucket met de webexports van de projectvideo's. */
  MEDIA: R2Bucket;
  /** Komma-gescheiden lijst van toegelaten origins (CORS). */
  ALLOWED_ORIGIN: string;
  /** Wachtwoord voor /admin (wrangler secret). */
  ADMIN_PASSWORD: string;
  /** Geheim om sessie-tokens te ondertekenen (wrangler secret). */
  SESSION_SECRET: string;
}

interface LocalizedText {
  nl: string;
  fr: string;
  en: string;
}

interface AdminProject {
  slug: string;
  order: number;
  logo: string;
  name: LocalizedText;
  videos: string[];
  /**
   * Per video (zelfde index als `videos`) optioneel de URL van de webexport in
   * R2, of "". Een apart veld zodat oudere versies van de site het gewoon negeren.
   */
  originals: string[];
  info: LocalizedText;
}

const KV_KEY = "projects";
/** Grootte van één upload-stuk. R2 wil alle stukken even groot (behalve het laatste). */
const PART_SIZE = 25 * 1024 * 1024;
const TOKEN_TTL = 7 * 24 * 3600; // 7 dagen

/** De 4 bestaande projecten — getoond zolang KV nog leeg is. */
const DEFAULTS: AdminProject[] = [
  { slug: "primero", order: 1, logo: "/images/clients/primero.svg", name: tri("Primero"), videos: [], originals: [], info: tri("") },
  { slug: "t-misverstand", order: 2, logo: "/images/clients/tmisverstand.svg", name: tri("'t Misverstand"), videos: [], originals: [], info: tri("") },
  { slug: "mossmasters", order: 3, logo: "/images/clients/mossmasters.svg", name: tri("Mossmasters"), videos: [], originals: [], info: tri("") },
  { slug: "appelmans", order: 4, logo: "/images/clients/appelmans.svg", name: tri("Appelmans"), videos: [], originals: [], info: tri("") },
];

function tri(s: string): LocalizedText {
  return { nl: s, fr: s, en: s };
}

/* ----------------------------------------------------------------- helpers */

function corsHeaders(req: Request, env: Env): Record<string, string> {
  const origin = req.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGIN || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  // Sta elke localhost-poort toe (Vite-dev kiest soms 5174/5175/…), naast de
  // expliciet toegelaten origins (bv. https://videjo.be).
  const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  const allow = allowed.includes(origin) || isLocal ? origin : allowed[0] || "*";
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "GET,HEAD,POST,PUT,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,Authorization,Range",
    "Access-Control-Expose-Headers": "Content-Range,Content-Length,Accept-Ranges",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function json(data: unknown, init: ResponseInit, cors: Record<string, string>): Response {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: { "Content-Type": "application/json", ...cors, ...(init.headers || {}) },
  });
}

function base64url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function hmac(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return base64url(new Uint8Array(sig));
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}

async function makeToken(env: Env): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + TOKEN_TTL;
  const sig = await hmac(env.SESSION_SECRET, String(exp));
  return `${exp}.${sig}`;
}

async function validToken(env: Env, token: string | null): Promise<boolean> {
  if (!token) return false;
  const dot = token.indexOf(".");
  if (dot < 0) return false;
  const expStr = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Date.now() / 1000) return false;
  const expected = await hmac(env.SESSION_SECRET, expStr);
  return timingSafeEqual(sig, expected);
}

function bearer(req: Request): string | null {
  const h = req.headers.get("Authorization") || "";
  return h.startsWith("Bearer ") ? h.slice(7) : null;
}

async function readProjects(env: Env): Promise<AdminProject[]> {
  const raw = await env.PROJECTS.get(KV_KEY);
  if (!raw) return DEFAULTS;
  try {
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

async function writeProjects(env: Env, list: AdminProject[]): Promise<void> {
  await env.PROJECTS.put(KV_KEY, JSON.stringify(list));
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Normaliseer + valideer binnenkomende projectdata; gooit bij ongeldige input. */
function sanitize(body: unknown): AdminProject {
  const b = (body || {}) as Record<string, unknown>;
  const triOf = (v: unknown): LocalizedText => {
    const o = (v || {}) as Record<string, unknown>;
    return {
      nl: typeof o.nl === "string" ? o.nl : "",
      fr: typeof o.fr === "string" ? o.fr : "",
      en: typeof o.en === "string" ? o.en : "",
    };
  };
  const name = triOf(b.name);
  const slug = slugify(typeof b.slug === "string" && b.slug ? b.slug : name.nl);
  if (!slug) throw new Error("Slug of titel (NL) is verplicht");
  if (typeof b.logo !== "string" || !b.logo) throw new Error("Logo is verplicht");
  // Video's en originelen horen per index samen; lege rijen vallen weg. Een rij
  // met enkel een origineel wordt een gewone video met dat bestand.
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const rawVideos = Array.isArray(b.videos) ? b.videos : [];
  const rawOriginals = Array.isArray(b.originals) ? b.originals : [];
  const videos: string[] = [];
  const originals: string[] = [];
  for (let i = 0; i < Math.max(rawVideos.length, rawOriginals.length); i++) {
    const url = str(rawVideos[i]);
    const original = str(rawOriginals[i]);
    if (!url && !original) continue;
    videos.push(url || original);
    originals.push(url ? original : "");
  }
  const order = Number.isFinite(Number(b.order)) ? Number(b.order) : 0;
  return { slug, order, logo: b.logo, name, videos, originals, info: triOf(b.info) };
}

/* ------------------------------------------------------------------- media */

/** Veilige objectnaam: videos/<jaar-maand>-<random>-<bestandsnaam>. */
function mediaKey(filename: string): string {
  const dot = filename.lastIndexOf(".");
  const ext = dot > 0 ? filename.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "") : "";
  const base = slugify(dot > 0 ? filename.slice(0, dot) : filename).slice(0, 60) || "video";
  const month = new Date().toISOString().slice(0, 7);
  const rand = base64url(crypto.getRandomValues(new Uint8Array(4))).toLowerCase().replace(/[^a-z0-9]/g, "x");
  return `videos/${month}-${rand}-${base}${ext ? `.${ext}` : ""}`;
}

const isMediaKey = (key: string) => /^videos\/[a-z0-9][a-z0-9.-]*$/.test(key);

/**
 * Serveert een object uit R2 met Range-support (nodig om in een video te
 * spoelen en om af te spelen terwijl het bestand nog binnenkomt). Objectnamen
 * zijn uniek, dus de browser mag ze onbeperkt cachen.
 */
async function serveMedia(req: Request, env: Env, key: string, cors: Record<string, string>): Promise<Response> {
  const headers = new Headers(cors);
  headers.set("Accept-Ranges", "bytes");
  headers.set("Cache-Control", "public, max-age=31536000, immutable");

  if (req.method === "HEAD") {
    const head = await env.MEDIA.head(key);
    if (!head) return new Response(null, { status: 404, headers });
    head.writeHttpMetadata(headers);
    headers.set("ETag", head.httpEtag);
    headers.set("Content-Length", String(head.size));
    return new Response(null, { status: 200, headers });
  }

  const hasRange = req.headers.has("Range");
  let obj: R2Object | R2ObjectBody | null;
  try {
    obj = await env.MEDIA.get(key, { range: req.headers, onlyIf: req.headers });
  } catch {
    // Ongeldig bereik (bv. voorbij het einde van het bestand).
    const head = await env.MEDIA.head(key);
    if (!head) return new Response(null, { status: 404, headers });
    headers.set("Content-Range", `bytes */${head.size}`);
    return new Response(null, { status: 416, headers });
  }
  if (!obj) return new Response("Niet gevonden", { status: 404, headers });

  obj.writeHttpMetadata(headers);
  headers.set("ETag", obj.httpEtag);

  // Voorwaarde (If-None-Match) klopt: geen body nodig.
  if (!("body" in obj)) return new Response(null, { status: 304, headers });

  if (hasRange && obj.range) {
    const r = obj.range as { offset?: number; length?: number; suffix?: number };
    let start = 0;
    let end = obj.size - 1;
    if (r.suffix !== undefined) start = Math.max(0, obj.size - r.suffix);
    else {
      start = r.offset ?? 0;
      if (r.length !== undefined) end = Math.min(obj.size - 1, start + r.length - 1);
    }
    headers.set("Content-Range", `bytes ${start}-${end}/${obj.size}`);
    headers.set("Content-Length", String(end - start + 1));
    return new Response(obj.body, { status: 206, headers });
  }

  headers.set("Content-Length", String(obj.size));
  return new Response(obj.body, { status: 200, headers });
}

/** Upload-endpoints (multipart naar R2). Geeft null als het pad niet klopt. */
async function handleUpload(
  req: Request,
  env: Env,
  path: string,
  url: URL,
  cors: Record<string, string>,
): Promise<Response | null> {
  if (!path.startsWith("/media/uploads")) return null;
  if (!(await validToken(env, bearer(req)))) return json({ error: "Niet ingelogd" }, { status: 401 }, cors);

  if (path === "/media/uploads" && req.method === "POST") {
    const { filename, contentType } = (await req.json().catch(() => ({}))) as {
      filename?: string;
      contentType?: string;
    };
    if (!filename) throw new Error("Bestandsnaam ontbreekt");
    const type = contentType && /^video\/[a-z0-9.+-]+$/i.test(contentType) ? contentType : "video/mp4";
    const key = mediaKey(filename);
    const upload = await env.MEDIA.createMultipartUpload(key, { httpMetadata: { contentType: type } });
    return json({ key: upload.key, uploadId: upload.uploadId, partSize: PART_SIZE }, { status: 200 }, cors);
  }

  if (path === "/media/uploads/part" && req.method === "PUT") {
    const key = url.searchParams.get("key") || "";
    const uploadId = url.searchParams.get("uploadId") || "";
    const part = Number(url.searchParams.get("part"));
    if (!isMediaKey(key) || !uploadId) throw new Error("Ongeldige upload");
    if (!Number.isInteger(part) || part < 1 || part > 10000) throw new Error("Ongeldig stuknummer");
    if (!req.body) throw new Error("Leeg stuk");
    const upload = env.MEDIA.resumeMultipartUpload(key, uploadId);
    const uploaded = await upload.uploadPart(part, req.body);
    return json(uploaded, { status: 200 }, cors);
  }

  if (path === "/media/uploads/complete" && req.method === "POST") {
    const { key, uploadId, parts } = (await req.json().catch(() => ({}))) as {
      key?: string;
      uploadId?: string;
      parts?: R2UploadedPart[];
    };
    if (!key || !isMediaKey(key) || !uploadId || !Array.isArray(parts) || parts.length === 0) {
      throw new Error("Ongeldige upload");
    }
    const upload = env.MEDIA.resumeMultipartUpload(key, uploadId);
    const sorted = [...parts].sort((a, b) => a.partNumber - b.partNumber);
    await upload.complete(sorted);
    return json({ key, url: `${url.origin}/media/${key}` }, { status: 200 }, cors);
  }

  if (path === "/media/uploads/abort" && req.method === "POST") {
    const { key, uploadId } = (await req.json().catch(() => ({}))) as { key?: string; uploadId?: string };
    if (key && isMediaKey(key) && uploadId) {
      await env.MEDIA.resumeMultipartUpload(key, uploadId).abort().catch(() => {});
    }
    return new Response(null, { status: 204, headers: cors });
  }

  return json({ error: "Niet gevonden" }, { status: 404 }, cors);
}

/* ------------------------------------------------------------------- fetch */

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const cors = corsHeaders(req, env);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

    const url = new URL(req.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";

    try {
      // ---- auth ----
      if (path === "/login" && req.method === "POST") {
        const { password } = (await req.json().catch(() => ({}))) as { password?: string };
        if (!password || !timingSafeEqual(password, env.ADMIN_PASSWORD)) {
          return json({ error: "Onjuist wachtwoord" }, { status: 401 }, cors);
        }
        return json({ token: await makeToken(env) }, { status: 200 }, cors);
      }

      if (path === "/me" && req.method === "GET") {
        return json({ authed: await validToken(env, bearer(req)) }, { status: 200 }, cors);
      }

      // ---- media (video-originelen in R2) ----
      if (path.startsWith("/media/") && !path.startsWith("/media/uploads") && (req.method === "GET" || req.method === "HEAD")) {
        const key = decodeURIComponent(path.slice("/media/".length));
        if (!isMediaKey(key)) return json({ error: "Niet gevonden" }, { status: 404 }, cors);
        return serveMedia(req, env, key, cors);
      }
      const upload = await handleUpload(req, env, path, url, cors);
      if (upload) return upload;

      // ---- projects ----
      if (path === "/projects" && req.method === "GET") {
        const list = await readProjects(env);
        return json(list, { status: 200 }, cors);
      }

      if (path === "/projects" && req.method === "POST") {
        if (!(await validToken(env, bearer(req)))) return json({ error: "Niet ingelogd" }, { status: 401 }, cors);
        const project = sanitize(await req.json().catch(() => ({})));
        const list = await readProjects(env);
        if (list.some((p) => p.slug === project.slug)) {
          return json({ error: "Er bestaat al een project met deze slug" }, { status: 409 }, cors);
        }
        list.push(project);
        await writeProjects(env, list);
        return json(project, { status: 201 }, cors);
      }

      const detail = path.match(/^\/projects\/([^/]+)$/);
      if (detail) {
        const slug = decodeURIComponent(detail[1]);

        if (req.method === "PUT") {
          if (!(await validToken(env, bearer(req)))) return json({ error: "Niet ingelogd" }, { status: 401 }, cors);
          const project = sanitize(await req.json().catch(() => ({})));
          const list = await readProjects(env);
          const i = list.findIndex((p) => p.slug === slug);
          // slug mag wijzigen; controleer botsing met een ander project
          if (project.slug !== slug && list.some((p) => p.slug === project.slug)) {
            return json({ error: "Er bestaat al een project met deze slug" }, { status: 409 }, cors);
          }
          if (i === -1) list.push(project);
          else list[i] = project;
          await writeProjects(env, list);
          return json(project, { status: 200 }, cors);
        }

        if (req.method === "DELETE") {
          if (!(await validToken(env, bearer(req)))) return json({ error: "Niet ingelogd" }, { status: 401 }, cors);
          const list = await readProjects(env);
          await writeProjects(env, list.filter((p) => p.slug !== slug));
          return new Response(null, { status: 204, headers: cors });
        }
      }

      return json({ error: "Niet gevonden" }, { status: 404 }, cors);
    } catch (err) {
      return json({ error: err instanceof Error ? err.message : "Serverfout" }, { status: 400 }, cors);
    }
  },
};
