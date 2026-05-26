import { useMemo, useState } from 'react'

import {
  calculateRevenue,
  formats,
  formatCurrencyRange,
  getFormatById,
  getNicheById,
  getRegionById,
  niches,
  regions,
} from './revenue'

const MIN_DAILY_VIEWS = 1_000
const MAX_DAILY_VIEWS = 10_000_000
const DEFAULT_DAILY_VIEWS = 100_000
const SLIDER_STEPS = 1_000

const viewFormatter = new Intl.NumberFormat('en-US')

function valueToSliderPosition(value) {
  const scale = Math.log10(MAX_DAILY_VIEWS / MIN_DAILY_VIEWS)

  return (Math.log10(value / MIN_DAILY_VIEWS) / scale) * SLIDER_STEPS
}

function sliderPositionToValue(position) {
  const scale = Math.log10(MAX_DAILY_VIEWS / MIN_DAILY_VIEWS)
  const rawValue =
    MIN_DAILY_VIEWS * 10 ** ((Number(position) / SLIDER_STEPS) * scale)

  return Math.round(rawValue / 1000) * 1000
}

function MoneyCard({ label, amount, featured = false, period }) {
  return (
    <article className={`money-card ${featured ? 'money-card--featured' : ''}`}>
      <p className="money-card__label">{label}</p>
      <p
        className="money-card__amount money-card__amount--animated"
        data-testid={`${period}-amount`}
        key={amount}
      >
        {amount}
      </p>
    </article>
  )
}

function InputPanel({
  dailyViews,
  format,
  niche,
  region,
  onDailyViewsChange,
  onFormatChange,
  onNicheChange,
  onRegionChange,
  rpm,
}) {
  const sliderPosition = valueToSliderPosition(dailyViews)
  const sliderProgress = (sliderPosition / SLIDER_STEPS) * 100

  return (
    <section className="control-panel" aria-label="Calculator inputs">
      <div className="field-group">
        <div className="field-title">
          <label htmlFor="daily-views">Daily Views</label>
          <span className="field-meta">Views per day</span>
        </div>
        <div className="slider-shell">
          <input
            aria-valuetext={`${viewFormatter.format(dailyViews)} daily views`}
            className="range-input"
            id="daily-views"
            max={SLIDER_STEPS}
            min="0"
            onChange={(event) =>
              onDailyViewsChange(sliderPositionToValue(event.target.value))
            }
            step="1"
            style={{ '--slider-progress': `${sliderProgress}%` }}
            type="range"
            value={sliderPosition}
          />
          <output className="current-views" htmlFor="daily-views">
            {viewFormatter.format(dailyViews)}
          </output>
        </div>
        <div className="slider-scale" aria-hidden="true">
          <span>1K</span>
          <span>Log scale</span>
          <span>10M</span>
        </div>
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="video-format">
          Video Format
        </label>
        <div className="select-shell">
          <select
            className="niche-select"
            id="video-format"
            onChange={(event) => onFormatChange(event.target.value)}
            value={format.id}
          >
            {formats.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          <svg aria-hidden="true" className="select-arrow" viewBox="0 0 20 20">
            <path d="m5 7.5 5 5 5-5" />
          </svg>
        </div>
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="content-niche">
          Content Niche
        </label>
        <div className="select-shell">
          <select
            className="niche-select"
            id="content-niche"
            onChange={(event) => onNicheChange(event.target.value)}
            value={niche.id}
          >
            {niches.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          <svg aria-hidden="true" className="select-arrow" viewBox="0 0 20 20">
            <path d="m5 7.5 5 5 5-5" />
          </svg>
        </div>
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="audience-region">
          Audience Region
        </label>
        <div className="select-shell">
          <select
            className="niche-select"
            id="audience-region"
            onChange={(event) => onRegionChange(event.target.value)}
            value={region.id}
          >
            {regions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          <svg aria-hidden="true" className="select-arrow" viewBox="0 0 20 20">
            <path d="m5 7.5 5 5 5-5" />
          </svg>
        </div>
      </div>

      <div className="field-group">
        <p className="field-label">Estimated RPM</p>
        <div className="rpm-card">
          <strong>{formatCurrencyRange(rpm, 'cents')}</strong>
          <span>
            {format.label} RPM adjusted for {region.label}
          </span>
        </div>
      </div>
    </section>
  )
}

export default function App() {
  const [dailyViews, setDailyViews] = useState(DEFAULT_DAILY_VIEWS)
  const [formatId, setFormatId] = useState('long-form')
  const [nicheId, setNicheId] = useState('general-entertainment')
  const [regionId, setRegionId] = useState('global-mixed')
  const format = getFormatById(formatId)
  const niche = getNicheById(nicheId)
  const region = getRegionById(regionId)
  const earnings = useMemo(
    () => calculateRevenue(dailyViews, niche, format, region),
    [dailyViews, format, niche, region],
  )

  return (
    <main className="app-shell">
      <header className="app-header">
        <h1>YouTube Money Calculator</h1>
        <p>Estimate your YouTube ad revenue by format and audience in USD.</p>
      </header>

      <div className="calculator-grid">
        <InputPanel
          dailyViews={dailyViews}
          format={format}
          niche={niche}
          region={region}
          onDailyViewsChange={setDailyViews}
          onFormatChange={setFormatId}
          onNicheChange={setNicheId}
          onRegionChange={setRegionId}
          rpm={earnings.rpm}
        />

        <section
          aria-label="Revenue estimates"
          aria-live="polite"
          className="earnings-grid"
        >
          <MoneyCard
            amount={formatCurrencyRange(earnings.monthly)}
            featured
            label="Monthly Estimated Earnings"
            period="monthly"
          />
          <MoneyCard
            amount={formatCurrencyRange(earnings.daily)}
            label="Daily Estimated Earnings"
            period="daily"
          />
          <MoneyCard
            amount={formatCurrencyRange(earnings.yearly)}
            label="Yearly Estimated Earnings"
            period="yearly"
          />
        </section>
      </div>

      <aside className="disclaimer" aria-label="Estimate disclaimer">
        <span className="information-icon" aria-hidden="true">
          i
        </span>
        <p>
          Estimates vary based on audience location, seasonality, video length,
          ad demand, and monetization eligibility.
        </p>
      </aside>
    </main>
  )
}
