/** Guards on the KMO page copy: the agreed prices and the house style. */
import {describe, expect, it} from 'vitest'
import {KMO} from './kmo-content'

/** Every piece of copy in the content, as one flat list of strings. */
function allStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(allStrings)
  if (value && typeof value === 'object') return Object.values(value).flatMap(allStrings)
  return []
}

describe('KMO content', () => {
  it('keeps the agreed package prices', () => {
    expect(KMO.packages.map((p) => [p.priceFrom, p.priceTo, p.maintenanceFrom])).toEqual([
      [3500, null, 95],
      [12500, 25000, 160],
      [15000, 25000, 190],
      [7500, 15000, 95],
    ])
  })

  it('uses no dashes as punctuation', () => {
    const dashed = allStrings(KMO).filter((s) => /[–—]/.test(s))
    expect(dashed).toEqual([])
  })

  it('gives each package two or three pain points, or its points, and one note per step', () => {
    for (const p of KMO.packages) {
      if (p.points?.length) {
        expect(p.painPoints).toEqual([])
      } else {
        expect(p.painPoints.length).toBeGreaterThanOrEqual(2)
        expect(p.painPoints.length).toBeLessThanOrEqual(3)
      }
      expect(p.stepNotes).toHaveLength((p.stepTitles ?? KMO.steps).length)
    }
  })

  it('opens with the Starter, which books the free intro call', () => {
    const [starter] = KMO.packages
    expect(starter.shortName).toBe('Starter')
    expect(starter.cta).toBe('Plan een gratis kennismaking')
    expect(KMO.packages.slice(1).every((p) => !p.cta)).toBe(true)
  })
})
