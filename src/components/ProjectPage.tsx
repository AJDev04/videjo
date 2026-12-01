import ProjectLanding from "./ProjectLanding";
import ProjectBody from "./ProjectBody";
import SmartLink from "./SmartLink";
import Seo from "./Seo";
import { useProjects } from "../lib/useProjects";
import { useLanguage } from "../lib/lang";
import { useT } from "../lib/i18n";
import { localized, type AdminProject } from "../lib/projects";
import {
  ORG_ID,
  SITE_URL,
  VIDEO_DATES,
  breadcrumbJsonLd,
  projectThumb,
  streamId,
  streamThumb,
  videoStillAlt,
  webPageJsonLd,
} from "../lib/seo";

/**
 * De still van de eerste video (dezelfde foto die de player vóór het afspelen
 * toont, als echte <img> op de pagina). Hét beeld van de projectpagina voor
 * Google Images, het schema en gedeelde links.
 */
function projectStill(project: AdminProject, name: string) {
  for (const url of project.videos) {
    const s = streamId(url);
    if (s) return { src: streamThumb(s.host, s.id), alt: videoStillAlt(s.id, name), width: 1920, height: 1080 };
  }
  return null;
}

/** Meta-description uit de projectuitleg: max ±155 tekens, op een woordgrens. */
function metaDescription(info: string, name: string): string {
  const text = info.replace(/\s+/g, " ").trim();
  if (!text) return `Bekijk het videoproject dat VIDEJO maakte voor ${name}: bedrijfsfilm, dronebeelden en montage, volledig in eigen huis.`;
  if (text.length <= 155) return text;
  const cut = text.slice(0, 152);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

/** Structured data voor één project: pagina, kruimelpad en (waar mogelijk) video's. */
function projectJsonLd(project: AdminProject, name: string, title: string, description: string) {
  const path = `/projecten/${project.slug}`;
  const thumb = projectThumb(project.slug, project.videos, name);
  const still = projectStill(project, name);
  const info = project.info.nl.trim();
  const videos = project.videos.flatMap((url, i) => {
    const s = streamId(url);
    const uploadDate = s && VIDEO_DATES[s.id];
    if (!s || !uploadDate) return [];
    return [
      {
        "@type": "VideoObject",
        name: project.videos.length > 1 ? `${name}: video ${i + 1}` : `${name}: video door VIDEJO`,
        description: info || description,
        thumbnailUrl: [streamThumb(s.host, s.id)],
        uploadDate,
        embedUrl: `https://${s.host}/${s.id}/iframe`,
        publisher: { "@id": ORG_ID },
      },
    ];
  });
  return [
    webPageJsonLd("ItemPage", path, title, description, {
      ...((still ?? thumb) && {
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: (still ?? thumb)!.src,
          caption: (still ?? thumb)!.alt,
          ...(still && { width: still.width, height: still.height }),
        },
      }),
      mainEntity: {
        "@type": "CreativeWork",
        name: `Videoproject voor ${name}`,
        description: info || description,
        url: `${SITE_URL}${path}`,
        creator: { "@id": ORG_ID },
        image: [still?.src, thumb?.src].filter(Boolean),
        ...(videos.length && { video: videos }),
      },
    }),
    breadcrumbJsonLd([
      { name: "Projecten", path: "/projecten" },
      { name, path },
    ]),
  ];
}

/**
 * Volledige individuele projectpagina: landing-hero (klantlogo + terug-knop) +
 * de projectinhoud (video-showcase + "HET PROJECT"). Het project wordt op basis
 * van de slug uit de API-data (`useProjects`) gehaald; titel en uitleg volgen de
 * actieve taal.
 */
export default function ProjectPage({
  slug,
  initial,
}: {
  slug: string;
  /** Project zoals bij de build opgehaald (voor-gerenderde HTML). */
  initial?: AdminProject;
}) {
  const { projects, loading, error } = useProjects();
  const { lang } = useLanguage();
  const t = useT();
  const live = projects.find((p) => p.slug === slug);
  // Zolang de live-data laadt (of faalt) tonen we de build-versie: die is
  // identiek aan de voor-gerenderde HTML, dus geen hydratie-verschil. Daarna
  // wint de live-data, zodat wijzigingen via /admin meteen zichtbaar zijn.
  const project = loading || error ? initial ?? live : live;

  // Nog aan het laden (en niet in de fallback-lijst): lege navy hero.
  if (!project) {
    return (
      <>
        {/* Een onbekende slug rendert deze lege pagina met status 200; zonder
            noindex kan een zoekmachine hem als volwaardige pagina opnemen. */}
        <Seo
          title={`${t.projecten.title} | VIDEJO`}
          robots="noindex, follow"
        />
        <section
          style={{
            minHeight: "100svh",
            display: "grid",
            placeItems: "center",
            background: "var(--color-primary, #26225e)",
            color: "var(--color-cream, #faf8ce)",
            textAlign: "center",
            padding: "2rem",
            gap: "1rem",
          }}
        >
          {loading ? (
            <p style={{ fontWeight: 700 }}>{t.project.loading}</p>
          ) : (
            <>
              <p style={{ fontWeight: 700 }}>{t.project.notFound}</p>
              <SmartLink
                to="/projecten"
                style={{
                  color: "var(--color-accent-light, #ffe066)",
                  fontWeight: 700,
                }}
              >
                ← {t.project.backToProjects}
              </SmartLink>
            </>
          )}
        </section>
      </>
    );
  }

  const name = localized(project.name, lang);
  // SEO altijd in het NL (de taal van de voor-gerenderde, geïndexeerde HTML).
  const nlName = localized(project.name, "nl");
  const title = `Videoproject voor ${nlName} | VIDEJO`;
  const description = metaDescription(project.info.nl, nlName);
  // Deelafbeelding: de 16:9-still; zonder Stream-video de projectthumbnail.
  const share: { src: string; alt: string; width?: number; height?: number } | null =
    projectStill(project, nlName) ?? projectThumb(project.slug, project.videos, nlName);
  const url = `${SITE_URL}/projecten/${project.slug}`;

  return (
    <>
      <Seo
        title={title}
        description={description}
        canonical={url}
        og={{
          title,
          description,
          type: "website",
          url,
          ...(share && {
            image: share.src,
            imageAlt: share.alt,
            imageWidth: share.width,
            imageHeight: share.height,
          }),
          locale: "nl_BE",
        }}
        jsonLd={projectJsonLd(project, nlName, title, description)}
      />
      <ProjectLanding logo={project.logo} name={name} />
      <ProjectBody project={project} />
    </>
  );
}
