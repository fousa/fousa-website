/** Unit tests for the JSON-LD builders: the KMO page Service and its Offers. */
import {describe, expect, it} from 'vitest'
import {PERSON_ID, buildKmoServiceJsonLd} from './json-ld'

const URL = 'https://fousa.be/nl/kmo'

describe('buildKmoServiceJsonLd', () => {
  const jsonLd = buildKmoServiceJsonLd({
    name: 'Software op maat voor KMO’s',
    description: 'Werkbon-apps en klantenportalen.',
    url: URL,
    providerName: 'Jelle Vandebeeck',
    packages: [
      {name: 'Werkbon- en inspectie-app', summary: 'Op je gsm.', priceFrom: 12500, priceTo: 25000, maintenanceFrom: 160, anchor: 'pakket-1'},
      {name: 'Interne tool', priceFrom: 7500, priceTo: 15000, maintenanceFrom: null, anchor: 'pakket-2'},
      {name: 'Starter', priceFrom: 3500, priceTo: null, maintenanceFrom: 95, maintenanceNote: 'hosting en updates', anchor: 'pakket-3'},
    ],
  })
  const offers = jsonLd.hasOfferCatalog.itemListElement

  it('is a Service provided by the site-wide Person', () => {
    expect(jsonLd['@type']).toBe('Service')
    expect(jsonLd.url).toBe(URL)
    expect(jsonLd.provider['@id']).toBe(PERSON_ID)
  })

  it('lists one Offer per package, linked to its card', () => {
    expect(offers.map((o) => o.name)).toEqual(['Werkbon- en inspectie-app', 'Interne tool', 'Starter'])
    expect(offers[0].url).toBe(`${URL}#pakket-1`)
    expect(offers[0].itemOffered).toEqual({'@type': 'Service', name: 'Werkbon- en inspectie-app', description: 'Op je gsm.'})
  })

  it('gives the build range and the monthly maintenance, excl. VAT', () => {
    expect(offers[0].priceSpecification).toEqual([
      expect.objectContaining({'@type': 'PriceSpecification', minPrice: 12500, maxPrice: 25000, priceCurrency: 'EUR', valueAddedTaxIncluded: false}),
      expect.objectContaining({'@type': 'UnitPriceSpecification', minPrice: 160, unitCode: 'MON', valueAddedTaxIncluded: false}),
    ])
  })

  it('leaves out maintenance when a package has none', () => {
    expect(offers[1].priceSpecification).toHaveLength(1)
    expect(offers[1].itemOffered).not.toHaveProperty('description')
  })

  it('gives only a minimum build price without an upper end, and describes the maintenance', () => {
    const [build, maintenance] = offers[2].priceSpecification
    expect(build).toMatchObject({minPrice: 3500})
    expect(build).not.toHaveProperty('maxPrice')
    expect(maintenance).toMatchObject({minPrice: 95, description: 'hosting en updates'})
    expect(offers[0].priceSpecification[1]).not.toHaveProperty('description')
  })
})
