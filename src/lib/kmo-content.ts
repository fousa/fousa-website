/**
 * All copy of the KMO page (`/nl/kmo`) and its sales sheets, kept in the repo
 * for now rather than in Sanity: change it here and commit. After changing
 * anything that is on a sheet (packages, steps, contact), run `pnpm kmo:pdf`
 * to re-render and upload the PDFs.
 *
 * Shared by the page, its share card and `scripts/build-kmo-pdf.ts`, so it
 * stays free of Next and Sanity imports. Dutch only. House style: natural
 * Flemish, not too formal, and no dashes as punctuation ("1 à 2 dagen").
 */
import type {KmoMock} from './kmo'

export type KmoFeature = {
  name: string
  detail: string
  /** Listed on the sales sheet but not on the page. */
  sheetOnly?: boolean
}

export type KmoPackage = {
  name: string
  /** Sheet header and PDF filename. */
  shortName: string
  summary: string
  audience?: string
  features: KmoFeature[]
  /** "Wat je krijgt" as plain bullets, on the card and the sheet: for a package without feature rows. */
  points?: string[]
  /** Build price range and monthly maintenance, in whole euros excl. VAT. No `priceTo`: "vanaf". */
  priceFrom: number
  priceTo: number | null
  maintenanceFrom: number
  /** What the maintenance covers, in brackets after its price on the card. */
  maintenanceNote?: string
  /** A booking link on the card (and the sheet's call to action) instead of "Plan een verkenning". */
  cta?: string
  mock: KmoMock
  /** "Herken je dit?": on the package card and the sheet (max. 4 fit the sheet). */
  painPoints: string[]
  sheetHeadline: string
  sheetIntro: string
  /** The sheet's timeline titles, when this package does not run through `steps`. */
  stepTitles?: string[]
  /** One short line per step, same order as `steps` (or `stepTitles`), in the sheet's timeline. */
  stepNotes: string[]
  /** Follows "Alle prijzen exclusief btw." in the sheet's price block. */
  ownershipNote: string
}

export type KmoProject = {
  name: string
  /** Who it was for, honestly: "Eigen project", "Voor een vereniging", … */
  kind: string
  body: string
  /** One sentence under "Voor jouw zaak": why it matters to a business owner. */
  kmoLink: string
}

export type KmoQuote = {text: string; name: string; role?: string; company?: string}

export const KMO = {
  eyebrow: 'Voor KMO’s · web en mobiel',
  title: 'Van papieren werkbonnen en Excel naar een tool die blijft werken',
  metaTitle: 'Software op maat voor KMO’s',
  description:
    'Werkbon-apps, klantenportalen en interne tools voor installateurs en aannemers. Vaste prijsvork, maandelijks onderhoud en jij blijft eigenaar van alles.',
  intro:
    'Ik bouw werkbon-apps, klantenportalen en interne tools voor installateurs en aannemers. Vaste prijsvork, maandelijks onderhoud, jij blijft eigenaar.',
  // Non-breaking spaces keep "1 à 2" on one line under the narrow overview.
  overviewNote:
    'De Starter begint met een gratis kennismaking, de andere pakketten met een verkenning van 1\u00a0à\u00a02 dagen',
  ctaNote: 'Eerst een gesprek van 20 minuten, op een moment dat jou past',
  packagesNote: 'Start klein met één workflow, breid later uit.',
  packages: [
    {
      name: 'Starter: één workflow, snel digitaal',
      shortName: 'Starter',
      summary:
        'Begin klein. We pakken samen het proces aan dat je nu het meest tijd kost, zoals papieren werkbonnen, een Excel dat niemand meer snapt of klanten die bellen hoe ver het staat. Binnen enkele weken heb je een eenvoudige tool die je team elke dag gebruikt.',
      features: [],
      points: [
        'Start met een gratis kennismaking van een uur, daarna krijg je een vaste prijs',
        'Eén workflow, op maat van jouw zaak',
        'Werkt op gsm, tablet en computer',
        'Jij blijft eigenaar van alles',
        'Later uitbreiden kan altijd',
      ],
      priceFrom: 3500,
      priceTo: null,
      maintenanceFrom: 95,
      maintenanceNote: 'hosting, updates, support en kleine aanpassingen, minimaal 12 maanden',
      cta: 'Plan een gratis kennismaking',
      mock: 'starter',
      sheetHeadline: 'Eén workflow, snel digitaal',
      sheetIntro:
        'Begin klein. We pakken samen het proces aan dat je nu het meest tijd kost, zoals papieren werkbonnen, een Excel dat niemand meer snapt of klanten die bellen hoe ver het staat. Binnen enkele weken heb je een eenvoudige tool die je team elke dag gebruikt.',
      painPoints: [],
      stepTitles: ['Kennismaking', 'Bouw', 'Livegang', 'Onderhoud'],
      stepNotes: [
        'Gratis, een uur. Daarna een vaste prijs.',
        'Binnen enkele weken',
        'Op gsm, tablet en computer',
        'Hosting, updates, support en kleine aanpassingen',
      ],
      ownershipNote: 'Onderhoud minimaal 12 maanden. Jij blijft eigenaar van alles.',
    },
    {
      name: 'Werkbon- en inspectie-app',
      shortName: 'Werkbon- en inspectie-app',
      summary: 'Werkbonnen en inspecties op je gsm, ook zonder bereik. Het rapport maakt zichzelf.',
      audience: 'Voor installateurs, technici en inspecteurs',
      features: [
        {name: 'App', detail: 'iPhone en iPad, en Android als je veldteam dat nodig heeft'},
        {name: 'Checklists', detail: 'Per type werk of toestel'},
        {name: "Foto's", detail: 'Met opmerkingen en handtekening'},
        {name: 'Offline', detail: 'Synchroniseert zodra er bereik is'},
        {name: 'PDF-rapport', detail: 'Automatisch naar klant en kantoor'},
        {name: 'Overzicht', detail: 'Op kantoor: wat is klaar, wat niet', sheetOnly: true},
      ],
      priceFrom: 12500,
      priceTo: 25000,
      maintenanceFrom: 160,
      mock: 'phone',
      sheetHeadline: 'Werkbonnen op je gsm, ook zonder bereik',
      sheetIntro:
        "Voor installateurs, technici en inspecteurs die nu werken met papier, foto's in WhatsApp en rapporten die 's avonds worden overgetypt.",
      painPoints: [
        "Werkbonnen die 's avonds nog worden overgetypt",
        "Foto's van de werf die in WhatsApp rondzwerven",
        'Geen bereik in kelders en technische ruimtes',
      ],
      stepNotes: [
        '1 à 2 dagen, €1.250. Verrekend als je doorgaat.',
        'Na elke fase test je met je team',
        'Op de toestellen van je team',
        'Updates, hosting en hulp',
      ],
      ownershipNote: 'Je app en je gegevens blijven van jou.',
    },
    {
      name: 'Klantenportaal',
      shortName: 'Klantenportaal',
      summary: 'Je klanten zien zelf hoe ver hun dossier staat, met alle documenten op één plek.',
      audience: 'Voor aannemers, maatwerk en dienstverleners',
      features: [
        {name: 'Portaal', detail: 'In je huisstijl, op je domein'},
        {name: 'Login', detail: 'Veilig, apart per klant', sheetOnly: true},
        {name: 'Status', detail: 'Per dossier, altijd actueel'},
        {name: 'Documenten', detail: 'Offertes, plannen en facturen'},
        {name: 'Vragen', detail: 'Per dossier, geen losse mails'},
        {name: 'Meldingen', detail: 'Bij elke nieuwe stap'},
      ],
      priceFrom: 15000,
      priceTo: 25000,
      maintenanceFrom: 190,
      mock: 'portal',
      sheetHeadline: 'Je klanten zien zelf hoe ver hun dossier staat',
      sheetIntro:
        'Voor aannemers, maatwerkbedrijven en dienstverleners die klanten op de hoogte houden van lopende bestellingen of dossiers.',
      painPoints: [
        'Klanten die bellen om te vragen hoe ver het staat',
        'Offertes en plannen verspreid over mailboxen',
        'Elke week dezelfde vragen beantwoorden',
      ],
      stepNotes: [
        '1 à 2 dagen, €1.250. Verrekend als je doorgaat.',
        'Na elke fase test je met een paar klanten',
        'Op je eigen domein, met uitleg',
        'Updates, hosting en hulp',
      ],
      ownershipNote: 'Je portaal en de gegevens van je klanten blijven van jou.',
    },
    {
      name: 'Interne tool die Excel vervangt',
      shortName: 'Interne tool',
      summary:
        'Planning, voorraad en offertes in één tool, in plaats van tien gedeelde Excel-bestanden.',
      audience: 'Voor kantoor en werkvloer',
      features: [
        {name: 'Webapp', detail: 'Op maat van jullie werkwijze'},
        {name: 'Overzetten', detail: 'Je Excel-gegevens gaan mee'},
        {name: 'Samen', detail: 'Iedereen in dezelfde cijfers', sheetOnly: true},
        {name: 'Rechten', detail: 'Per rol: wie mag wat wijzigen'},
        {name: 'Export', detail: 'PDF-offertes en Excel-lijsten'},
        {name: 'Overal', detail: 'Op computer, tablet en gsm'},
      ],
      priceFrom: 7500,
      priceTo: 15000,
      maintenanceFrom: 95,
      mock: 'tool',
      sheetHeadline: 'Van losse Excel-lijsten naar één tool',
      sheetIntro:
        "Voor KMO's die planning, voorraad of offertes bijhouden in gedeelde Excel-bestanden die maar één collega echt begrijpt.",
      painPoints: [
        'Vijf versies van hetzelfde Excel-bestand',
        'Formules die breken als iemand een kolom verschuift',
        'Alles hangt af van die ene collega die het bestand snapt',
      ],
      stepNotes: [
        '1 à 2 dagen, €1.250. Verrekend als je doorgaat.',
        'Na elke fase test je met je team',
        'Gegevens overgezet, team wegwijs',
        'Updates, hosting en hulp',
      ],
      ownershipNote: 'Je tool en je gegevens blijven van jou.',
    },
  ] satisfies KmoPackage[],
  projects: [
    {
      name: 'Website voor een vliegclub',
      kind: 'Voor een vereniging · website met beheeromgeving',
      body: 'Leden, planning en info zaten verspreid over mails en losse documenten. Ik bouwde een website met een beheeromgeving achter, zodat het bestuur alles zelf bijwerkt zonder technische kennis.',
      kmoLink:
        'Zo werkt ook een klantenportaal: je klanten zien zelf hoe ver hun dossier staat, en jij krijgt minder telefoontjes.',
    },
    {
      name: 'Briefing-tool voor piloten',
      kind: 'Voor een vereniging · interne tool',
      body: 'Piloten moesten voor elke vlucht een briefing samenstellen uit verschillende bronnen. Ik bouwde een tool waarmee je in een paar minuten een duidelijke briefing maakt via een eenvoudig CMS.',
      kmoLink:
        'Hetzelfde principe als een werkbon of een inspectie: vaste structuur, snel ingevuld, altijd volledig.',
    },
    {
      name: 'CMS voor een lokale zaak',
      kind: 'Eigen project · beheersysteem',
      body: "Een eigen beheersysteem waarmee de eigenaar teksten, foto's en aanbod zelf aanpast, zonder telkens een webbouwer te moeten bellen.",
      kmoLink:
        'Zo werkt ook een interne tool: jij en je team passen planning, voorraad of offertes zelf aan, op één plek in plaats van in tien Excel-bestanden.',
    },
  ] satisfies KmoProject[],
  steps: [
    {
      title: 'Verkenning',
      body: 'Voor de drie grotere pakketten kijken we 1 à 2 dagen samen hoe jullie nu werken. Je krijgt een voorstel: wat we bouwen, in welke fases, en wat het kost. €1.250, verrekend als je doorgaat. De Starter begint met een gratis kennismaking van een uur, daarna krijg je een vaste prijs.',
    },
    {
      title: 'Bouw in fases',
      body: 'Korte fases met na elke fase iets dat werkt. Je test met je eigen team of klanten, en we sturen bij voor het te laat is. Ik werk met AI om sneller te bouwen, niet om te experimenteren op jouw zaak. Jij krijgt werkende software, in weken in plaats van maanden.',
    },
    {
      title: 'Livegang',
      body: 'Op de toestellen van je team of op je eigen domein, met uitleg voor iedereen die ermee werkt.',
    },
    {
      title: 'Onderhoud',
      body: 'Een vast bedrag per maand voor updates, hosting en hulp als er iets is. Nieuwe functies spreken we apart af.',
    },
  ],
  reasons: [
    {
      title: 'Eén aanspreekpunt',
      body: 'Je praat rechtstreeks met wie je software bouwt. Geen accountmanager of doorgeefluik ertussen.',
    },
    {
      title: 'Twintig jaar ervaring',
      body: '65 projecten in iOS en web, allemaal gelogd. Ik bouw zoals ik het zelf zou willen onderhouden.',
      linkLabel: 'Bekijk het logboek',
      linkHref: '/nl',
    },
    {
      title: 'Van jou',
      body: 'De app en je gegevens zijn van jou. Stop je ooit met het onderhoud, dan neem je alles mee.',
    },
  ],
  faq: [
    {
      question: 'Welk pakket past bij ons?',
      answer:
        'Daar is de verkenning voor. Vaak is het een mix van twee, of iets kleiners om mee te beginnen.',
    },
    {
      question: 'Wat zit er in het onderhoud?',
      answer:
        'Updates voor nieuwe versies van iOS, Android en browsers, hosting, en hulp als er iets misloopt. Nieuwe functies spreken we apart af.',
    },
    {
      question: 'Werkt het met onze bestaande software?',
      answer:
        'Waar het kan, koppel ik met wat je al gebruikt, zoals je boekhouding of CRM. Dat bekijken we tijdens de verkenning.',
    },
    {
      question: 'Hoe lang duurt het?',
      answer:
        'Meestal 4 tot 8 weken na de verkenning, afhankelijk van de omvang. Na de verkenning krijg je een planning per fase.',
    },
    {
      question: 'En als het na de verkenning niet klikt?',
      answer:
        'Dan heb je een uitgewerkt plan dat je kan meenemen. De verkenning is dan je enige kost.',
    },
  ],
  contactTitle: 'Plan een verkenning',
  contactBadge: 'Beschikbaar voor een verkenning',
  contactBody:
    'We starten met een gesprek van 20 minuten. Je vertelt hoe jullie nu werken en waar het knelt, en ik zeg eerlijk of een verkenning zin heeft. Dan plannen we 1 à 2 dagen om het samen uit te zoeken. Voor de Starter is dat niet nodig: die begint met een gratis kennismaking van een uur.',
  /** The agenda link for the 20-minute intro call: [AGENDALINK]. Until it is
   *  set, the hero button and the contact panel fall back to email. */
  bookingUrl: null as string | null,
  email: 'jelle@fousa.be',
  phone: '+32 494 86 03 25',
  /** Name on the sheets and the provider in the page's JSON-LD. */
  signature: 'Jelle Vandebeeck',
  /**
   * A quote from a business owner, under the recent work. Off until there is
   * a real one; replace `null` with something like:
   *   {text: 'Wat de zaakvoerder letterlijk zei', name: 'Voornaam Naam', role: 'Zaakvoerder', company: 'Bedrijf'}
   */
  quote: null as KmoQuote | null,
}
