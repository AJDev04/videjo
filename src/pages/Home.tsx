import { useEffect, useRef, useState } from "react";
import { Head } from "vite-react-ssg";
import Seo from "../components/Seo";
import SmartLink from "../components/SmartLink";
import VidejoLogo from "../components/VidejoLogo";
import ProjectsSection from "../components/ProjectsSection";
import ExpertiseSection from "../components/ExpertiseSection";
import { useT } from "../lib/i18n";
import {
  OG_IMAGE,
  organizationJsonLd,
  personJsonLd,
  webPageJsonLd,
  websiteJsonLd,
} from "../lib/seo";
import indexCss from "../../css/index.css?inline";

const TITLE = "Videoproductie & bedrijfsfilms in Dilbeek en Brussel | VIDEJO";
const DESCRIPTION =
  "VIDEJO maakt bedrijfsfilms, dronebeelden, videomontage en fotografie voor bedrijven in Brussel en Vlaams-Brabant. Videoproductie vanuit Dilbeek, in eigen huis.";

const JSON_LD = [
  websiteJsonLd(),
  organizationJsonLd(),
  ...personJsonLd(),
  webPageJsonLd("WebPage", "/", TITLE, DESCRIPTION, {
    primaryImageOfPage: { "@type": "ImageObject", url: OG_IMAGE.url },
  }),
];

const CF_STREAM_BASE = "https://customer-el0steweaibtzxvs.cloudflarestream.com/e0527ca7d5a2669f87cef1dcb38624f8";
const HERO_MP4 = `${CF_STREAM_BASE}/downloads/default.mp4`;
const HERO_THUMBNAIL = `${CF_STREAM_BASE}/thumbnails/thumbnail.jpg?time=0s&height=1080`;

const CLIENTS = [
  {
    cls: "client-tmis",
    src: "/images/clients/tmisverstand.svg",
    alt: "Logo van restaurant 't Misverstand, klant van VIDEJO",
  },
  { cls: "client-appel", src: "/images/clients/appelmans.svg", alt: "Logo van Appelmans, klant van VIDEJO" },
  { cls: "client-moss", src: "/images/clients/mossmasters.svg", alt: "Logo van Moss Masters, klant van VIDEJO" },
  { cls: "client-prim", src: "/images/clients/primero.svg", alt: "Logo van padelclub Primero, klant van VIDEJO" },
];

export const Component = () => {
  const t = useT();
  const [videoReady, setVideoReady] = useState(false);
  // Bezoekers met "verminder beweging" krijgen de stilstaande poster in plaats
  // van de loop — dat scheelt hen ook een videodownload van enkele MB's.
  // Start op false zodat de eerste client-render gelijk is aan de SSG-HTML.
  const [reducedMotion, setReducedMotion] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReducedMotion(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const video = videoRef.current;
    if (!video) return;
    // On a cached refresh the video can already be playing before hydration
    // attaches onPlaying — so reveal it immediately if it already has a frame,
    // and nudge autoplay in case the browser paused it before hydration.
    if (video.readyState >= 2) setVideoReady(true);
    video.play().catch(() => {});
  }, [reducedMotion]);

  return (
    <>
      <Head>
        <link rel="preconnect" href="https://customer-el0steweaibtzxvs.cloudflarestream.com" />
        <link rel="dns-prefetch" href="https://customer-el0steweaibtzxvs.cloudflarestream.com" />
      </Head>
      <Seo
        title={TITLE}
        description={DESCRIPTION}
        canonical="https://videjo.be/"
        og={{
          title: "VIDEJO | Videoproductie, drone & fotografie",
          description:
            "Bedrijfsfilms, dronebeelden, montage en fotografie: vier disciplines, één team uit Dilbeek.",
          type: "website",
          url: "https://videjo.be/",
          locale: "nl_BE",
        }}
        jsonLd={JSON_LD}
        pageCss={indexCss}
      />

      {/* Hero Section */}
      <section className="hero" id="hero">
        <div
          className="hero-bg"
          style={{ backgroundImage: `url(${HERO_THUMBNAIL})` }}
        >
          {!reducedMotion && (
            <video
              ref={videoRef}
              className="hero-video"
              src={HERO_MP4}
              poster={HERO_THUMBNAIL}
              muted
              loop
              autoPlay
              playsInline
              preload="auto"
              tabIndex={-1}
              aria-hidden="true"
              style={{ opacity: videoReady ? 1 : 0, transition: "opacity 0.8s ease" }}
              onLoadedData={() => setVideoReady(true)}
              onPlaying={() => setVideoReady(true)}
            />
          )}
          <div className="hero-overlay"></div>
        </div>
        <div className="hero-content">
          <VidejoLogo className="hero-logo" />
          <h1 className="hero-title">
            <span className="title-line">{t.home.heroLine1}</span>
            <span className="title-line">{t.home.heroLine2}</span>
          </h1>
          <div className="hero-buttons">
            <SmartLink to="/contact" className="btn btn-primary">
              {t.home.talk}
            </SmartLink>
            <SmartLink to="/projecten" className="btn btn-outline">
              {t.home.projecten}
            </SmartLink>
          </div>
        </div>
      </section>

      {/* Projecten Section */}
      <ProjectsSection />

      {/* Expertise Section */}
      <ExpertiseSection />

      {/* Wie en waar: in gewone woorden wat VIDEJO is, door wie en voor welke
          regio. Staat tussen de twee navy panelen op het crème vlak, zodat het
          projectpaneel aan de hero blijft hangen zoals ontworpen. */}
      <section className="intro" aria-labelledby="intro-title">
        <h2 className="intro-title" id="intro-title">
          {t.home.intro.title}
        </h2>
        <div className="intro-body">
          <p className="intro-text">{t.home.intro.text}</p>
          <SmartLink to="/about" className="intro-link">
            {t.home.intro.link}
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </SmartLink>
        </div>
      </section>

      {/* Klanten Section */}
      <section className="clients" id="klanten">
        <div className="clients-tab">
          <h2 className="clients-title">{t.home.clients}</h2>
        </div>

        {/* Desktop: statische rij (doorlopende marquee komt hier later, als er
            genoeg klanten zijn) */}
        <div className="clients-band">
          {CLIENTS.map((c) => (
            <img
              key={c.cls}
              className={`client-logo ${c.cls}`}
              src={c.src}
              alt={c.alt}
              width="240"
              height="74"
              loading="lazy"
              decoding="async"
            />
          ))}
        </div>

        {/* Mobiel: doorlopende 1-rij marquee (lijst meermaals herhaald voor een
            naadloze loop) */}
        <div className="clients-marquee" aria-hidden="true">
          <div className="clients-marquee-track">
            {[...CLIENTS, ...CLIENTS, ...CLIENTS, ...CLIENTS].map((c, i) => (
              <img
                key={i}
                className={`client-logo ${c.cls}`}
                src={c.src}
                alt=""
                width="240"
                height="74"
                loading="lazy"
                decoding="async"
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
