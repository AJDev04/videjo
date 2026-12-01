import { useEffect, useRef, useState } from "react";
import SmartLink from "./SmartLink";
import VidejoLogo from "./VidejoLogo";
import { useLenis } from "../lib/lenis";
import { useLanguage, LANGS, LANG_LABELS } from "../lib/lang";
import { useT } from "../lib/i18n";

/**
 * Top-nav: logo linksboven, "Let's talk" + hamburger rechtsboven,
 * met full-screen menu-overlay. Voegt body.nav-open toe en sluit het menu bij klik.
 *
 * Toegankelijkheid: de overlay is `inert` zolang hij dicht is (anders tabt een
 * toetsenbordgebruiker door vijf onzichtbare links), sluit met Escape, geeft de
 * focus terug aan de hamburger, en houdt de focus binnen het menu zolang het
 * open staat. Lenis wordt gepauzeerd zodat de pagina er niet achter wegscrollt.
 */
export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const lenis = useLenis();
  const { lang, setLang } = useLanguage();
  const t = useT();

  const overlayRef = useRef<HTMLElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  // dataText (hover-effect) blijft taal-onafhankelijk; label volgt de taal.
  const LINKS = [
    { to: "/#hero", label: t.nav.home, dataText: "Home" },
    { to: "/projecten", label: t.nav.projecten, dataText: "Projecten" },
    { to: "/expertise", label: t.nav.expertise, dataText: "Expertise" },
    { to: "/about", label: t.nav.about, dataText: "About" },
    { to: "/contact", label: t.nav.contact, dataText: "Contact" },
  ];

  useEffect(() => {
    document.body.classList.toggle("nav-open", open);
    return () => document.body.classList.remove("nav-open");
  }, [open]);

  // Achtergrond niet laten meescrollen zolang het menu open staat.
  useEffect(() => {
    if (!lenis) return;
    if (open) lenis.stop();
    else lenis.start();
    return () => lenis.start();
  }, [open, lenis]);

  // Dicht = uit de tab-volgorde. Het attribuut staat ook al in de
  // voor-gerenderde HTML (zie `inertProps` hieronder), zodat de overlay ook
  // vóór hydratie niet te betreden is; dit effect houdt het daarna bij.
  useEffect(() => {
    const el = overlayRef.current;
    if (!el) return;
    if (open) el.removeAttribute("inert");
    else el.setAttribute("inert", "");
  }, [open]);

  // Escape sluit; Tab blijft binnen de overlay zolang die open staat.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuBtnRef.current?.focus();
        return;
      }
      if (e.key !== "Tab") return;
      const el = overlayRef.current;
      if (!el) return;
      const focusable = el.querySelectorAll<HTMLElement>("a[href], button");
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      // De hamburger hoort bij het menu: hij blijft bereikbaar als "vorige"
      // stop vóór de eerste link, zodat sluiten altijd binnen bereik is.
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        menuBtnRef.current?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Focus naar de eerste menulink zodra het menu opengaat.
  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => {
      overlayRef.current?.querySelector<HTMLElement>("a[href]")?.focus();
    }, 120);
    return () => window.clearTimeout(id);
  }, [open]);

  // Blur-balk achter de nav zodra er gescrolld is
  useEffect(() => {
    const apply = (y: number) => setScrolled(y > 10);
    apply(window.scrollY);
    if (lenis) {
      const handler = ({ scroll }: { scroll: number }) => apply(scroll);
      lenis.on("scroll", handler);
      return () => lenis.off("scroll", handler);
    }
    const handler = () => apply(window.scrollY);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, [lenis]);

  const close = () => setOpen(false);

  // React 18 kent `inert` nog niet als bekend attribuut; als losse string-prop
  // komt het wel gewoon in de gerenderde HTML terecht.
  const inertProps = (open ? {} : { inert: "" }) as Record<string, string>;

  return (
    <>
      <div className={`nav-blur${scrolled ? " visible" : ""}`}></div>

      <SmartLink to="/" className="nav-logo" onNavigate={close} aria-label="VIDEJO home">
        <VidejoLogo />
      </SmartLink>

      <div className="top-nav">
        <SmartLink
          to="/contact"
          className="contact-btn nav-btn"
          onNavigate={close}
        >
          {t.nav.talk}
        </SmartLink>
        <button
          ref={menuBtnRef}
          className={`menu-btn nav-btn${open ? " open" : ""}`}
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? t.nav.menuClose : t.nav.menuOpen}
          aria-expanded={open}
          aria-controls="nav-overlay"
        >
          <div className="burger">
            <span></span>
            <span></span>
          </div>
        </button>
      </div>

      <nav
        className="nav-overlay"
        id="nav-overlay"
        ref={overlayRef}
        aria-label={t.nav.menuLabel}
        {...inertProps}
      >
        <ul className="nav-links">
          {LINKS.map((link, i) => (
            // --i stuurt de trapsgewijze vertraging in master.css. Die variabele
            // werd nergens gezet, waardoor calc() ongeldig was en alle links
            // tegelijk binnenkwamen in plaats van na elkaar.
            <li key={link.to} style={{ "--i": i } as React.CSSProperties}>
              {i !== 0 && <div className="divider"></div>}
              <SmartLink
                className="link-text"
                to={link.to}
                data-text={link.dataText}
                onNavigate={close}
              >
                {link.label}
              </SmartLink>
            </li>
          ))}
        </ul>
        <div className="lang-switcher">
          {LANGS.map((l) => (
            <button
              key={l}
              className={`lang-btn${l === lang ? " lang-btn--active" : ""}`}
              onClick={() => setLang(l)}
              lang={l}
              aria-pressed={l === lang}
            >
              {LANG_LABELS[l]}
            </button>
          ))}
        </div>
      </nav>
    </>
  );
}
