import { describe, expect, it } from 'vitest'

import {
  calculateRevenue,
  formats,
  formatCurrencyRange,
  getNicheById,
  getRegionById,
  niches,
  regions,
} from './revenue'

describe('revenue calculations', () => {
  it('calculates daily, monthly, and yearly ranges from the niche RPM', () => {
    const entertainment = getNicheById('general-entertainment')

    expect(
      calculateRevenue(
        100_000,
        entertainment,
        formats[0],
        getRegionById('global-mixed'),
      ),
    ).toEqual({
      daily: { low: 150, high: 400 },
      monthly: { low: 4_500, high: 12_000 },
      yearly: { low: 54_750, high: 146_000 },
      rpm: { low: 1.5, high: 4 },
    })
  })

  it('adjusts long-form RPM ranges by audience region', () => {
    const finance = getNicheById('finance-investing')
    const northAmerica = getRegionById('us-canada')

    expect(
      calculateRevenue(100_000, finance, formats[0], northAmerica),
    ).toEqual({
      daily: { low: 1120, high: 2800 },
      monthly: { low: 33_600, high: 84_000 },
      yearly: { low: 408_800, high: 1_022_000 },
      rpm: { low: 11.2, high: 28 },
    })
  })

  it('uses Shorts RPM ranges and audience region multipliers', () => {
    const gaming = getNicheById('gaming')

    expect(
      calculateRevenue(
        1_000_000,
        gaming,
        formats[1],
        getRegionById('us-canada'),
      ),
    ).toEqual({
      daily: { low: 28, high: 98 },
      monthly: { low: 840, high: 2940 },
      yearly: { low: 10_220, high: 35_770 },
      rpm: { low: 0.028, high: 0.098 },
    })
  })

  it('provides the approved niche set', () => {
    expect(niches.map((niche) => niche.label)).toEqual([
      'General Entertainment',
      'Gaming',
      'Education',
      'Lifestyle',
      'Technology',
      'Finance & Investing',
      'Business & Marketing',
    ])
  })

  it('formats a revenue range in US dollars', () => {
    expect(formatCurrencyRange({ low: 4_500, high: 12_000 })).toBe(
      '$4,500 - $12,000',
    )
  })

  it('provides video formats and overseas audience regions', () => {
    expect(formats.map((format) => format.label)).toEqual([
      'Long-form',
      'Shorts',
    ])
    expect(regions.map((region) => region.label)).toEqual([
      'Global Mixed Audience',
      'United States & Canada',
      'United Kingdom & Western Europe',
      'Australia & New Zealand',
      'Southeast Asia',
      'Latin America',
      'India',
    ])
  })
})
