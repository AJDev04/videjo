import { Outlet } from "react-router-dom";
import Nav from "./Nav";
import Footer from "./Footer";
import SkipLink from "./SkipLink";
import ScrollHint from "./ScrollHint";
import masterCss from "../../css/master.css?inline";

/**
 * Layout voor de hoofdpagina's (home, diensten, projecten, about): het
 * gedeelde design-systeem (master.css) + nav, footer en cookie-balk.
 * master.css wordt per route geïnjecteerd zodat de juridische pagina's —
 * die in de originele site géén master.css laden — ongewijzigd blijven.
 *
 * De pagina-inhoud staat in een <main>: dat geeft de skip-link een doel en
 * levert schermlezers een echt landmark (voorheen hingen alle secties los
 * onder <body>).
 */
export default function ChromeLayout() {
  return (
    <>
      <style type="text/css" dangerouslySetInnerHTML={{ __html: masterCss }} />
      <SkipLink />
      <Nav />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <ScrollHint />
    </>
  );
}
