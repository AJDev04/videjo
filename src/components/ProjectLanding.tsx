import SmartLink from "./SmartLink";
import projectLandingCss from "./ProjectLanding.css?inline";

/**
 * Landing-hero van een individuele projectpagina: full-screen paars vlak met het
 * klantlogo gecentreerd en linksboven een ronde terug-knop (standaard terug naar
 * de Projecten-overzichtspagina). SEO (titel, canonical, schema) zit in
 * ProjectPage. De CSS wordt — net als bij BrandHero — via
 * `?inline` met een <style> meegegeven zodat ze in de per-pagina-CSS-aanpak past.
 * Verdere projectssecties komen later ónder deze hero (sectie-per-sectie).
 */
export default function ProjectLanding({
  logo,
  name,
  back = "/projecten",
}: {
  logo: string;
  name: string;
  back?: string;
}) {
  return (
    <>
      <section className="proj-landing">
        <style dangerouslySetInnerHTML={{ __html: projectLandingCss }} />

        <SmartLink to={back} className="proj-back" aria-label="Terug naar projecten">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </SmartLink>

        {/* Het klantlogo ís de paginatitel: als <h1> krijgt de pagina een
            echte hoofdkop (de alt-tekst = de projectnaam) zonder zichtbaar
            verschil. */}
        <h1 className="proj-landing-title">
          <img className="proj-landing-logo" src={logo} alt={name} />
        </h1>
      </section>
    </>
  );
}
