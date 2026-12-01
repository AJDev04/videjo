import { useT } from "../lib/i18n";

/**
 * Eerste tab-stop van de pagina: springt over de vaste nav heen naar <main>.
 * Onzichtbaar tot hij focus krijgt (.skip-link in master.css). Een gewone <a>,
 * geen SmartLink: het doel is de focus verzetten, niet client-side navigeren.
 */
export default function SkipLink() {
  const t = useT();
  return (
    <a className="skip-link" href="#main">
      {t.nav.skip}
    </a>
  );
}
