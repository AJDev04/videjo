import { useEffect } from "react";

/**
 * Scroll-onthul-animaties via IntersectionObserver — port van het
 * "Scroll Animations" blok uit legacy/js/scripts.js. Voegt .visible toe aan
 * .fade-up / .fade-in elementen (klassen staan in master.css).
 *
 * De tweede lijst kent .fade-in automatisch toe aan blokken die zelf geen klasse
 * dragen. Die lijst verwees nog naar de legacy-markup (.portfolio-item,
 * .service-card, .over-content, .section-header, .contact-form-wrapper); geen
 * daarvan bestaat nog, dus de auto-onthul deed in de praktijk niets meer. Hij
 * wijst nu naar de blokken die er wél zijn.
 *
 * Geef de huidige pathname mee zodat het na elke route-wissel opnieuw scant.
 */

/** Blokken die de onthul-animatie krijgen zonder er zelf een klasse voor te hebben. */
const AUTO_REVEAL = [".founder", ".contact-info", ".contact-form"].join(", ");

export function useScrollReveal(key: unknown) {
  useEffect(() => {
    // Wie "verminder beweging" aan heeft staan, krijgt de inhoud meteen te zien
    // in plaats van een animatie die toch is uitgeschakeld.
    const reduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { root: null, rootMargin: "0px 0px -60px 0px", threshold: 0.08 },
    );

    const reveal = (el: Element) => {
      if (reduced) el.classList.add("visible");
      else observer.observe(el);
    };

    document
      .querySelectorAll(".fade-up, .fade-in, .stagger-children")
      .forEach(reveal);

    document.querySelectorAll(AUTO_REVEAL).forEach((el) => {
      el.classList.add("fade-in");
      reveal(el);
    });

    return () => observer.disconnect();
  }, [key]);
}
