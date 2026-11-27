/**
 * Builds a JSON-LD CreativeWork object for a project case study.
 *
 * Helps search engines and social platforms surface the project with
 * structured information (creator, date, language, image, URL).
 *
 * Inject the returned object into a <script type="application/ld+json">
 * tag in the page's head via dangerouslySetInnerHTML.
 */
export function buildProjectJsonLd({
  project,
  locale,
  siteUrl,
  url,
  authorName,
}: {
  project: {name: string; slug: string; year: number; deck?: string | null}
  locale: 'en' | 'nl'
  siteUrl: string
  /** Canonical URL of the page this script is embedded in. */
  url: string
  authorName: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.name,
    description: project.deck ?? project.name,
    image: `${url}/opengraph-image`,
    url,
    inLanguage: locale,
    creator: {
      '@type': 'Person',
      name: authorName,
      url: siteUrl,
    },
    ...(project.year && {dateCreated: String(project.year)}),
  }
}

/**
 * `@id` of the site-wide Person entity (rendered by the locale layout), so
 * other JSON-LD on the site can point at the same identity.
 */
export const PERSON_ID = 'https://fousa.be/#person'

/** A KMO package as the page has it once the incomplete ones are dropped. */
export type KmoOfferInput = {
  name: string
  summary?: string | null
  priceFrom: number
  /** No upper end: the Offer gives only a minimum price ("vanaf"). */
  priceTo?: number | null
  maintenanceFrom?: number | null
  /** What the maintenance covers, as on the card. */
  maintenanceNote?: string | null
  /** In-page anchor of the package card ("pakket-1"). */
  anchor: string
}

/**
 * Builds the JSON-LD Service for the KMO page: one Offer per package with its
 * build price range (or only a minimum, for "vanaf") and, when set, the
 * monthly maintenance price. Prices are excl. VAT, as on the page. The
 * provider is the site-wide Person.
 */
export function buildKmoServiceJsonLd({
  name,
  description,
  url,
  providerName,
  packages,
}: {
  name: string
  description?: string | null
  /** Canonical URL of the KMO page. */
  url: string
  providerName: string
  packages: KmoOfferInput[]
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    ...(description && {description}),
    url,
    serviceType: 'Software op maat',
    inLanguage: 'nl-BE',
    areaServed: {'@type': 'Country', name: 'België'},
    provider: {'@type': 'Person', '@id': PERSON_ID, name: providerName, url: 'https://fousa.be'},
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Pakketten',
      itemListElement: packages.map((p) => ({
        '@type': 'Offer',
        name: p.name,
        url: `${url}#${p.anchor}`,
        priceCurrency: 'EUR',
        itemOffered: {
          '@type': 'Service',
          name: p.name,
          ...(p.summary && {description: p.summary}),
        },
        priceSpecification: [
          {
            '@type': 'PriceSpecification',
            name: 'Bouw',
            minPrice: p.priceFrom,
            ...(p.priceTo != null && {maxPrice: p.priceTo}),
            priceCurrency: 'EUR',
            valueAddedTaxIncluded: false,
          },
          ...(p.maintenanceFrom != null
            ? [
                {
                  '@type': 'UnitPriceSpecification',
                  name: 'Onderhoud en hosting',
                  ...(p.maintenanceNote && {description: p.maintenanceNote}),
                  minPrice: p.maintenanceFrom,
                  priceCurrency: 'EUR',
                  valueAddedTaxIncluded: false,
                  unitCode: 'MON',
                  unitText: 'per maand',
                },
              ]
            : []),
        ],
      })),
    },
  }
}
