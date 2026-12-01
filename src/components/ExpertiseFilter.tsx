import { useEffect, useRef, useState } from "react";
import SmartLink from "./SmartLink";
import VidejoLogo from "./VidejoLogo";
import { useT } from "../lib/i18n";
import expertiseFilterCss from "./ExpertiseFilter.css?inline";

// De id stuurt de accentkleur via [data-active]; het label (Film/Drones/Editing/
// Photo) is een merk-term en vertaalt niet mee. lead/desc/what/tags/deliverables
// komen vertaald uit i18n (gekoppeld op id).
export const FILTER_META = [
  { id: "film", label: "Film" },
  { id: "drones", label: "Drones" },
  { id: "editing", label: "Editing" },
  { id: "photo", label: "Photo" },
] as const;

export type FilterId = (typeof FILTER_META)[number]["id"];

export const isFilterId = (v: string): v is FilterId =>
  FILTER_META.some((m) => m.id === v);

/** Oude id's die nog in gedeelde links en 301-redirects rondlopen. */
const LEGACY_IDS: Record<string, FilterId> = { motion: "editing" };

/**
 * Zet een ?filter=-waarde om naar een geldige discipline, of null. Vangt ook de
 * vorige naam op, zodat een gedeelde /expertise?filter=motion-link nog steeds
 * op Editing landt in plaats van stil terug te vallen op Film.
 */
export const toFilterId = (v: string | null): FilterId | null => {
  if (!v) return null;
  if (isFilterId(v)) return v;
  return LEGACY_IDS[v] ?? null;
};

/**
 * Expertise-filter: een navy tab-bar (FILM/DRONES/EDITING/PHOTO) boven een kaart
 * die per discipline vertelt wát het is, wát je oplevert krijgt, waarvóór we het
 * inzetten en wat de volgende stap is.
 *
 * De actieve discipline wordt door de pagina beheerd (Expertise.tsx), omdat
 * dezelfde keuze ook de werkwijze-sectie en de kleurenband eronder kleurt.
 */
export default function ExpertiseFilter({
  active,
  onChange,
}: {
  active: FilterId;
  onChange: (id: FilterId) => void;
}) {
  const t = useT();
  const FILTERS = FILTER_META.map((f) => ({ ...f, ...t.expertise.filters[f.id] }));
  const index = FILTERS.findIndex((f) => f.id === active);
  const current = FILTERS[index] ?? FILTERS[0];

  // Cream "pill" achter de actieve tab: meet de actieve tab en schuif de pill
  // ernaartoe (swipe). De transitie zetten we pas ná de eerste meting aan, zodat
  // hij bij het laden niet vanuit de hoek komt inschuiven.
  const barRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState({ left: 0, top: 0, width: 0, height: 0 });
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const measure = () => {
      const el = bar.querySelector<HTMLElement>(".exp-filter-tab.active");
      if (el) {
        setPill({
          left: el.offsetLeft,
          top: el.offsetTop,
          width: el.offsetWidth,
          height: el.offsetHeight,
        });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(bar);
    return () => ro.disconnect();
  }, [active]);

  useEffect(() => {
    const id = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // Pijltjestoetsen door de tabs, zoals de WAI-ARIA tabs-pattern voorschrijft:
  // Left/Right (en Home/End) verzetten de selectie en de focus mee.
  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const last = FILTER_META.length - 1;
    let next = index;
    if (e.key === "ArrowRight") next = index === last ? 0 : index + 1;
    else if (e.key === "ArrowLeft") next = index === 0 ? last : index - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    else return;
    e.preventDefault();
    const id = FILTER_META[next].id;
    onChange(id);
    barRef.current?.querySelector<HTMLElement>(`#exp-tab-${id}`)?.focus();
  };

  return (
    <div className="exp-filter" data-active={active}>
      <style dangerouslySetInnerHTML={{ __html: expertiseFilterCss }} />

      <div className="exp-filter-bar" role="tablist" aria-label="Expertise" ref={barRef}>
        <span
          className={`exp-filter-pill${animate ? " is-animated" : ""}`}
          aria-hidden="true"
          style={{
            transform: `translateX(${pill.left}px)`,
            top: `${pill.top}px`,
            width: `${pill.width}px`,
            height: `${pill.height}px`,
          }}
        />
        {FILTERS.map((f) => (
          <button
            key={f.id}
            id={`exp-tab-${f.id}`}
            type="button"
            role="tab"
            aria-selected={f.id === active}
            aria-controls="exp-panel"
            // Roving tabindex: één tab-stop voor de hele groep, daarna sturen
            // de pijltjestoetsen.
            tabIndex={f.id === active ? 0 : -1}
            className={`exp-filter-tab${f.id === active ? " active" : ""}`}
            onClick={() => onChange(f.id)}
            onKeyDown={onKeyDown}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* key={active} laat de inhoud bij elke wissel opnieuw inkomen i.p.v.
          hard te verspringen. */}
      <div
        className="exp-card"
        id="exp-panel"
        role="tabpanel"
        aria-labelledby={`exp-tab-${active}`}
        key={active}
      >
        <h3
          className="exp-card-title"
          data-stagger
          style={{ "--i": 0 } as React.CSSProperties}
        >
          {current.label}
        </h3>

        <div className="exp-card-main">
          <div className="exp-card-col" data-stagger style={{ "--i": 1 } as React.CSSProperties}>
            <p className="exp-card-lead">{current.lead}</p>
            <h4 className="exp-card-subtitle">{t.expertise.deliverLabel}</h4>
            <ul className="exp-card-deliverables">
              {current.deliverables.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>

          <div className="exp-card-col" data-stagger style={{ "--i": 2 } as React.CSSProperties}>
            {/* Groot accentveld met het VIDEJO-merk — dezelfde taal als de
                tegels op de homepage, en de plek voor echte showreel-beelden
                zodra die er zijn. De disciplinenaam staat al als titel boven de
                kaart, dus hier geen label. */}
            <div className="exp-card-visual" aria-hidden="true">
              <VidejoLogo />
            </div>
            <h4 className="exp-card-subtitle">{current.what}</h4>
            <ul className="exp-card-tags">
              {current.tags.map((tag) => (
                <li className="exp-card-tag" key={tag}>
                  {tag}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="exp-card-foot" data-stagger style={{ "--i": 3 } as React.CSSProperties}>
          <p className="exp-card-desc">{current.desc}</p>
          <SmartLink to="/contact" className="exp-card-cta">
            {t.expertise.cta}
          </SmartLink>
        </div>
      </div>
    </div>
  );
}
