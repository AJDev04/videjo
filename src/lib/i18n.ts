import { useLanguage, type Lang } from "./lang";

/**
 * Centrale vertaal-laag. NL is de bron (1-op-1 de bestaande site-tekst); FR en
 * EN moeten exact dezelfde vorm hebben (TypeScript dwingt dat af via `Strings`),
 * zodat een vergeten sleutel meteen een compile-fout geeft.
 *
 * Merknamen vertalen NIET mee: "VIDEJO", de tegel-labels (Film/Drones/Editing/
 * Photo) en de Engelse stijl-CTA's ("Let's talk", "Let's work Together") en de
 * Engelse hero-taglines blijven in elke taal gelijk — dat is een bewuste keuze
 * in de huisstijl. Vertaal je die later toch, dan kan dat gewoon hier.
 */

interface Founder {
  lead: string;
  body: string;
}
interface FilterContent {
  lead: string;
  desc: string;
  what: string;
  tags: string[];
  /** Concrete opleveringen (formaten), i.t.t. `tags` = onderwerpen. */
  deliverables: string[];
}
interface Step {
  title: string;
  body: string;
}
interface Faq {
  q: string;
  a: string;
}

const nl = {
  nav: {
    home: "Home",
    projecten: "Projecten",
    expertise: "Expertise",
    about: "Over Ons",
    contact: "Contact",
    talk: "Let's talk",
    menuLabel: "Hoofdmenu",
    menuOpen: "Menu openen",
    menuClose: "Menu sluiten",
    skip: "Naar de inhoud",
  },
  footer: {
    pages: "Pages",
    links: "Links",
    legal: "Legaal",
    policy: "Policy",
    cookies: "Cookies",
    privacy: "Privacy",
    ctaLine1: "Let’s work",
    ctaLine2: "Together",
    rights: "Alle rechten voorbehouden",
    navLabel: "Footer-navigatie",
  },
  home: {
    heroLine1: "Stories in motion,",
    heroLine2: "captured from every angle.",
    talk: "Let's talk",
    projecten: "Projecten",
    clients: "Klanten",
    intro: {
      title: "Videoproductie in Dilbeek en Brussel",
      text: "VIDEJO is het videoproductiehuis van Joren Frederickx en Alexandre Rutkowski. Vanuit Dilbeek maken we bedrijfsfilms, merkfilms, socialcontent, dronebeelden en fotografie voor bedrijven, horeca en events in Brussel en Vlaams-Brabant. Film, drones, montage en fotografie doen we allemaal zelf: je hebt van het eerste gesprek tot de finale cut dezelfde twee aanspreekpunten, en je beelden houden één look over je hele campagne.",
      link: "Leer ons kennen",
    },
  },
  projectsSection: {
    title: "Projecten",
    text: "Van merkfilms tot drone- en socialcontent: dit is een greep uit de projecten waar we ons met volle goesting in hebben vastgebeten. Elk met zijn eigen verhaal, sfeer en aanpak, van het allereerste idee tot de laatste cut. Scroll erdoorheen en ontdek wat we voor jou kunnen betekenen.",
    cta: "Bekijk alle projecten",
    prev: "Vorige projecten",
    next: "Volgende projecten",
  },
  expertiseSection: {
    title: "Expertise",
    text: "Film, drones, editing en fotografie verenigen we onder één dak. Daardoor bouwen we elke productie van het eerste concept tot de finale beelden volledig in eigen beheer op, telkens afgestemd op jouw merk, je verhaal en je publiek. Beweeg over de tegels en ontdek waar we sterk in zijn.",
    cta: "Ontdek onze expertise",
  },
  projecten: {
    title: "Projecten",
    clients: "Klanten",
    galleryTitle: "Gallerij",
    galleryText: "Dit is een fotogallerij van beelden die niet voor een klant waren.",
  },
  project: {
    about: "Het project",
    placeholder: "Uitleg van het project.",
    loading: "Laden…",
    notFound: "Dit project bestaat niet (meer).",
    backToProjects: "Terug naar projecten",
    prev: "Vorige",
    next: "Volgende",
  },
  notFound: {
    title: "404",
    heading: "Pagina niet gevonden",
    text: "Deze pagina bestaat niet (meer). Misschien vind je wat je zoekt bij onze projecten of expertise.",
    home: "Naar de homepage",
    projecten: "Bekijk onze projecten",
  },
  player: {
    play: "Afspelen",
    pause: "Pauzeren",
    back: "10 seconden terug",
    forward: "10 seconden vooruit",
    mute: "Geluid uit",
    unmute: "Geluid aan",
    volume: "Volume",
    seek: "Afspeelpositie",
    fullscreen: "Volledig scherm",
    exitFullscreen: "Volledig scherm sluiten",
    settings: "Instellingen",
    quality: "Kwaliteit",
    auto: "Automatisch",
    original: "Origineel",
    error: "Deze video kan nu niet afgespeeld worden.",
  },
  expertise: {
    title: "Expertise",
    filters: {
      film: {
        lead: "Van merkfilms tot socialcontent: we vertalen jouw verhaal naar beeld dat blijft hangen. Van het eerste concept tot de finale cut bouwen we alles in eigen beheer op.",
        desc: "Laten we bespreken hoe videografie jouw project naar een hoger niveau kan tillen.",
        what: "Wat we filmen",
        tags: ["Sociale Media", "Events", "Bedrijven", "Vastgoed"],
        deliverables: ["Merkfilm", "Bedrijfsvideo", "Socialcuts (9:16)", "Aftermovie"],
      },
      drones: {
        lead: "Met luchtbeelden geven we je project een perspectief dat vanop de grond onmogelijk is. Vergunde piloten, cinematische bewegingen en scherpe beelden in elk seizoen.",
        desc: "Laten we bespreken hoe luchtbeelden jouw verhaal een uniek perspectief geven.",
        what: "Wat we capteren",
        tags: ["Vastgoed", "Events", "Natuur", "Bedrijven"],
        deliverables: ["Luchtbeelden in 4K", "Orbit & fly-through", "Vastgoedtour", "Panorama's"],
      },
      editing: {
        lead: "In de montage valt alles op zijn plaats: ritme, kleur, geluid en muziek. Van ruwe beelden, de onze of die van jou, naar een film die van de eerste seconde blijft plakken.",
        desc: "Laten we bespreken hoe een strakke montage jouw beelden pas echt laat werken.",
        what: "Wat we monteren",
        tags: ["Merkfilms", "Socialcontent", "Events", "Bedrijven"],
        deliverables: ["Montage & ritme", "Kleurcorrectie", "Sounddesign & muziek", "Ondertiteling"],
      },
      photo: {
        lead: "Scherpe, stijlvolle beelden die je merk in de verf zetten. Van producten en portretten tot sfeerbeelden die de juiste indruk nalaten.",
        desc: "Laten we bespreken hoe fotografie jouw merk scherp en stijlvol in beeld brengt.",
        what: "Wat we fotograferen",
        tags: ["Producten", "Portretten", "Events", "Bedrijven"],
        deliverables: ["Productfoto's", "Portretten", "Sfeerreportage", "Bewerkte selectie"],
      },
    } as Record<string, FilterContent>,
    deliverLabel: "Wat je krijgt",
    cta: "Bespreek jouw project",
    process: {
      title: "Van eerste gesprek tot finale cut",
      text: "Elke productie doorloopt dezelfde vier stappen. Omdat we alles in eigen beheer doen, blijft je aanspreekpunt van begin tot einde hetzelfde.",
      steps: [
        { title: "Kennismaking", body: "We zitten samen en bespreken wat je nodig hebt: je doel, je publiek, de sfeer en je budget. Daaruit volgt een concreet plan met scenario en shotlist." },
        { title: "Draaidag", body: "Wij brengen materiaal, licht en geluid mee en filmen volgens het afgesproken plan. Jij hoeft er enkel te zijn." },
        { title: "Montage", body: "Ruwe cut, jouw feedback, dan kleur, geluid en muziek tot alles klopt." },
        { title: "Oplevering", body: "Klaar in elk formaat dat je nodig hebt, van 16:9 tot verticaal voor socials." },
      ] as Step[],
    },
    together: {
      title: "Alles onder één dak",
      text: "De meeste projecten zijn geen losse discipline. Een merkfilm wint bij luchtbeelden, ruwe beelden bij een strakke montage, een reportage bij scherpe stills. Omdat we alle vier zelf doen, moet jij niet schakelen tussen partijen, en blijft de look over je hele campagne gelijk.",
      cta: "Let’s talk",
    },
    faq: {
      title: "Veelgestelde vragen",
      text: "Staat je vraag er niet tussen? Bel of mail ons gerust.",
      cta: "Stel je vraag",
      items: [
        { q: "Wat kost een bedrijfsfilm of video?", a: "Dat hangt af van wat je nodig hebt: het aantal draaidagen en locaties, of er dronebeelden of foto’s bij komen, en in hoeveel formaten je de video wilt. Na een gratis en vrijblijvende kennismaking krijg je een offerte op maat, afgestemd op je doel en je budget." },
        { q: "Hoe verloopt een videoproductie bij VIDEJO?", a: "In vier stappen. Bij de kennismaking bespreken we je doel, je publiek, de sfeer en je budget, en maken we een plan met scenario en shotlist. Op de draaidag brengen wij materiaal, licht en geluid mee. Daarna volgt de montage, met een ruwe versie waarop jij feedback geeft, en tot slot de oplevering in alle formaten die je nodig hebt." },
        { q: "Hoe lang duurt het voor mijn video klaar is?", a: "Dat hangt af van de omvang van het project: een korte socialvideo vraagt minder tijd dan een merkfilm met meerdere draaidagen. Bij de kennismaking spreken we samen een planning en een opleverdatum af, zodat je vooraf weet waar je aan toe bent. Heb je een vaste deadline, zoals een event of een lancering? Laat het ons meteen weten." },
        { q: "In welke regio werken jullie?", a: "We zitten in Dilbeek en werken vooral in Brussel en Vlaams-Brabant. Ligt je project iets verder? Dan zeggen we niet meteen nee: laat ons weten waar en wanneer, en we bekijken samen wat mogelijk is." },
        { q: "Met wie heb ik contact tijdens het project?", a: "Met Joren en Alexandre, de oprichters van VIDEJO. Omdat we film, drones, montage en fotografie zelf doen, schakel je niet tussen verschillende partijen: je hebt van het eerste gesprek tot de oplevering dezelfde twee aanspreekpunten." },
        { q: "Mogen jullie met een drone filmen op mijn locatie?", a: "Vaak wel, maar dat hangt af van de plek. Onze piloten hebben het Europese A1/A3-attest voor de open categorie. Rond Brussel liggen zones, bijvoorbeeld nabij de luchthaven, waar strengere regels gelden. Daarom bekijken we vóór de draaidag of en hoe we op jouw locatie mogen vliegen." },
        { q: "Kunnen jullie ook beelden monteren die ik zelf gefilmd heb?", a: "Ja. We monteren zowel onze eigen beelden als beelden die jij aanlevert. We zorgen voor het ritme, de kleurcorrectie, het geluid, de muziek en eventueel ondertiteling, zodat ruwe beelden een afgewerkte film worden." },
        { q: "In welke formaten leveren jullie op?", a: "In elk formaat dat je nodig hebt, van liggend 16:9 voor je website of YouTube tot verticaal 9:16 voor Instagram, TikTok en Reels. Dronebeelden filmen we in 4K. Foto’s krijg je als bewerkte selectie." },
        { q: "In welke talen kunnen we samenwerken?", a: "In het Nederlands, Frans en Engels, zowel voor onze gesprekken als voor ondertiteling. Richt je je op een tweetalig publiek in Brussel? Dan ondertitelen we je video in meerdere talen." },
        { q: "Wat moet ik zelf voorbereiden voor de draaidag?", a: "Weinig. Wat je wilt vertellen en wie je wilt bereiken, bespreken we vooraf bij de kennismaking; daaruit volgt een scenario en shotlist. Op de draaidag brengen wij materiaal, licht en geluid mee. Jij hoeft er enkel te zijn, samen met de mensen of plekken die in beeld komen." },
      ] as Faq[],
    },
  },
  about: {
    title: "Over",
    team: "Ons Team",
    founders: [
      {
        lead: "Mijn passie voor beeld ontstond niet achter een scherm, maar door familie. Ik kreeg die fascinatie mee van mijn vader, die het meekreeg van mijn grootvader.",
        body: "Ik volg ondertussen al 4 jaar Multimedia (2 in het middelbaar en 2 in mijn bacheloropleiding). Ik ben zelf ook constant bezig met cinematografie, drones, motion graphics, .... Het is dan ook iets waar ik enorm veel interesse in heb.",
      },
      {
        lead: "Mijn passie voor filmen is iets dat altijd al aanwezig was, maar deze is alleen maar sterker geworden. Ik ontdekte hoe krachtig beelden kunnen zijn en hoe deze worden geïnterpreteerd.",
        body: "Ik volg momenteel Sales en Marketing, hierbij leer ik hoe belangrijk het is om de klant centraal te stellen. Die klantgerichte mindset probeer ik ook door te trekken in al onze projecten: verhalen creëren die aansluiten bij de doelgroep en echt impact maken.",
      },
    ] as Founder[],
  },
  contact: {
    title: "Contact",
    tagline: "Laten we jouw visie een realiteit maken.",
    naam: "Naam",
    naamPh: "Je naam",
    bedrijf: "Bedrijf",
    bedrijfPh: "Optioneel",
    email: "E-mail",
    emailPh: "jij@voorbeeld.be",
    project: "Project",
    projectPh: "Vertel kort waar we je mee kunnen helpen…",
    submit: "Verstuur bericht",
    sending: "Versturen…",
    note: "Bedankt! Je bericht is verstuurd, we nemen snel contact op.",
    error: "Er ging iets mis. Probeer het opnieuw of mail ons rechtstreeks.",
  },
  cookie: {
    text: "Deze site gebruikt technisch noodzakelijke cookies.",
    label: "Cookiemelding",
    more: "Meer info",
    ok: "Begrepen",
  },
};

export type Strings = typeof nl;

const fr: Strings = {
  nav: {
    home: "Accueil",
    projecten: "Projets",
    expertise: "Expertise",
    about: "À propos",
    contact: "Contact",
    talk: "Let's talk",
    menuLabel: "Menu principal",
    menuOpen: "Ouvrir le menu",
    menuClose: "Fermer le menu",
    skip: "Aller au contenu",
  },
  footer: {
    pages: "Pages",
    links: "Réseaux",
    legal: "Légal",
    policy: "Conditions",
    cookies: "Cookies",
    privacy: "Confidentialité",
    ctaLine1: "Let’s work",
    ctaLine2: "Together",
    rights: "Tous droits réservés",
    navLabel: "Navigation du pied de page",
  },
  home: {
    heroLine1: "Stories in motion,",
    heroLine2: "captured from every angle.",
    talk: "Let's talk",
    projecten: "Projets",
    clients: "Clients",
    intro: {
      title: "Production vidéo à Dilbeek et Bruxelles",
      text: "VIDEJO est le studio de production vidéo de Joren Frederickx et Alexandre Rutkowski. Depuis Dilbeek, nous réalisons des films d’entreprise, des films de marque, du contenu pour les réseaux sociaux, des images de drone et de la photographie pour les entreprises, l’horeca et les événements à Bruxelles et dans le Brabant flamand. Film, drones, montage et photo : nous faisons tout nous-mêmes. Vous gardez donc les deux mêmes interlocuteurs de la première rencontre au montage final, et vos images conservent un seul style sur toute votre campagne.",
      link: "Faites connaissance",
    },
  },
  projectsSection: {
    title: "Projets",
    text: "Des films de marque au contenu drone et social : voici un aperçu des projets dans lesquels nous nous sommes investis avec passion. Chacun avec sa propre histoire, son ambiance et son approche, de la toute première idée au montage final. Faites défiler et découvrez ce que nous pouvons faire pour vous.",
    cta: "Voir tous les projets",
    prev: "Projets précédents",
    next: "Projets suivants",
  },
  expertiseSection: {
    title: "Expertise",
    text: "Film, drones, editing et photographie : nous réunissons tout sous un même toit. Nous construisons ainsi chaque production entièrement en interne, du premier concept aux images finales, toujours adaptée à votre marque, votre histoire et votre public. Survolez les tuiles et découvrez nos points forts.",
    cta: "Découvrez notre expertise",
  },
  projecten: {
    title: "Projets",
    clients: "Clients",
    galleryTitle: "Galerie",
    galleryText: "Voici une galerie de photos qui n'ont pas été réalisées pour un client.",
  },
  project: {
    about: "Le projet",
    placeholder: "Description du projet.",
    loading: "Chargement…",
    notFound: "Ce projet n'existe plus.",
    backToProjects: "Retour aux projets",
    prev: "Précédent",
    next: "Suivant",
  },
  notFound: {
    title: "404",
    heading: "Page introuvable",
    text: "Cette page n'existe pas (ou plus). Vous trouverez peut-être ce que vous cherchez parmi nos projets ou notre expertise.",
    home: "Vers la page d'accueil",
    projecten: "Voir nos projets",
  },
  player: {
    play: "Lecture",
    pause: "Pause",
    back: "Reculer de 10 secondes",
    forward: "Avancer de 10 secondes",
    mute: "Couper le son",
    unmute: "Activer le son",
    volume: "Volume",
    seek: "Position de lecture",
    fullscreen: "Plein écran",
    exitFullscreen: "Quitter le plein écran",
    settings: "Paramètres",
    quality: "Qualité",
    auto: "Automatique",
    original: "Original",
    error: "Cette vidéo ne peut pas être lue pour le moment.",
  },
  expertise: {
    title: "Expertise",
    filters: {
      film: {
        lead: "Du film de marque au contenu social : nous traduisons votre histoire en images mémorables. Du concept initial au montage final, tout est réalisé en interne.",
        desc: "Voyons ensemble comment la vidéographie peut faire passer votre projet au niveau supérieur.",
        what: "Ce que nous filmons",
        tags: ["Réseaux sociaux", "Événements", "Entreprises", "Immobilier"],
        deliverables: ["Film de marque", "Vidéo d'entreprise", "Coupes sociales (9:16)", "Aftermovie"],
      },
      drones: {
        lead: "Les images aériennes offrent à votre projet une perspective impossible depuis le sol. Pilotes agréés, mouvements cinématographiques et netteté en toute saison.",
        desc: "Voyons ensemble comment les images aériennes donnent à votre histoire une perspective unique.",
        what: "Ce que nous capturons",
        tags: ["Immobilier", "Événements", "Nature", "Entreprises"],
        deliverables: ["Images aériennes en 4K", "Orbit & fly-through", "Visite immobilière", "Panoramas"],
      },
      editing: {
        lead: "C'est au montage que tout se met en place : le rythme, la couleur, le son et la musique. Des rushes, les nôtres ou les vôtres, à un film qui accroche dès la première seconde.",
        desc: "Voyons ensemble comment un montage soigné donne toute leur force à vos images.",
        what: "Ce que nous montons",
        tags: ["Films de marque", "Réseaux sociaux", "Événements", "Entreprises"],
        deliverables: ["Montage & rythme", "Étalonnage", "Sound design & musique", "Sous-titres"],
      },
      photo: {
        lead: "Des images nettes et élégantes qui mettent votre marque en valeur. Des produits et portraits aux ambiances qui laissent la bonne impression.",
        desc: "Voyons ensemble comment la photographie met votre marque en valeur avec netteté et style.",
        what: "Ce que nous photographions",
        tags: ["Produits", "Portraits", "Événements", "Entreprises"],
        deliverables: ["Photos produits", "Portraits", "Reportage d'ambiance", "Sélection retouchée"],
      },
    },
    deliverLabel: "Ce que vous recevez",
    cta: "Parlons de votre projet",
    process: {
      title: "Du premier entretien au montage final",
      text: "Chaque production suit les mêmes quatre étapes. Comme nous faisons tout en interne, votre interlocuteur reste le même du début à la fin.",
      steps: [
        { title: "Rencontre", body: "Nous nous asseyons ensemble pour cerner vos besoins : objectif, public, ambiance et budget. Il en découle un plan concret, avec scénario et découpage." },
        { title: "Tournage", body: "Nous apportons le matériel, la lumière et le son, et filmons selon le plan convenu. Vous n’avez qu’à être présent." },
        { title: "Montage", body: "Prémontage, vos retours, puis étalonnage, son et musique jusqu’au bon résultat." },
        { title: "Livraison", body: "Prêt dans tous les formats dont vous avez besoin, du 16:9 au vertical pour les réseaux." },
      ] as Step[],
    },
    together: {
      title: "Tout sous un même toit",
      text: "La plupart des projets ne relèvent pas d’une seule discipline. Un film de marque gagne avec des images aériennes, des rushes avec un montage soigné, un reportage avec des photos nettes. Comme nous maîtrisons les quatre, vous ne jonglez pas entre prestataires, et le style reste cohérent sur toute votre campagne.",
      cta: "Let’s talk",
    },
    faq: {
      title: "Questions fréquentes",
      text: "Votre question n’y figure pas ? Appelez-nous ou envoyez-nous un e-mail.",
      cta: "Posez votre question",
      items: [
        { q: "Combien coûte un film d’entreprise ou une vidéo ?", a: "Cela dépend de vos besoins : le nombre de jours de tournage et de lieux, l’ajout d’images de drone ou de photos, et le nombre de formats souhaités. Après une première rencontre gratuite et sans engagement, vous recevez un devis sur mesure, adapté à votre objectif et à votre budget." },
        { q: "Comment se déroule une production vidéo chez VIDEJO ?", a: "En quatre étapes. Lors de la rencontre, nous discutons de votre objectif, de votre public, de l’ambiance et de votre budget, puis nous établissons un plan avec scénario et découpage. Le jour du tournage, nous apportons le matériel, la lumière et le son. Vient ensuite le montage, avec un prémontage sur lequel vous donnez votre avis, et enfin la livraison dans tous les formats dont vous avez besoin." },
        { q: "Combien de temps faut-il pour que ma vidéo soit prête ?", a: "Cela dépend de l’ampleur du projet : une courte vidéo pour les réseaux demande moins de temps qu’un film de marque tourné sur plusieurs jours. Lors de la rencontre, nous convenons ensemble d’un planning et d’une date de livraison, pour que vous sachiez d’emblée à quoi vous attendre. Vous avez une échéance fixe, comme un événement ou un lancement ? Dites-le-nous tout de suite." },
        { q: "Dans quelle région travaillez-vous ?", a: "Nous sommes basés à Dilbeek et travaillons surtout à Bruxelles et dans le Brabant flamand. Votre projet se situe un peu plus loin ? Nous ne disons pas non d’emblée : dites-nous où et quand, et nous verrons ensemble ce qui est possible." },
        { q: "Qui sera mon interlocuteur pendant le projet ?", a: "Joren et Alexandre, les fondateurs de VIDEJO. Comme nous réalisons nous-mêmes le film, les images de drone, le montage et la photo, vous ne jonglez pas entre plusieurs prestataires : vous gardez les deux mêmes interlocuteurs de la première rencontre jusqu’à la livraison." },
        { q: "Pouvez-vous filmer avec un drone sur mon site ?", a: "Souvent oui, mais cela dépend de l’endroit. Nos pilotes sont titulaires du certificat européen A1/A3 pour la catégorie ouverte. Autour de Bruxelles, certaines zones, par exemple près de l’aéroport, sont soumises à des règles plus strictes. C’est pourquoi nous vérifions avant le tournage si et comment nous pouvons voler chez vous." },
        { q: "Pouvez-vous monter des images que j’ai filmées moi-même ?", a: "Oui. Nous montons aussi bien nos propres images que celles que vous nous fournissez. Nous nous occupons du rythme, de l’étalonnage, du son, de la musique et, si besoin, des sous-titres, pour transformer des images brutes en un film abouti." },
        { q: "Dans quels formats livrez-vous ?", a: "Dans tous les formats dont vous avez besoin, du 16:9 horizontal pour votre site web ou YouTube au 9:16 vertical pour Instagram, TikTok et les Reels. Nous filmons les images de drone en 4K. Les photos sont livrées sous forme de sélection retouchée." },
        { q: "Dans quelles langues pouvons-nous collaborer ?", a: "En néerlandais, en français et en anglais, aussi bien pour nos échanges que pour les sous-titres. Vous vous adressez à un public bilingue à Bruxelles ? Nous sous-titrons votre vidéo en plusieurs langues." },
        { q: "Que dois-je préparer pour le jour du tournage ?", a: "Peu de choses. Ce que vous voulez raconter et qui vous voulez toucher, nous en parlons à l’avance lors de la rencontre ; il en découle un scénario et un découpage. Le jour du tournage, nous apportons le matériel, la lumière et le son. Il vous suffit d’être présent, avec les personnes ou les lieux qui apparaîtront à l’image." },
      ] as Faq[],
    },
  },
  about: {
    title: "À propos de",
    team: "Notre Équipe",
    founders: [
      {
        lead: "Ma passion pour l'image n'est pas née derrière un écran, mais grâce à la famille. J'ai hérité de cette fascination de mon père, qui la tenait lui-même de mon grand-père.",
        body: "Cela fait maintenant 4 ans que je suis une formation en Multimédia (2 ans dans le secondaire et 2 ans dans mon bachelier). Je suis moi-même sans cesse occupé par la cinématographie, les drones, le motion graphics… C'est donc un domaine qui me passionne énormément.",
      },
      {
        lead: "Ma passion pour le tournage a toujours été présente, mais elle n'a fait que se renforcer. J'ai découvert à quel point les images peuvent être puissantes et la façon dont elles sont interprétées.",
        body: "Je suis actuellement une formation en Vente et Marketing, où j'apprends à quel point il est important de placer le client au centre. J'essaie de transposer cet état d'esprit orienté client dans tous nos projets : créer des histoires qui parlent au public cible et qui ont un réel impact.",
      },
    ],
  },
  contact: {
    title: "Contact",
    tagline: "Faisons de votre vision une réalité.",
    naam: "Nom",
    naamPh: "Votre nom",
    bedrijf: "Entreprise",
    bedrijfPh: "Facultatif",
    email: "E-mail",
    emailPh: "vous@exemple.be",
    project: "Projet",
    projectPh: "Dites-nous brièvement comment nous pouvons vous aider…",
    submit: "Envoyer le message",
    sending: "Envoi…",
    note: "Merci ! Votre message a été envoyé, nous vous recontactons rapidement.",
    error: "Une erreur s'est produite. Réessayez ou envoyez-nous un e-mail directement.",
  },
  cookie: {
    text: "Ce site utilise des cookies techniquement nécessaires.",
    label: "Avis de cookies",
    more: "Plus d'infos",
    ok: "Compris",
  },
};

const en: Strings = {
  nav: {
    home: "Home",
    projecten: "Projects",
    expertise: "Expertise",
    about: "About",
    contact: "Contact",
    talk: "Let's talk",
    menuLabel: "Main menu",
    menuOpen: "Open menu",
    menuClose: "Close menu",
    skip: "Skip to content",
  },
  footer: {
    pages: "Pages",
    links: "Socials",
    legal: "Legal",
    policy: "Terms",
    cookies: "Cookies",
    privacy: "Privacy",
    ctaLine1: "Let’s work",
    ctaLine2: "Together",
    rights: "All rights reserved",
    navLabel: "Footer navigation",
  },
  home: {
    heroLine1: "Stories in motion,",
    heroLine2: "captured from every angle.",
    talk: "Let's talk",
    projecten: "Projects",
    clients: "Clients",
    intro: {
      title: "Video production in Dilbeek and Brussels",
      text: "VIDEJO is the video production studio of Joren Frederickx and Alexandre Rutkowski. From Dilbeek, we make corporate films, brand films, social content, drone footage and photography for businesses, hospitality and events in Brussels and Flemish Brabant. Film, drones, editing and photography are all done in-house: you keep the same two points of contact from the first conversation to the final cut, and your footage keeps one look across your whole campaign.",
      link: "Get to know us",
    },
  },
  projectsSection: {
    title: "Projects",
    text: "From brand films to drone and social content: here's a selection of the projects we've thrown ourselves into wholeheartedly. Each with its own story, mood and approach, from the very first idea to the final cut. Scroll through and discover what we can do for you.",
    cta: "View all projects",
    prev: "Previous projects",
    next: "Next projects",
  },
  expertiseSection: {
    title: "Expertise",
    text: "Film, drones, editing and photography: we bring it all together under one roof. That lets us build every production entirely in-house, from the first concept to the final images, always tailored to your brand, your story and your audience. Hover over the tiles and discover where we excel.",
    cta: "Discover our expertise",
  },
  projecten: {
    title: "Projects",
    clients: "Clients",
    galleryTitle: "Gallery",
    galleryText: "This is a photo gallery of images that weren't made for a client.",
  },
  project: {
    about: "The project",
    placeholder: "Project description.",
    loading: "Loading…",
    notFound: "This project no longer exists.",
    backToProjects: "Back to projects",
    prev: "Previous",
    next: "Next",
  },
  notFound: {
    title: "404",
    heading: "Page not found",
    text: "This page doesn't exist (anymore). You might find what you're looking for in our projects or expertise.",
    home: "Go to the homepage",
    projecten: "See our projects",
  },
  player: {
    play: "Play",
    pause: "Pause",
    back: "Back 10 seconds",
    forward: "Forward 10 seconds",
    mute: "Mute",
    unmute: "Unmute",
    volume: "Volume",
    seek: "Playback position",
    fullscreen: "Full screen",
    exitFullscreen: "Exit full screen",
    settings: "Settings",
    quality: "Quality",
    auto: "Auto",
    original: "Original",
    error: "This video can't be played right now.",
  },
  expertise: {
    title: "Expertise",
    filters: {
      film: {
        lead: "From brand films to social content, we turn your story into images that stick. From the first concept to the final cut, everything is built in-house.",
        desc: "Let's talk about how videography can take your project to the next level.",
        what: "What we film",
        tags: ["Social Media", "Events", "Business", "Real Estate"],
        deliverables: ["Brand film", "Company video", "Social cuts (9:16)", "Aftermovie"],
      },
      drones: {
        lead: "Aerial footage gives your project a perspective that's impossible from the ground. Licensed pilots, cinematic moves and crisp images in every season.",
        desc: "Let's talk about how aerial footage gives your story a unique perspective.",
        what: "What we capture",
        tags: ["Real Estate", "Events", "Nature", "Business"],
        deliverables: ["4K aerial footage", "Orbit & fly-through", "Property tour", "Panoramas"],
      },
      editing: {
        lead: "The edit is where it all comes together: rhythm, colour, sound and music. From raw footage, ours or yours, to a film that holds from the very first second.",
        desc: "Let's talk about how a sharp edit makes your footage truly work.",
        what: "What we edit",
        tags: ["Brand films", "Social content", "Events", "Companies"],
        deliverables: ["Edit & pacing", "Colour grading", "Sound design & music", "Subtitles"],
      },
      photo: {
        lead: "Sharp, stylish images that put your brand in the spotlight. From products and portraits to atmosphere that leaves the right impression.",
        desc: "Let's talk about how photography puts your brand in the picture, sharp and stylish.",
        what: "What we photograph",
        tags: ["Products", "Portraits", "Events", "Business"],
        deliverables: ["Product photos", "Portraits", "Mood reportage", "Edited selection"],
      },
    },
    deliverLabel: "What you get",
    cta: "Discuss your project",
    process: {
      title: "From first conversation to final cut",
      text: "Every production runs through the same four steps. Because we handle everything in-house, your point of contact stays the same from start to finish.",
      steps: [
        { title: "Kick-off", body: "We sit down together and map out what you need: your goal, your audience, the mood and your budget. That turns into a concrete plan, with script and shot list." },
        { title: "Shoot day", body: "We bring the gear, the lighting and the sound, and film to the agreed plan. All you have to do is show up." },
        { title: "Edit", body: "Rough cut, your feedback, then colour, sound and music until it lands." },
        { title: "Delivery", body: "Ready in every format you need, from 16:9 to vertical for socials." },
      ] as Step[],
    },
    together: {
      title: "Everything under one roof",
      text: "Most projects are not a single discipline. A brand film gains from aerial footage, raw footage from a sharp edit, a reportage from sharp stills. Because we cover all four ourselves, you never have to juggle suppliers, and the look stays consistent across your whole campaign.",
      cta: "Let’s talk",
    },
    faq: {
      title: "Frequently asked questions",
      text: "Can’t find your question? Feel free to call or email us.",
      cta: "Ask your question",
      items: [
        { q: "How much does a corporate film or video cost?", a: "It depends on what you need: the number of shoot days and locations, whether drone footage or photos are included, and how many formats you want. After a free, no-obligation kick-off meeting, you get a tailored quote that fits your goal and your budget." },
        { q: "How does a video production with VIDEJO work?", a: "In four steps. At the kick-off we discuss your goal, your audience, the mood and your budget, and draw up a plan with a script and shot list. On the shoot day we bring the gear, the lighting and the sound. Then comes the edit, with a rough cut you give feedback on, and finally delivery in every format you need." },
        { q: "How long does it take until my video is ready?", a: "That depends on the size of the project: a short social video takes less time than a brand film shot over several days. At the kick-off we agree on a schedule and a delivery date together, so you know where you stand from the start. Working towards a fixed deadline, like an event or a launch? Let us know right away." },
        { q: "Which area do you work in?", a: "We’re based in Dilbeek and mainly work in Brussels and Flemish Brabant. Is your project a bit further away? We won’t say no right away: tell us where and when, and we’ll look at what’s possible together." },
        { q: "Who will I be dealing with during the project?", a: "Joren and Alexandre, the founders of VIDEJO. Because we handle film, drones, editing and photography ourselves, you don’t have to juggle different suppliers: you keep the same two points of contact from the first conversation to delivery." },
        { q: "Can you fly a drone at my location?", a: "Often yes, but it depends on the location. Our pilots hold the European A1/A3 certificate for the open category. Around Brussels there are zones, for example near the airport, where stricter rules apply. That’s why we check before the shoot day whether and how we’re allowed to fly at your location." },
        { q: "Can you edit footage I shot myself?", a: "Yes. We edit both our own footage and footage you supply. We take care of pacing, colour grading, sound, music and subtitles if needed, turning raw footage into a finished film." },
        { q: "Which formats do you deliver in?", a: "In every format you need, from landscape 16:9 for your website or YouTube to vertical 9:16 for Instagram, TikTok and Reels. Drone footage is shot in 4K. Photos are delivered as an edited selection." },
        { q: "Which languages can we work in?", a: "Dutch, French and English, both for our conversations and for subtitles. Reaching a bilingual audience in Brussels? We’ll subtitle your video in several languages." },
        { q: "What do I need to prepare for the shoot day?", a: "Very little. What you want to say and who you want to reach is something we discuss at the kick-off; that leads to a script and shot list. On the shoot day we bring the gear, the lighting and the sound. All you need to do is be there, along with the people or places that will be on camera." },
      ] as Faq[],
    },
  },
  about: {
    title: "About",
    team: "Our Team",
    founders: [
      {
        lead: "My passion for imagery wasn't born behind a screen, but through family. I inherited that fascination from my father, who in turn got it from my grandfather.",
        body: "I've been studying Multimedia for 4 years now (2 in secondary school and 2 in my bachelor's degree). I'm also constantly working on cinematography, drones, motion graphics, and more. It's something I'm hugely interested in.",
      },
      {
        lead: "My passion for filming was always there, but it has only grown stronger. I discovered how powerful images can be and how they are interpreted.",
        body: "I'm currently studying Sales and Marketing, where I'm learning how important it is to put the client first. I try to carry that client-focused mindset into all of our projects: creating stories that resonate with the target audience and make a real impact.",
      },
    ],
  },
  contact: {
    title: "Contact",
    tagline: "Let's make your vision a reality.",
    naam: "Name",
    naamPh: "Your name",
    bedrijf: "Company",
    bedrijfPh: "Optional",
    email: "Email",
    emailPh: "you@example.be",
    project: "Project",
    projectPh: "Tell us briefly what we can help you with…",
    submit: "Send message",
    sending: "Sending…",
    note: "Thank you! Your message has been sent, we'll get back to you soon.",
    error: "Something went wrong. Please try again or email us directly.",
  },
  cookie: {
    text: "This site uses technically necessary cookies.",
    label: "Cookie notice",
    more: "More info",
    ok: "Got it",
  },
};

export const STRINGS: Record<Lang, Strings> = { nl, fr, en };

/** Hook: geeft de vertaal-strings voor de actieve taal. */
export function useT(): Strings {
  return STRINGS[useLanguage().lang];
}
