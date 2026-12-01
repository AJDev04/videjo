import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useLenis } from "../lib/lenis";
import scrollHintCss from "./ScrollHint.css?inline";

/** Het play-driehoekje uit de O van het VIDEJO-logo (logo-coördinaten). */
const BRAND_TRIANGLE =
  "M340.7,239.37c-21.31,20.37-33.04,21.52-38.83,19.52-1.99-.69-3.5-2.23-4.26-4.12,0,0,0,0,0,0-.16-.4.09.45,0,0-3.49-12.16-4-30.72-.29-42.5h0s.01-.04.02-.05c.63-2.33,2.27-3.97,4.53-4.76,5.8-2,17.51-.85,38.83,19.52,3.53,3.38,3.53,9.01,0,12.39Z";
/** Middelpunt van dat driehoekje (gemeten bounding box). */
const TRIANGLE_CENTER = "-319.05 -233.18";

/** Na hoeveel ms de hint verschijnt (eerst mag de hero-intro spelen). */
const SHOW_DELAY = 1200;
/** Vanaf zoveel px gescrold weet de bezoeker het: hint weg. */
const HIDE_AFTER = 40;

/**
 * Scroll-hint onderaan het eerste scherm van elke hoofdpagina: een cream
 * "muis"-capsule waarin het gele play-driehoekje uit het logo naar beneden
 * glijdt, met "SCROLL" eronder. Verschijnt kort na het laden als de pagina
 * scrollbaar is, verdwijnt bij de eerste scroll en komt pas terug op een
 * volgende pagina. Een klik scrollt naar de volgende sectie.
 *
 * Puur een visuele hulp (scrollen kan altijd al), dus verborgen voor
 * schermlezers en niet in de tab-volgorde.
 */
export default function ScrollHint() {
  const { pathname } = useLocation();
  const lenis = useLenis();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(false);
    const root = document.documentElement;
    let ready = false;
    let dismissed = false;

    const canScroll = () => root.scrollHeight - window.innerHeight > 160;
    // Op gsm is de cookiebalk hoog: de hint zou dan tegen de hero-knoppen
    // botsen. Wacht daar tot de balk weg is (CookieBar zet/wist --cookie-bar-h).
    const cookieBlocks = () =>
      window.innerWidth < 768 && root.style.getPropertyValue("--cookie-bar-h") !== "";

    const evaluate = () =>
      setVisible(
        ready && !dismissed && window.scrollY <= HIDE_AFTER && canScroll() && !cookieBlocks(),
      );

    const timer = window.setTimeout(() => {
      ready = true;
      evaluate();
    }, SHOW_DELAY);

    const onScroll = () => {
      if (window.scrollY > HIDE_AFTER) {
        dismissed = true;
        setVisible(false);
      }
    };
    const styleObserver = new MutationObserver(evaluate);
    styleObserver.observe(root, { attributes: true, attributeFilter: ["style"] });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", evaluate);
    return () => {
      window.clearTimeout(timer);
      styleObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", evaluate);
    };
  }, [pathname]);

  const scrollDown = () => {
    setVisible(false);
    const vh = window.innerHeight;
    const navH =
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 88;

    // De eerstvolgende sectie die net onder het eerste scherm begint; anders
    // gewoon een schermhoogte (min. de nav) naar beneden.
    let target = vh - navH;
    const main = document.getElementById("main");
    if (main) {
      for (const el of Array.from(main.children) as HTMLElement[]) {
        if (el.offsetHeight === 0) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (top >= vh * 0.6) {
          if (top <= vh * 1.1) target = top - navH;
          break;
        }
      }
    }

    if (lenis) lenis.scrollTo(target, { duration: 1.4 });
    else window.scrollTo({ top: target, behavior: "smooth" });
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: scrollHintCss }} />
      <button
        type="button"
        className={`scroll-hint${visible ? " is-visible" : ""}`}
        onClick={scrollDown}
        tabIndex={-1}
        aria-hidden="true"
      >
        <svg className="scroll-hint__mouse" viewBox="0 0 30 46" aria-hidden="true" focusable="false">
          <rect x="1.25" y="1.25" width="27.5" height="43.5" rx="13.75" />
          <g className="scroll-hint__drop">
            <g transform={`translate(15 14) rotate(90) scale(0.2) translate(${TRIANGLE_CENTER})`}>
              <path d={BRAND_TRIANGLE} />
            </g>
          </g>
        </svg>
        <span className="scroll-hint__label">Scroll</span>
      </button>
    </>
  );
}
