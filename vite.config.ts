/// <reference types="node" />
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { existsSync, mkdirSync, readdirSync, renameSync, rmdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { DEFAULT_PROJECTS, type AdminProject } from "./src/lib/projects";
import {
  FOUNDERS,
  GALLERY_IMAGES,
  PROJECT_THUMBS,
  SITE_URL,
  streamId,
  streamThumb,
} from "./src/lib/seo";

/** Alle .html-bestanden in de build-map (recursief), als pad t.o.v. die map. */
function htmlFiles(dir: string, root = dir): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return htmlFiles(full, root);
    return name.endsWith(".html") ? [relative(root, full).split(sep).join("/")] : [];
  });
}

/**
 * De projectpagina's komen uit de build als dist/projecten/<slug>.html. Een map
 * "projecten" naast "projecten.html" laat Apache (mod_dir) /projecten echter
 * doorsturen naar /projecten/. Daarom verhuizen ze naar dist/_projecten/;
 * .htaccess serveert /projecten/<slug> vanuit die map.
 */
function moveProjectPages(dir: string) {
  const from = join(dir, "projecten");
  if (!existsSync(from)) return;
  const to = join(dir, "_projecten");
  mkdirSync(to, { recursive: true });
  for (const name of readdirSync(from)) renameSync(join(from, name), join(to, name));
  rmdirSync(from);
}

const xml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Schrijft dist/sitemap.xml na de SSG-build, op basis van de pagina's die écht
 * gebouwd zijn (dus ook elk project). Per pagina staan de foto's erbij die er
 * te zien zijn (image-sitemap): zo vindt Google Images ook de beelden die pas
 * in de browser verschijnen, zoals de gallerij op /projecten.
 */
async function writeSitemap(dir: string, apiUrl: string | undefined) {
  let projects: AdminProject[] = DEFAULT_PROJECTS;
  try {
    const api = (apiUrl || "").replace(/\/+$/, "");
    if (api) {
      const res = await fetch(`${api}/projects`);
      if (res.ok) projects = (await res.json()) as AdminProject[];
    }
  } catch {
    /* geen API → enkel de vaste projecten */
  }

  const images: Record<string, string[]> = {
    "/": projects.flatMap((p) => (PROJECT_THUMBS[p.slug] ? [PROJECT_THUMBS[p.slug].src] : [])),
    "/projecten": GALLERY_IMAGES.map((i) => i.src),
    "/about": FOUNDERS.map((f) => `${SITE_URL}${f.photo}`),
  };
  for (const p of projects) {
    images[`/projecten/${p.slug}`] = p.videos.flatMap((url) => {
      const s = streamId(url);
      return s ? [streamThumb(s.host, s.id)] : [];
    });
  }

  const today = new Date().toISOString().slice(0, 10);
  const paths = htmlFiles(dir)
    // Niet in de sitemap: beheer, foutpagina en de oude doorverwijs-stubs.
    .filter((f) => !/^(admin|404)\.html$/.test(f) && !f.startsWith("pages/"))
    .map((f) => (f === "index.html" ? "/" : `/${f.replace(/\.html$/, "").replace(/^_projecten\//, "projecten/")}`))
    .sort((a, b) => (a === "/" ? -1 : b === "/" ? 1 : a.localeCompare(b)));

  const urls = paths.map((path) => {
    const imgs = (images[path] ?? [])
      .map((src) => `\n    <image:image><image:loc>${xml(src)}</image:loc></image:image>`)
      .join("");
    const loc = path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
    return `  <url>\n    <loc>${xml(loc)}</loc>\n    <lastmod>${today}</lastmod>${imgs}\n  </url>`;
  });

  writeFileSync(
    join(dir, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n` +
      `        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n` +
      `${urls.join("\n")}\n</urlset>\n`,
  );
  console.log(`[sitemap] ${paths.length} pagina's geschreven naar sitemap.xml`);
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react()],
    ssr: {
      // lenis raakt window/document aan; bundelen voor de SSR-build
      noExternal: ["lenis"],
    },
    ssgOptions: {
      onFinished: async (dir: string) => {
        moveProjectPages(dir);
        await writeSitemap(dir, env.VITE_API_URL);
      },
    },
  };
});
