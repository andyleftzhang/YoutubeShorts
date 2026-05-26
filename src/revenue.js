export const niches = [
  {
    id: 'general-entertainment',
    label: 'General Entertainment',
    rpmLow: 1.5,
    rpmHigh: 4,
    shortsRpmLow: 0.015,
    shortsRpmHigh: 0.05,
  },
  {
    id: 'gaming',
    label: 'Gaming',
    rpmLow: 1,
    rpmHigh: 3.5,
    shortsRpmLow: 0.02,
    shortsRpmHigh: 0.07,
  },
  {
    id: 'education',
    label: 'Education',
    rpmLow: 3,
    rpmHigh: 8,
    shortsRpmLow: 0.025,
    shortsRpmHigh: 0.08,
  },
  {
    id: 'lifestyle',
    label: 'Lifestyle',
    rpmLow: 2,
    rpmHigh: 6,
    shortsRpmLow: 0.018,
    shortsRpmHigh: 0.065,
  },
  {
    id: 'technology',
    label: 'Technology',
    rpmLow: 4,
    rpmHigh: 12,
    shortsRpmLow: 0.03,
    shortsRpmHigh: 0.1,
  },
  {
    id: 'finance-investing',
    label: 'Finance & Investing',
    rpmLow: 8,
    rpmHigh: 20,
    shortsRpmLow: 0.04,
    shortsRpmHigh: 0.14,
  },
  {
    id: 'business-marketing',
    label: 'Business & Marketing',
    rpmLow: 6,
    rpmHigh: 16,
    shortsRpmLow: 0.035,
    shortsRpmHigh: 0.12,
  },
]

export const formats = [
  { id: 'long-form', label: 'Long-form' },
  { id: 'shorts', label: 'Shorts' },
]

export const regions = [
  { id: 'global-mixed', label: 'Global Mixed Audience', multiplier: 1 },
  { id: 'us-canada', label: 'United States & Canada', multiplier: 1.4 },
  {
    id: 'uk-western-europe',
    label: 'United Kingdom & Western Europe',
    multiplier: 1.2,
  },
  {
    id: 'australia-new-zealand',
    label: 'Australia & New Zealand',
    multiplier: 1.3,
  },
  { id: 'southeast-asia', label: 'Southeast Asia', multiplier: 0.42 },
  { id: 'latin-america', label: 'Latin America', multiplier: 0.48 },
  { id: 'india', label: 'India', multiplier: 0.28 },
]

export function getNicheById(nicheId) {
  return niches.find((niche) => niche.id === nicheId) ?? niches[0]
}

export function getFormatById(formatId) {
  return formats.find((format) => format.id === formatId) ?? formats[0]
}

export function getRegionById(regionId) {
  return regions.find((region) => region.id === regionId) ?? regions[0]
}

function normalizeAmount(amount) {
  return Number(amount.toFixed(6))
}

export function calculateRevenue(
  dailyViews,
  niche,
  format = formats[0],
  region = regions[0],
) {
  const isShorts = format.id === 'shorts'
  const rpmLow = normalizeAmount(
    (isShorts ? niche.shortsRpmLow : niche.rpmLow) * region.multiplier,
  )
  const rpmHigh = normalizeAmount(
    (isShorts ? niche.shortsRpmHigh : niche.rpmHigh) * region.multiplier,
  )
  const dailyLow = normalizeAmount((dailyViews / 1000) * rpmLow)
  const dailyHigh = normalizeAmount((dailyViews / 1000) * rpmHigh)

  return {
    daily: { low: dailyLow, high: dailyHigh },
    monthly: {
      low: normalizeAmount(dailyLow * 30),
      high: normalizeAmount(dailyHigh * 30),
    },
    yearly: {
      low: normalizeAmount(dailyLow * 365),
      high: normalizeAmount(dailyHigh * 365),
    },
    rpm: { low: rpmLow, high: rpmHigh },
  }
}

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const preciseCurrencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatCurrencyRange(range, precision = 'whole') {
  const formatter =
    precision === 'cents' ? preciseCurrencyFormatter : currencyFormatter

  return `${formatter.format(range.low)} - ${formatter.format(range.high)}`
}
