import { Banknote, BatteryCharging } from 'lucide-react'
import { describe, expect, it } from 'vitest'
import {
  formatSawValue,
  runSaw,
  sawProfiles,
  smartphoneCriteria,
  studioCandidates,
  type SawCandidate,
  type SawCriterion,
} from './sawStudio'

const makeCandidate = (name: string, values: Record<string, number>, price: number): SawCandidate => ({
  name,
  brand: 'Test',
  price,
  specs: [],
  values,
  highlight: '',
  summary: '',
})

describe('sawProfiles', () => {
  it('contains at least one decision profile', () => {
    expect(sawProfiles.length).toBeGreaterThan(0)
  })

  it('gives every profile criteria weights that total 100', () => {
    for (const profile of sawProfiles) {
      const total = profile.criteria.reduce((sum, criterion) => sum + criterion.weight, 0)
      expect(total, `${profile.label} weight total`).toBeCloseTo(100, 6)
    }
  })

  it('uses only benefit/cost criteria with weights between 0 and 100', () => {
    for (const profile of sawProfiles) {
      for (const criterion of profile.criteria) {
        expect(['benefit', 'cost']).toContain(criterion.type)
        expect(criterion.weight).toBeGreaterThanOrEqual(0)
        expect(criterion.weight).toBeLessThanOrEqual(100)
      }
    }
  })

  it('keeps criterion ids unique within a profile', () => {
    for (const profile of sawProfiles) {
      const ids = profile.criteria.map((criterion) => criterion.id)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })
})

describe('studioCandidates', () => {
  it('has a value for every smartphone criterion', () => {
    for (const candidate of studioCandidates) {
      for (const criterion of smartphoneCriteria) {
        expect(candidate.values[criterion.id], `${candidate.name} is missing ${criterion.id}`).toBeTypeOf('number')
      }
    }
  })
})

describe('runSaw', () => {
  it('returns an empty ranking when there are no candidates', () => {
    expect(runSaw(smartphoneCriteria, [])).toEqual([])
  })

  it('scores every candidate between 0 and 1 and sorts descending', () => {
    const results = runSaw(smartphoneCriteria, studioCandidates)

    expect(results).toHaveLength(studioCandidates.length)
    for (const result of results) {
      expect(result.score).toBeGreaterThanOrEqual(0)
      expect(result.score).toBeLessThanOrEqual(1)
    }
    for (let index = 1; index < results.length; index += 1) {
      expect(results[index - 1].score).toBeGreaterThanOrEqual(results[index].score)
    }
  })

  it('normalises every criterion into the 0..1 range', () => {
    const [result] = runSaw(smartphoneCriteria, studioCandidates)
    for (const criterion of smartphoneCriteria) {
      expect(result.norm[criterion.id]).toBeGreaterThanOrEqual(0)
      expect(result.norm[criterion.id]).toBeLessThanOrEqual(1)
    }
  })

  it('prefers the cheaper option when price is the only (cost) criterion', () => {
    const criteria: SawCriterion[] = [
      { id: 'price', name: 'Price', type: 'cost', weight: 100, desc: '', icon: Banknote, unit: 'Rp' },
    ]
    const results = runSaw(criteria, [
      makeCandidate('Expensive', { price: 200 }, 200),
      makeCandidate('Cheap', { price: 100 }, 100),
    ])

    expect(results[0].name).toBe('Cheap')
    expect(results[0].score).toBeCloseTo(1, 6)
    expect(results[1].score).toBeCloseTo(0.5, 6)
  })

  it('honours custom weights', () => {
    const criteria: SawCriterion[] = [
      { id: 'price', name: 'Price', type: 'cost', weight: 50, desc: '', icon: Banknote },
      { id: 'battery', name: 'Battery', type: 'benefit', weight: 50, desc: '', icon: BatteryCharging },
    ]
    const candidates = [
      makeCandidate('Budget', { price: 100, battery: 10 }, 100),
      makeCandidate('Endurance', { price: 200, battery: 100 }, 200),
    ]

    const cheapFirst = runSaw(criteria, candidates, { price: 90, battery: 10 })
    expect(cheapFirst[0].name).toBe('Budget')

    const batteryFirst = runSaw(criteria, candidates, { price: 10, battery: 90 })
    expect(batteryFirst[0].name).toBe('Endurance')
  })
})

describe('formatSawValue', () => {
  it('formats rupiah prices', () => {
    expect(formatSawValue({ id: 'price', name: 'Price', type: 'cost', weight: 10, desc: '', icon: Banknote }, 21999000))
      .toBe('Rp 21,999,000')
  })

  it('appends the unit for non-price criteria', () => {
    const criterion: SawCriterion = {
      id: 'battery',
      name: 'Battery',
      type: 'benefit',
      weight: 20,
      desc: '',
      icon: BatteryCharging,
      unit: 'mAh',
    }
    expect(formatSawValue(criterion, 5000)).toBe('5,000 mAh')
  })
})
