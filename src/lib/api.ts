/**
 * Client voor de VIDEJO project-API (Cloudflare Worker). De basis-URL komt uit
 * `VITE_API_URL` (zie .env.example). Lezen is publiek; schrijf-acties sturen het
 * login-token mee als `Authorization: Bearer …` (bewaard in sessionStorage).
 */
import type { AdminProject } from "./projects";

const API = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const TOKEN_KEY = "videjo_admin_token";

export function getToken(): string | null {
  if (typeof sessionStorage === "undefined") return null;
  return sessionStorage.getItem(TOKEN_KEY);
}

function setToken(token: string | null): void {
  if (typeof sessionStorage === "undefined") return;
  if (token) sessionStorage.setItem(TOKEN_KEY, token);
  else sessionStorage.removeItem(TOKEN_KEY);
}

export function isLoggedIn(): boolean {
  return getToken() !== null;
}

async function req<T>(path: string, opts: RequestInit = {}): Promise<T> {
  if (!API) throw new Error("VITE_API_URL is niet ingesteld");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((opts.headers as Record<string, string>) || {}),
  };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API}${path}`, { ...opts, headers });
  if (res.status === 401) setToken(null);
  if (!res.ok) {
    let message = `Fout ${res.status}`;
    try {
      const body = (await res.json()) as { error?: string };
      if (body?.error) message = body.error;
    } catch {
      /* niet-JSON respons */
    }
    throw new Error(message);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const getProjects = (): Promise<AdminProject[]> => req<AdminProject[]>("/projects");

export async function login(password: string): Promise<void> {
  const data = await req<{ token: string }>("/login", {
    method: "POST",
    body: JSON.stringify({ password }),
  });
  setToken(data.token);
}

export function logout(): void {
  setToken(null);
}

export const createProject = (project: AdminProject): Promise<AdminProject> =>
  req<AdminProject>("/projects", { method: "POST", body: JSON.stringify(project) });

export const updateProject = (slug: string, project: AdminProject): Promise<AdminProject> =>
  req<AdminProject>(`/projects/${encodeURIComponent(slug)}`, {
    method: "PUT",
    body: JSON.stringify(project),
  });

export const deleteProject = (slug: string): Promise<void> =>
  req<void>(`/projects/${encodeURIComponent(slug)}`, { method: "DELETE" });

/* ------------------------------------------------------------ video-upload */

interface UploadedPart {
  partNumber: number;
  etag: string;
}

/** Eén stuk uploaden met XHR (fetch geeft geen upload-voortgang). */
function putPart(
  url: string,
  blob: Blob,
  onBytes: (sent: number) => void,
): Promise<UploadedPart> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    const token = getToken();
    if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.setRequestHeader("Content-Type", "application/octet-stream");
    xhr.upload.onprogress = (e) => onBytes(e.loaded);
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(JSON.parse(xhr.responseText) as UploadedPart);
        } catch {
          reject(new Error("Onverwacht antwoord van de server"));
        }
      } else {
        if (xhr.status === 401) setToken(null);
        let message = `Fout ${xhr.status}`;
        try {
          message = (JSON.parse(xhr.responseText) as { error?: string }).error || message;
        } catch {
          /* niet-JSON */
        }
        reject(new Error(message));
      }
    };
    xhr.onerror = () => reject(new Error("Netwerkfout tijdens upload"));
    xhr.send(blob);
  });
}

/**
 * Uploadt een video naar R2 (via de Worker) in stukken van ±25 MB, 3 tegelijk,
 * met tot 3 pogingen per stuk. Geeft de publieke URL van het bestand terug.
 */
export async function uploadVideo(
  file: File,
  onProgress?: (fraction: number) => void,
): Promise<string> {
  if (!API) throw new Error("VITE_API_URL is niet ingesteld");
  const { key, uploadId, partSize } = await req<{ key: string; uploadId: string; partSize: number }>(
    "/media/uploads",
    { method: "POST", body: JSON.stringify({ filename: file.name, contentType: file.type }) },
  );

  const total = Math.max(1, Math.ceil(file.size / partSize));
  const sentPerPart = new Map<number, number>();
  const report = () => {
    let sent = 0;
    sentPerPart.forEach((v) => (sent += v));
    onProgress?.(Math.min(1, sent / Math.max(1, file.size)));
  };

  const parts: UploadedPart[] = [];
  let next = 1;
  const worker = async () => {
    while (next <= total) {
      const n = next++;
      const blob = file.slice((n - 1) * partSize, Math.min(file.size, n * partSize));
      const url =
        `${API}/media/uploads/part?key=${encodeURIComponent(key)}` +
        `&uploadId=${encodeURIComponent(uploadId)}&part=${n}`;
      for (let attempt = 1; ; attempt++) {
        try {
          const part = await putPart(url, blob, (b) => {
            sentPerPart.set(n, b);
            report();
          });
          sentPerPart.set(n, blob.size);
          report();
          parts.push(part);
          break;
        } catch (err) {
          sentPerPart.set(n, 0);
          if (attempt >= 3) throw err;
          await new Promise((r) => setTimeout(r, 1500 * attempt));
        }
      }
    }
  };

  try {
    await Promise.all([worker(), worker(), worker()]);
    const { url } = await req<{ url: string }>("/media/uploads/complete", {
      method: "POST",
      body: JSON.stringify({ key, uploadId, parts }),
    });
    return url;
  } catch (err) {
    await req<void>("/media/uploads/abort", {
      method: "POST",
      body: JSON.stringify({ key, uploadId }),
    }).catch(() => {});
    throw err;
  }
}
