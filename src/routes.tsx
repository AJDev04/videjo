import type { RouteRecord } from "vite-react-ssg";
import Layout from "./components/Layout";
import ChromeLayout from "./components/ChromeLayout";

export const routes: RouteRecord[] = [
  {
    path: "/",
    element: <Layout />,
    entry: "src/components/Layout.tsx",
    children: [
      // Hoofdpagina's met gedeelde chrome (master.css + nav + footer)
      {
        element: <ChromeLayout />,
        entry: "src/components/ChromeLayout.tsx",
        children: [
          { index: true, lazy: () => import("./pages/Home") },
          { path: "expertise", lazy: () => import("./pages/Expertise") },
          { path: "projecten", lazy: () => import("./pages/Projecten") },
          // De oude categorie-detailpagina's (auto-shots, cinematic-shots, …) zijn
          // verwijderd: ze waren nergens meer gelinkt, wezen naar een videobestand
          // dat niet bestaat, en werden wél voor-gerenderd en geïndexeerd. De oude
          // URL's leiden nu met een 301 naar de bijhorende expertise-tab
          // (zie public/_redirects en public/.htaccess).
          { path: "about", lazy: () => import("./pages/About") },
          { path: "contact", lazy: () => import("./pages/Contact") },
          // Individuele projectpagina (per klant) — data uit de API. Elk project
          // dat bij de build bestaat wordt vooraf gerenderd (getStaticPaths),
          // zodat zoekmachines de echte inhoud zien. Projecten die later via
          // /admin bijkomen werken meteen (client-side), en krijgen hun eigen
          // statische pagina bij de volgende build.
          // Statische paden hierboven hebben voorrang (react-router-ranking).
          {
            path: "projecten/:slug",
            lazy: () => import("./pages/ProjectDetail"),
            getStaticPaths: async () => {
              const { fetchProjectsForBuild } = await import("./lib/projectData");
              return (await fetchProjectsForBuild()).map((p) => `/projecten/${p.slug}`);
            },
          },
          // Echte 404-pagina (wordt als 404.html gebouwd; .htaccess serveert ze
          // met status 404). Zo indexeert Google geen willekeurige URL's als
          // kopie van de homepage.
          { path: "404", lazy: () => import("./pages/NotFound") },
          { path: "*", lazy: () => import("./pages/NotFound") },
        ],
      },
      // Standalone juridische pagina's (eigen styling, geen master.css/nav/footer)
      { path: "privacy", lazy: () => import("./pages/Privacy") },
      { path: "voorwaarden", lazy: () => import("./pages/Voorwaarden") },
      { path: "cookies", lazy: () => import("./pages/Cookies") },
      // Verborgen beheerpagina (niet in nav/sitemap, noindex).
      { path: "admin", lazy: () => import("./pages/Admin") },
    ],
  },
];
