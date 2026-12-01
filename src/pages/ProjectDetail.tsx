import { useLoaderData, useParams, type LoaderFunctionArgs } from "react-router-dom";
import ProjectPage from "../components/ProjectPage";
import type { AdminProject } from "../lib/projects";

/**
 * Tijdens de build haalt deze loader het project uit de API, zodat de pagina
 * volledig voor-gerenderd wordt (titel, uitleg, logo, video-markup). In de
 * browser vervangt vite-react-ssg de loader door het opgeslagen build-resultaat;
 * voor een project dat pas ná de build bijkwam is dat `null` en laadt
 * ProjectPage het live uit de API.
 */
export async function loader({ params }: LoaderFunctionArgs): Promise<AdminProject | null> {
  const { fetchProjectsForBuild } = await import("../lib/projectData");
  const list = await fetchProjectsForBuild();
  return list.find((p) => p.slug === params.slug) ?? null;
}

/** Dynamische projectpagina: /projecten/:slug. */
export const Component = () => {
  const { slug } = useParams();
  const initial = useLoaderData() as AdminProject | null;
  return <ProjectPage slug={slug ?? ""} initial={initial ?? undefined} />;
};
