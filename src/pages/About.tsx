import Seo from "../components/Seo";
import BrandHero from "../components/BrandHero";
import TabSection from "../components/TabSection";
import { useT } from "../lib/i18n";
import {
  FOUNDERS as FOUNDER_SEO,
  breadcrumbJsonLd,
  personJsonLd,
  webPageJsonLd,
} from "../lib/seo";
import aboutCss from "../../css/about.css?inline";

const TITLE = "Over VIDEJO | Joren Frederickx & Alexandre Rutkowski";
const DESCRIPTION =
  "Maak kennis met Joren Frederickx en Alexandre Rutkowski, de oprichters van VIDEJO: videomakers uit Dilbeek met een passie voor film, drones en storytelling.";

// Naam/foto/layout van de oprichters zijn taal-onafhankelijk; de bio-tekst
// (lead/body) komt vertaald uit i18n (gekoppeld op index). De portretten staan
// lokaal in /public (de Cloudflare Images-variant leverde maar ~430px breed op,
// te weinig voor een scherm met hoge pixeldichtheid); bij een laadfout valt een
// navy placeholder in (onError).
const FOUNDER_META = FOUNDER_SEO.map((f, i) => ({
  name: f.first,
  photo: f.photo,
  alt: f.alt,
  reverse: i % 2 === 1,
}));

export const Component = () => {
  const t = useT();
  const FOUNDERS = FOUNDER_META.map((f, i) => ({ ...f, ...t.about.founders[i] }));
  return (
  <>
    <Seo
      title={TITLE}
      description={DESCRIPTION}
      canonical="https://videjo.be/about"
      og={{
        title: "Over VIDEJO | Joren & Alexandre",
        description:
          "Maak kennis met de mensen achter VIDEJO: twee videomakers uit Dilbeek.",
        type: "website",
        url: "https://videjo.be/about",
        locale: "nl_BE",
      }}
      jsonLd={[
        webPageJsonLd("AboutPage", "/about", TITLE, DESCRIPTION, {
          mainEntity: { "@id": "https://videjo.be/#organization" },
        }),
        ...personJsonLd(),
        breadcrumbJsonLd([{ name: "Over ons", path: "/about" }]),
      ]}
      pageCss={aboutCss}
    />

    <BrandHero title={t.about.title} titleAbove />

    <TabSection title={t.about.team}>
      <div className="founders">
        {FOUNDERS.map((f) => (
          <article
            className={`founder${f.reverse ? " founder--reverse" : ""}`}
            key={f.name}
          >
            <h2 className="founder-name">{f.name}</h2>
            <div className="founder-grid">
              <div className="founder-photo">
                <img
                  src={f.photo}
                  alt={f.alt}
                  width="600"
                  height="750"
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    const el = e.currentTarget;
                    el.onerror = null;
                    el.src = `https://placehold.co/600x750/26225e/faf8ce?text=${f.name}`;
                  }}
                />
              </div>
              <div className="founder-text">
                <p className="founder-lead">{f.lead}</p>
                <p className="founder-body">{f.body}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </TabSection>
  </>
  );
};
