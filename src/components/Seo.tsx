import { Head } from "vite-react-ssg";
import { OG_IMAGE } from "../lib/seo";

/**
 * Standaard robots-regel. `max-image-preview:large` laat Google grote
 * beeldvoorbeelden tonen (Google Images, Discover); zonder die regel mag het
 * enkel een kleine thumbnail gebruiken. Snippet- en videovoorbeelden: onbeperkt.
 */
const DEFAULT_ROBOTS =
  "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

export interface SeoProps {
  title: string;
  description?: string;
  keywords?: string;
  author?: string;
  canonical?: string;
  robots?: string;
  og?: {
    title?: string;
    description?: string;
    type?: string;
    url?: string;
    /** Absolute URL; standaard de VIDEJO-deelafbeelding (1200×630). */
    image?: string;
    imageWidth?: number;
    imageHeight?: number;
    imageAlt?: string;
    locale?: string;
  };
  /**
   * Structured data. Eén object, of meerdere nodes die samen in één
   * `@graph` belanden (zo kunnen ze via `@id` naar elkaar verwijzen).
   */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  /**
   * Pagina-specifieke CSS als string (geïmporteerd met `?inline`). Wordt per
   * route in de <head> geïnjecteerd en bij navigatie weg weer verwijderd, zodat
   * pagina-stylesheets elkaar niet overschrijven (bv. .hero in index.css vs
   * portfolio.css). De CSS-bestanden zelf blijven ongewijzigd.
   */
  pageCss?: string;
}

export default function Seo({
  title,
  description,
  keywords,
  author,
  canonical,
  robots = DEFAULT_ROBOTS,
  og,
  jsonLd,
  pageCss,
}: SeoProps) {
  // Zonder eigen beeld valt elke pagina terug op de VIDEJO-deelafbeelding, met
  // haar échte afmetingen (de oude 1200×630-claim klopte niet voor dat bestand).
  const ogImage = og?.image ?? (og ? OG_IMAGE.url : undefined);
  const ogImageW = og?.image ? og.imageWidth : OG_IMAGE.width;
  const ogImageH = og?.image ? og.imageHeight : OG_IMAGE.height;
  const ld = Array.isArray(jsonLd)
    ? { "@context": "https://schema.org", "@graph": jsonLd }
    : jsonLd && { "@context": "https://schema.org", ...jsonLd };

  const head = (
    <Head>
      <title>{title}</title>
      {description && <meta name="description" content={description} />}
      {keywords && <meta name="keywords" content={keywords} />}
      {author && <meta name="author" content={author} />}
      <meta name="robots" content={robots} />
      {canonical && <link rel="canonical" href={canonical} />}
      {og?.title && <meta property="og:title" content={og.title} />}
      {og?.description && (
        <meta property="og:description" content={og.description} />
      )}
      {og?.type && <meta property="og:type" content={og.type} />}
      {og?.url && <meta property="og:url" content={og.url} />}
      {ogImage && <meta property="og:image" content={ogImage} />}
      {ogImage && ogImageW && (
        <meta property="og:image:width" content={String(ogImageW)} />
      )}
      {ogImage && ogImageH && (
        <meta property="og:image:height" content={String(ogImageH)} />
      )}
      {ogImage && (
        <meta property="og:image:alt" content={og?.imageAlt ?? og?.title ?? title} />
      )}
      {og?.locale && <meta property="og:locale" content={og.locale} />}
      <meta property="og:site_name" content="VIDEJO" />
      {/* Zonder deze twee valt een gedeelde link op X/Twitter terug op een
          kale tekstkaart, ook al staan de og:-tags er wel. */}
      <meta
        name="twitter:card"
        content={ogImage ? "summary_large_image" : "summary"}
      />
      {og?.title && <meta name="twitter:title" content={og.title} />}
      {og?.description && (
        <meta name="twitter:description" content={og.description} />
      )}
      {ogImage && <meta name="twitter:image" content={ogImage} />}
      {ld && <script type="application/ld+json">{JSON.stringify(ld)}</script>}
    </Head>
  );

  // Let op: <style> binnen <Head> wordt door vite-react-ssg niet naar de
  // statische HTML gerenderd. Daarom injecteren we de pagina-CSS als gewoon
  // element in de component-tree: dat komt wél in de SSG-HTML én React
  // verwijdert het bij route-wissel, zodat pagina-stylesheets geïsoleerd blijven.
  if (!pageCss) return head;
  return (
    <>
      {head}
      <style type="text/css" dangerouslySetInnerHTML={{ __html: pageCss }} />
    </>
  );
}
