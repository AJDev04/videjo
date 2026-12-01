import Seo from "../components/Seo";
import BrandHero from "../components/BrandHero";
import TabSection from "../components/TabSection";
import SmartLink from "../components/SmartLink";
import { useT } from "../lib/i18n";

/**
 * 404-pagina. Wordt als /404 voor-gerenderd (dist/404.html); .htaccess serveert
 * dat bestand met HTTP-status 404 voor elke onbekende URL. In de browser vangt
 * de `*`-route hetzelfde component op, zodat de hydratie klopt.
 * `noindex`: een foutpagina hoort nooit in Google.
 */
const css = `
.nf-body {
  padding: clamp(2rem, 5vw, 3.5rem) clamp(36px, 6vw, 75px) 0;
  max-width: 46rem;
}
.nf-text {
  color: var(--color-primary);
  font-size: clamp(1.05rem, 1.6vw, 1.25rem);
  line-height: 1.6;
  margin: 0 0 var(--space-md);
}
.nf-links {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}
.nf-link {
  display: inline-block;
  padding: 0.85rem 1.6rem;
  border-radius: var(--radius);
  font-family: var(--font-display);
  font-weight: 900;
  font-size: 0.9rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  background: var(--color-primary);
  color: var(--color-accent-light);
  transition: transform 0.3s var(--ease-out);
}
.nf-link:hover {
  transform: translateY(-2px);
}
.nf-link--ghost {
  background: transparent;
  color: var(--color-primary);
  box-shadow: inset 0 0 0 2px var(--color-primary);
}
`;

export const Component = () => {
  const t = useT();
  return (
    <>
      <Seo
        title="Pagina niet gevonden | VIDEJO"
        robots="noindex, follow"
        pageCss={css}
      />
      <BrandHero title={t.notFound.title} />
      <TabSection title={t.notFound.heading}>
        <div className="nf-body">
          <p className="nf-text">{t.notFound.text}</p>
          <div className="nf-links">
            <SmartLink to="/" className="nf-link">
              {t.notFound.home}
            </SmartLink>
            <SmartLink to="/projecten" className="nf-link nf-link--ghost">
              {t.notFound.projecten}
            </SmartLink>
          </div>
        </div>
      </TabSection>
    </>
  );
};
