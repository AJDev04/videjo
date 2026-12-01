import { useEffect, useState } from "react";
import Seo from "../components/Seo";
import { ClientOnly } from "vite-react-ssg";
import BrandHero from "../components/BrandHero";
import TabSection from "../components/TabSection";
import SmartLink from "../components/SmartLink";
import DomeGallery from "../components/DomeGallery";
import { CardContainer, CardBody, CardItem } from "../components/ThreeDCard";
import { useT } from "../lib/i18n";
import { useLanguage } from "../lib/lang";
import { localized } from "../lib/projects";
import { useProjects } from "../lib/useProjects";
import {
  GALLERY_IMAGES,
  breadcrumbJsonLd,
  webPageJsonLd,
} from "../lib/seo";
import projectenCss from "../../css/projecten.css?inline";

// Gallerij-foto's (Cloudflare Images) met per foto een beschrijvende alt-tekst
// voor Google Images: zie GALLERY_IMAGES in src/lib/seo.ts.

const TITLE = "Projecten: bedrijfsfilms, dronebeelden & fotografie | VIDEJO";
const DESCRIPTION =
  "Bekijk bedrijfsfilms, dronebeelden en fotografie van VIDEJO voor o.a. Appelmans, padelclub Primero, Moss Masters en restaurant 't Misverstand.";

/**
 * Wrapper rond de DomeGallery: op gsm grotere/dichtere tegels (minder segments)
 * binnen een full-bleed container; op desktop het ruimere ontwerp.
 */
function GalleryDome() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const apply = () => setMobile(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  return (
    <DomeGallery
      images={GALLERY_IMAGES}
      fit={1}
      minRadius={300}
      maxVerticalRotationDeg={10}
      segments={mobile ? 16 : 20}
      dragDampening={0.4}
      overlayBlurColor="#26225e"
      grayscale={false}
      openedImageWidth=""
      openedImageHeight=""
      autoRotateSpeed={5}
    />
  );
}

export const Component = () => {
  const t = useT();
  const { lang } = useLanguage();
  const { projects } = useProjects();
  return (
  <>
    <Seo
      title={TITLE}
      description={DESCRIPTION}
      canonical="https://videjo.be/projecten"
      og={{
        title: "Projecten | VIDEJO",
        description:
          "Bedrijfsfilms, dronebeelden en fotografie voor Belgische bedrijven.",
        type: "website",
        url: "https://videjo.be/projecten",
        locale: "nl_BE",
      }}
      jsonLd={[
        webPageJsonLd("CollectionPage", "/projecten", TITLE, DESCRIPTION, {
          mainEntity: {
            "@type": "ItemList",
            itemListElement: projects.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: localized(p.name, "nl"),
              url: `https://videjo.be/projecten/${p.slug}`,
            })),
          },
        }),
        breadcrumbJsonLd([{ name: "Projecten", path: "/projecten" }]),
      ]}
      pageCss={projectenCss}
    />

    <BrandHero title={t.projecten.title} />

    <TabSection title={t.projecten.clients}>
      <div className="proj-clients-grid">
        {projects.map((p) => (
          <SmartLink
            className="proj-client-link"
            to={`/projecten/${p.slug}`}
            key={p.slug}
            aria-label={localized(p.name, lang)}
          >
            <CardContainer
              containerClassName="proj-client-persp"
              className="proj-client-tilt"
            >
              <CardBody className="proj-client-card">
                <CardItem translateZ={80} className="proj-client-logo-wrap">
                  <img
                    className="proj-client-logo"
                    src={p.logo}
                    alt={`Logo van ${localized(p.name, lang)}`}
                    loading="lazy"
                    decoding="async"
                  />
                </CardItem>
              </CardBody>
            </CardContainer>
          </SmartLink>
        ))}
      </div>
    </TabSection>

    <section className="proj-gallery">
      <div className="proj-gallery-head">
        <h2 className="proj-gallery-title">{t.projecten.galleryTitle}</h2>
        <p className="proj-gallery-text">{t.projecten.galleryText}</p>
      </div>
      <div className="proj-gallery-dome">
        <ClientOnly>{() => <GalleryDome />}</ClientOnly>
      </div>
    </section>
  </>
  );
};
