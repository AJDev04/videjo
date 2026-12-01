import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useT } from "../lib/i18n";

/**
 * Cookie-balk — port van het inline cookie-script in de legacy-pagina's.
 * Onthoudt de keuze in localStorage ("videjo_cookie_ok") en schuift naar
 * beneden bij "Begrepen". Styling (#cookie-bar) staat in master.css.
 */
export default function CookieBar() {
  const [hidden, setHidden] = useState(false);
  const [closing, setClosing] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const t = useT();

  useEffect(() => {
    if (localStorage.getItem("videjo_cookie_ok")) {
      setHidden(true);
    }
  }, []);

  // De balk staat fixed onderaan; zonder compensatie bedekt hij de onderkant van
  // de pagina (bv. de BTW-regel in de footer). Reserveer onderaan de body exact
  // de hoogte van de balk zolang hij zichtbaar is, en geef die ruimte weer vrij
  // zodra hij wegschuift. Lenis pikt de nieuwe hoogte vanzelf op (ResizeObserver).
  // Dezelfde hoogte gaat ook als --cookie-bar-h naar <html>, zodat andere
  // vaste elementen onderaan (de scroll-hint) erboven kunnen blijven.
  useEffect(() => {
    const root = document.documentElement;
    if (hidden || closing) {
      document.body.style.paddingBottom = "";
      root.style.removeProperty("--cookie-bar-h");
      return;
    }
    const apply = () => {
      const h = barRef.current?.offsetHeight ?? 0;
      document.body.style.paddingBottom = h ? `${h}px` : "";
      if (h) root.style.setProperty("--cookie-bar-h", `${h}px`);
      else root.style.removeProperty("--cookie-bar-h");
    };
    apply();
    window.addEventListener("resize", apply);
    return () => {
      window.removeEventListener("resize", apply);
      document.body.style.paddingBottom = "";
      root.style.removeProperty("--cookie-bar-h");
    };
  }, [hidden, closing]);

  if (hidden) return null;

  const accept = () => {
    setClosing(true);
    localStorage.setItem("videjo_cookie_ok", "1");
    setTimeout(() => setHidden(true), 400);
  };

  return (
    <div
      id="cookie-bar"
      ref={barRef}
      role="region"
      aria-label={t.cookie.label}
      style={closing ? { transform: "translateY(100%)" } : undefined}
    >
      <span>
        {t.cookie.text}{" "}
        <Link
          to="/cookies"
          style={{
            color: "var(--color-accent-light)",
            textUnderlineOffset: "3px",
          }}
        >
          {t.cookie.more}
        </Link>
      </span>
      <button onClick={accept}>{t.cookie.ok}</button>
    </div>
  );
}
