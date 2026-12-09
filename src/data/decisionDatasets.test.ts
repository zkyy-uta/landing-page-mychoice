import { describe, expect, it } from 'vitest'
import { datasetFor, datasets } from './decisionDatasets'

const entries = Object.entries(datasets)

describe('dataset registry', () => {
  it('registers the 19 documented subcategories', () => {
    expect(entries).toHaveLength(19)
    expect(Object.keys(datasets)).toEqual(
      expect.arrayContaining([
        'Smartphone',
        'Laptop',
        'Tablet',
        'Monitor',
        'Gaming PC',
        'Processor',
        'Graphics Card',
        'Online Course',
        'Bootcamp',
        'University',
        'Certification',
        'Training Program',
        'Dress',
        'Shoes',
        'Accessories',
        'Jewelry',
        'Outerwear',
        'Upperwear',
        'Lowerwear',
      ])
    )
  })

  it('looks a dataset up by name and falls back to smartphones', () => {
    expect(datasetFor('Laptop')).toBe(datasets.Laptop)
    expect(datasetFor('Teleporter')).toBe(datasets.Smartphone)
  })
})

for (const [name, dataset] of entries) {
  describe(`${name} dataset`, () => {
    it('has four criteria and four candidates', () => {
      expect(dataset.criteria).toHaveLength(4)
      expect(dataset.candidates).toHaveLength(4)
    })

    it('starts with the price criterion marked as cost', () => {
      expect(dataset.criteria[0]).toMatchObject({ id: 'price', type: 'cost' })
    })

    it('uses unique criterion ids and valid criterion types', () => {
      const ids = dataset.criteria.map((criterion) => criterion.id)
      expect(new Set(ids).size).toBe(ids.length)
      for (const criterion of dataset.criteria) {
        expect(['benefit', 'cost']).toContain(criterion.type)
        expect(criterion.name.trim()).not.toBe('')
        expect(criterion.desc.trim()).not.toBe('')
      }
    })

    it('gives every candidate a finite value for every criterion', () => {
      for (const candidate of dataset.candidates) {
        expect(candidate.name.trim()).not.toBe('')
        expect(candidate.brand.trim()).not.toBe('')
        for (const criterion of dataset.criteria) {
          const value = candidate.values[criterion.id]
          expect(typeof value).toBe('number')
          expect(Number.isFinite(value)).toBe(true)
        }
      }
    })

    it('keeps the candidate price in sync with the price attribute', () => {
      for (const candidate of dataset.candidates) {
        expect(candidate.values.price).toBe(candidate.price)
        expect(candidate.price).toBeGreaterThan(0)
      }
    })

    it('has four filters and at least one spec per candidate', () => {
      expect(dataset.filters).toHaveLength(4)
      for (const candidate of dataset.candidates) {
        expect(candidate.specs.length).toBeGreaterThan(0)
        for (const spec of candidate.specs) {
          expect(spec.label.trim()).not.toBe('')
          expect(spec.value.trim()).not.toBe('')
        }
      }
    })
  })
}
