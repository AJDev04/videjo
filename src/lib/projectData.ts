/**
 * Projecten ophalen tijdens de BUILD (SSG). De projectpagina's (/projecten/:slug)
 * worden zo vooraf gerenderd met hun echte titel, uitleg, logo en video's, in
 * plaats van een lege schil die pas in de browser gevuld wordt — dat is wat
 * Google en AI-zoekmachines te zien krijgen.
 *
 * Eén fetch per build (gecachte promise). Is de API onbereikbaar, dan vallen we
 * terug op DEFAULT_PROJECTS zodat de build nooit faalt.
 */
import { DEFAULT_PROJECTS, sortProjects, type AdminProject } from "./projects";

let cache: Promise<AdminProject[]> | null = null;

export function fetchProjectsForBuild(): Promise<AdminProject[]> {
  if (!cache) {
    const api = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
    cache = (async () => {
      if (!api) return DEFAULT_PROJECTS;
      try {
        const res = await fetch(`${api}/projects`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const list = (await res.json()) as AdminProject[];
        return Array.isArray(list) && list.length ? sortProjects(list) : DEFAULT_PROJECTS;
      } catch (err) {
        console.warn(`[ssg] projecten niet opgehaald (${String(err)}); fallback gebruikt`);
        return DEFAULT_PROJECTS;
      }
    })();
  }
  return cache;
}
