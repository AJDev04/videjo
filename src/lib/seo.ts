/**
 * Gedeelde SEO-gegevens: de bedrijfsentiteit (schema.org), de beeldbank met
 * alt-teksten en hulpjes voor structured data. Bewust zonder React en zonder
 * `import.meta.env`, zodat ook vite.config.ts (sitemap-generatie bij de build)
 * dit bestand kan importeren.
 *
 * Alt-teksten beschrijven wat er écht op de foto staat: Google Images rankt op
 * die tekst (plus de omliggende pagina), niet op de bestandsnaam van een
 * Cloudflare Images-ID.
 */

export const SITE_URL = "https://videjo.be";
export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** Deel-afbeelding (1200×630, het formaat dat Facebook/LinkedIn/X verwachten). */
export const OG_IMAGE = {
  url: `${SITE_URL}/images/og-videjo.jpg`,
  width: 1200,
  height: 630,
};

export const CONTACT = {
  email: "info@videjo.be",
  phones: ["+32494276276", "+32475831351"],
};

export const SOCIALS = [
  "https://www.linkedin.com/company/videjobe/",
  "https://www.instagram.com/videjo.be/",
  "https://www.tiktok.com/@videjo.be",
];

export const FOUNDERS = [
  {
    id: `${SITE_URL}/about#joren`,
    name: "Joren Frederickx",
    first: "Joren",
    photo: "/images/founders/joren.jpg",
    alt: "Joren Frederickx, medeoprichter van videoproductiehuis VIDEJO",
  },
  {
    id: `${SITE_URL}/about#alexandre`,
    name: "Alexandre Rutkowski",
    first: "Alexandre",
    photo: "/images/founders/alexandre.jpg",
    alt: "Alexandre Rutkowski, medeoprichter van videoproductiehuis VIDEJO",
  },
];

/** De vier disciplines, zoals ze in schema.org als dienst verschijnen. */
export const SERVICES = [
  {
    name: "Videoproductie en bedrijfsfilms",
    serviceType: "Videoproductie",
    description:
      "Merkfilms, bedrijfsvideo's, aftermovies en socialcontent (ook verticaal 9:16), van concept en draaidag tot finale montage.",
    url: `${SITE_URL}/expertise?filter=film`,
  },
  {
    name: "Dronebeelden en luchtopnames",
    serviceType: "Drone-video en luchtfotografie",
    description:
      "Luchtbeelden in 4K door piloten met het Europese A1/A3-attest: orbit- en fly-through-shots, vastgoedtours en panorama's voor bedrijven, events en vastgoed.",
    url: `${SITE_URL}/expertise?filter=drones`,
  },
  {
    name: "Videomontage en postproductie",
    serviceType: "Videomontage",
    description:
      "Montage, kleurcorrectie, sounddesign, muziek en ondertiteling, voor eigen beelden of beelden die je zelf aanlevert.",
    url: `${SITE_URL}/expertise?filter=editing`,
  },
  {
    name: "Bedrijfsfotografie",
    serviceType: "Fotografie",
    description:
      "Productfoto's, portretten en sfeerreportages voor bedrijven, horeca en events, geleverd als bewerkte selectie.",
    url: `${SITE_URL}/expertise?filter=photo`,
  },
];

/* --------------------------------------------------------------- beeldbank */

const CF_IMAGES = "https://imagedelivery.net/VikWnsttIHX_i1Cykp4eeA";
const cf = (id: string) => `${CF_IMAGES}/${id}/public`;

export interface SeoImage {
  src: string;
  alt: string;
}

/**
 * Gallerij op /projecten (de "dome"). Volgorde bewust dooreengehaald zodat
 * gelijkaardige foto's niet naast elkaar belanden.
 */
export const GALLERY_IMAGES: SeoImage[] = [
  { src: cf("e7c8e39e-411c-4406-3986-30488edc5900"), alt: "Porsche 911 GT3 Cup-raceauto achter de omheining van het circuit, autosportfotografie" },
  { src: cf("492f18a7-2a6f-49fc-1b34-57cea66a0400"), alt: "Gele Audi R8 LMS GT3-raceauto in de paddock tussen het publiek" },
  { src: cf("7d95e18a-cb43-4938-8159-284d601f2c00"), alt: "Bronskleurige Porsche 911 GT3 Cup op de startgrid met toeschouwers" },
  { src: cf("0c7738bc-f9a7-4309-5be2-f2dc56abcb00"), alt: "Close-up van de neus van een blauwe Mercedes-AMG GT3-raceauto" },
  { src: cf("5cda2b1f-4bc5-427e-db61-72c66a578900"), alt: "Detail van de motorkap en luchtinlaten van een Porsche 911 GT3 Cup" },
  { src: cf("29d3894e-e755-4d2f-6143-71ec165b0600"), alt: "Grijze Porsche 911 GT3 Cup met racehelm op het dak in de paddock" },
  { src: cf("e0e734d0-8954-4387-bf35-cd9ef4441200"), alt: "Gele Audi R8 LMS GT3 in actie op het circuit" },
  { src: cf("eb21fcb0-9e10-4428-b206-72172fbc6500"), alt: "Gele Audi R8 LMS GT3 met racehelm op het dak onder een donkere lucht" },
  { src: cf("7ae99c53-1080-47c2-a385-eed4acf8f500"), alt: "Laadkraan van Appelmans tegen een blauwe lucht, bedrijfsfotografie" },
  { src: cf("5cb327d0-11da-4550-3adb-2fa84ae84d00"), alt: "Blauwe Mercedes-AMG GT3-raceauto in de paddock op een bewolkte racedag" },
  { src: cf("58427d05-a4a8-42bf-df91-e97f2df4d800"), alt: "Koplamp en neus van een Porsche 911 GT3 Cup, detailfoto" },
  { src: cf("d5db942e-81c6-4637-7e7d-e909e6907000"), alt: "Gefrituurde visfilets met citroen op borden in een restaurantkeuken, foodfotografie" },
  { src: cf("2472d0ef-7a9a-4896-72b3-693815991a00"), alt: "Laadkraan met gele haak van Appelmans in open lucht, bedrijfsfotografie" },
];

/**
 * Projectthumbnails (stills uit de video's) per project-slug. Een slug zonder
 * eigen thumbnail valt terug op een still uit Cloudflare Stream.
 */
export const PROJECT_THUMBS: Record<string, SeoImage> = {
  "t-misverstand": {
    src: cf("26136925-7e9f-4c77-8e30-b4bfc98d6d00"),
    alt: "Borden met gegrild rundvlees en frietjes in de keuken van restaurant 't Misverstand",
  },
  appelmans: {
    src: cf("e0823330-e015-4957-a57e-eca0110b6b00"),
    alt: "Laadkraan op een vrachtwagen van Appelmans, still uit de bedrijfsfilm",
  },
  primero: {
    src: cf("841a3c47-60ef-482d-a0e2-3b45ce2d4e00"),
    alt: "Dronebeeld van de bouw van padelclub Primero in Lennik",
  },
  mossmasters: {
    src: cf("7ee640f1-31da-43f9-72f7-44a36cf0f900"),
    alt: "Moss Masters reinigt een pannendak vanuit een hoogwerker, dronebeeld",
  },
};

/** Cloudflare Stream-ID uit een projectvideo-URL, of null. */
export function streamId(url: string): { host: string; id: string } | null {
  const m = url.match(/(customer-[a-z0-9]+\.cloudflarestream\.com)\/([a-f0-9]{32})/i);
  return m ? { host: m[1], id: m[2] } : null;
}

/** Still uit een Stream-video (zelfde frame als de poster van de player). */
export const streamThumb = (host: string, id: string, height = 1080) =>
  `https://${host}/${id}/thumbnails/thumbnail.jpg?time=1s&height=${height}`;

/** Thumbnail voor een project: vaste foto heeft voorrang, anders een Stream-still. */
export function projectThumb(slug: string, videos: string[], name: string): SeoImage | null {
  if (PROJECT_THUMBS[slug]) return PROJECT_THUMBS[slug];
  for (const url of videos) {
    const s = streamId(url);
    if (s) return { src: streamThumb(s.host, s.id, 640), alt: `Still uit de video voor ${name}` };
  }
  return null;
}

/**
 * Alt-tekst per Stream-video voor de still die de player vóór het afspelen
 * toont (time=1s). Die still staat als echte <img> op de projectpagina, zodat
 * Google Images hem kan tonen en naar de projectpagina linkt. Beschreven naar
 * wat er op dat frame echt te zien is.
 */
export const VIDEO_STILL_ALTS: Record<string, string> = {
  "5c866346c2d2a09877bf81e8bddb05ae":
    "Bedrijfsgebouw en werkplaats van Appelmans vanuit de lucht, still uit de bedrijfsfilm van VIDEJO",
  "6114e0298426f96d27110c2b0a6f790d":
    "Interieur van de nieuwe padelhal van Primero in Lennik tijdens de bouw, still uit de video van VIDEJO",
  f48bd63c3783449f346d2c25af0aa7ff:
    "Restaurant 't Misverstand in Sint-Martens-Bodegem met veranda en terras vanuit de lucht, still uit de video van VIDEJO",
  "4357aee737f8ea23e3caea81b3f8078f":
    "Het team van restaurant 't Misverstand in het restaurant, still uit de video van VIDEJO",
  b14a363cbe3a0b111e1840f9f3aea2b6:
    "Dronebeelden van een pannendak met torentje voor Moss Masters, still uit de video van VIDEJO",
};

/** Alt-tekst voor de still van een video; nieuwe video's krijgen een nette terugval. */
export const videoStillAlt = (id: string, name: string) =>
  VIDEO_STILL_ALTS[id] ?? `Still uit de video die VIDEJO maakte voor ${name}`;

/**
 * Opnamedatum per Stream-video (YYYY-MM-DD). Google eist een `uploadDate` voor
 * video-resultaten; Cloudflare geeft die niet publiek prijs. Een video zonder
 * datum hier krijgt geen VideoObject (liever geen markup dan een gegokte datum).
 */
export const VIDEO_DATES: Record<string, string> = {};

/* ------------------------------------------------------- structured data */

type Json = Record<string, unknown>;

/** De bedrijfsentiteit. Volledig op de homepage; elders via `@id` verwezen. */
/** Werkgebied (bevestigd 2026-12-01): Brussel en Vlaams-Brabant, verder in overleg. */
export const AREA_SERVED = [
  { "@type": "City", name: "Dilbeek" },
  { "@type": "City", name: "Brussel" },
  { "@type": "AdministrativeArea", name: "Vlaams-Brabant" },
];

export const organizationJsonLd = (): Json => ({
  "@type": "ProfessionalService",
  "@id": ORG_ID,
  name: "VIDEJO",
  alternateName: "VIDEJO videoproductie",
  description:
    "VIDEJO is een videoproductiehuis uit Dilbeek dat bedrijfsfilms, dronebeelden, videomontage en fotografie maakt voor bedrijven, horeca en events in Brussel en Vlaams-Brabant.",
  url: `${SITE_URL}/`,
  email: CONTACT.email,
  telephone: CONTACT.phones[0],
  logo: {
    "@type": "ImageObject",
    url: `${SITE_URL}/images/logo.png`,
    width: 1523,
    height: 1586,
  },
  image: [OG_IMAGE.url, ...Object.values(PROJECT_THUMBS).map((t) => t.src)],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Dilbeek",
    postalCode: "1700",
    addressRegion: "Vlaams-Brabant",
    addressCountry: "BE",
  },
  areaServed: AREA_SERVED,
  vatID: "BE1037894456",
  sameAs: SOCIALS,
  founder: FOUNDERS.map((f) => ({ "@id": f.id })),
  contactPoint: CONTACT.phones.map((telephone) => ({
    "@type": "ContactPoint",
    contactType: "sales",
    telephone,
    email: CONTACT.email,
    availableLanguage: ["nl", "fr", "en"],
  })),
  knowsAbout: [
    "Videoproductie",
    "Bedrijfsfilm",
    "Merkfilm",
    "Dronevideo",
    "Luchtfotografie",
    "Videomontage",
    "Kleurcorrectie",
    "Bedrijfsfotografie",
    "Socialmediacontent",
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Diensten van VIDEJO",
    itemListElement: SERVICES.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.name, description: s.description, url: s.url },
    })),
  },
});

export const websiteJsonLd = (): Json => ({
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: `${SITE_URL}/`,
  name: "VIDEJO",
  inLanguage: "nl-BE",
  publisher: { "@id": ORG_ID },
});

export const personJsonLd = (): Json[] =>
  FOUNDERS.map((f) => ({
    "@type": "Person",
    "@id": f.id,
    name: f.name,
    jobTitle: "Medeoprichter en videomaker",
    image: `${SITE_URL}${f.photo}`,
    worksFor: { "@id": ORG_ID },
  }));

/** Kruimelpad: Home > … (Google toont dit i.p.v. de kale URL). */
export const breadcrumbJsonLd = (items: { name: string; path: string }[]): Json => ({
  "@type": "BreadcrumbList",
  itemListElement: [{ name: "Home", path: "/" }, ...items].map((item, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: item.name,
    item: `${SITE_URL}${item.path}`,
  })),
});

/** WebPage-node die de pagina aan site en bedrijf koppelt. */
export const webPageJsonLd = (
  type: string,
  path: string,
  name: string,
  description: string,
  extra: Json = {},
): Json => ({
  "@type": type,
  "@id": `${SITE_URL}${path}#webpage`,
  url: `${SITE_URL}${path}`,
  name,
  description,
  inLanguage: "nl-BE",
  isPartOf: { "@id": WEBSITE_ID },
  about: { "@id": ORG_ID },
  ...extra,
});
