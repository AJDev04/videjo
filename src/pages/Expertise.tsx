import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Seo from "../components/Seo";
import BrandHero from "../components/BrandHero";
import TabSection from "../components/TabSection";
import SmartLink from "../components/SmartLink";
import ExpertiseFilter, {
  FILTER_META,
  toFilterId,
  type FilterId,
} from "../components/ExpertiseFilter";
import { STRINGS, useT } from "../lib/i18n";
import {
  AREA_SERVED,
  ORG_ID,
  SERVICES,
  breadcrumbJsonLd,
  webPageJsonLd,
} from "../lib/seo";
import expertiseCss from "../../css/expertise.css?inline";

const TITLE = "Videoproductie, dronebeelden, montage & fotografie | VIDEJO";
const DESCRIPTION =
  "Bedrijfsfilm, dronebeelden, videomontage of fotografie: ontdek wat VIDEJO per discipline maakt en hoe we werken, van kennismaking en draaidag tot oplevering.";

const JSON_LD = [
  webPageJsonLd("WebPage", "/expertise", TITLE, DESCRIPTION, {
    mainEntity: {
      "@type": "ItemList",
      itemListElement: SERVICES.map((s, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Service",
          name: s.name,
          serviceType: s.serviceType,
          description: s.description,
          url: s.url,
          provider: { "@id": ORG_ID },
          areaServed: AREA_SERVED,
        },
      })),
    },
  }),
  breadcrumbJsonLd([{ name: "Expertise", path: "/expertise" }]),
  // De FAQ hieronder, als vraag-en-antwoord voor Google en AI-zoekmachines.
  // Altijd de NL-tekst: dat is de taal van de voor-gerenderde pagina.
  {
    "@type": "FAQPage",
    "@id": "https://videjo.be/expertise#faq",
    mainEntity: STRINGS.nl.expertise.faq.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  },
];

export const Component = () => {
  const t = useT();

  // De gekozen discipline woont hier en niet in de filter, omdat ze de hele
  // pagina kleurt: de kaart, de werkwijze-rail én de kleurenband lezen
  // dezelfde `--accent` van de wrapper hieronder.
  const [active, setActive] = useState<FilterId>("film");

  // Start-filter uit de URL (?filter=…), bv. vanaf de homepage-tegels. Pas ná
  // mount toegepast (niet in de initializer) zodat de eerste client-render
  // overeenkomt met de statisch voor-gerenderde HTML (geen hydration-mismatch).
  const [searchParams] = useSearchParams();
  useEffect(() => {
    const f = toFilterId(searchParams.get("filter"));
    if (f) setActive(f);
  }, [searchParams]);

  return (
    <>
      <Seo
        title={TITLE}
        description={DESCRIPTION}
        canonical="https://videjo.be/expertise"
        og={{
          title: "Expertise | VIDEJO",
          description:
            "Film, drones, editing en fotografie: vier disciplines, één studio.",
          type: "website",
          url: "https://videjo.be/expertise",
          locale: "nl_BE",
        }}
        jsonLd={JSON_LD}
        pageCss={expertiseCss}
      />

      <BrandHero title={t.expertise.title} />

      <div className="exp-page" data-active={active}>
        <TabSection title={t.expertise.title}>
          <ExpertiseFilter active={active} onChange={setActive} />
        </TabSection>

        {/* WERKWIJZE — beantwoordt "hoe gaat dat dan in zijn werk?", de vraag
            die de oude pagina helemaal openliet. */}
        <section className="exp-process" aria-labelledby="exp-process-title">
          <div className="exp-process-head fade-up">
            <h2
              className="exp-section-title exp-process-title"
              id="exp-process-title"
            >
              {t.expertise.process.title}
            </h2>
            <p className="exp-process-text">{t.expertise.process.text}</p>
          </div>

          <ol className="exp-steps stagger-children">
            {t.expertise.process.steps.map((step) => (
              <li className="exp-step" key={step.title}>
                <span className="exp-step-n" aria-hidden="true" />
                <h3 className="exp-step-title">{step.title}</h3>
                <p className="exp-step-body">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ALLES ONDER ÉÉN DAK — het argument om alle vier bij dezelfde studio
            te halen, met de vier kleuren als één doorlopende band. */}
        <section className="exp-together" aria-labelledby="exp-together-title">
          <h2
            className="exp-section-title exp-together-title fade-up"
            id="exp-together-title"
          >
            {t.expertise.together.title}
          </h2>
          <p className="exp-together-text">{t.expertise.together.text}</p>

          {/* De band is ook de bediening: elk segment kiest die discipline.
              Bewust zónder mee te scrollen — je blijft waar je bent; het
              gekozen segment groeit ter plekke mee als bevestiging. */}
          <div className="exp-band">
            {FILTER_META.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`exp-band-seg exp-band-${f.id}`}
                data-on={f.id === active}
                aria-current={f.id === active ? "true" : undefined}
                onClick={() => setActive(f.id)}
              >
                <span>{f.label}</span>
              </button>
            ))}
          </div>

          <SmartLink to="/contact" className="exp-cta">
            {t.expertise.together.cta}
          </SmartLink>
        </section>

        {/* VEELGESTELDE VRAGEN — wat een klant wil weten vóór hij belt: prijs,
            doorlooptijd, regio, drones, talen. Native <details>, dus zonder
            JavaScript bruikbaar en volledig leesbaar voor zoekmachines. */}
        <section className="exp-faq" aria-labelledby="exp-faq-title">
          <div className="exp-faq-head">
            <h2 className="exp-section-title exp-faq-title" id="exp-faq-title">
              {t.expertise.faq.title}
            </h2>
            <p className="exp-faq-text">{t.expertise.faq.text}</p>
            <SmartLink to="/contact" className="exp-faq-link">
              {t.expertise.faq.cta}
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </SmartLink>
          </div>

          <div className="exp-faq-list">
            {t.expertise.faq.items.map((item) => (
              <details className="exp-faq-item" key={item.q}>
                <summary>
                  <h3 className="exp-faq-q">{item.q}</h3>
                  <span className="exp-faq-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                </summary>
                <p className="exp-faq-a">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
};
