import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import App from './App'

describe('YouTube Money Calculator', () => {
  it('renders the default USD revenue estimate for overseas creators', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { name: 'YouTube Money Calculator' }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Daily Views')).toHaveAttribute(
      'aria-valuetext',
      '100,000 daily views',
    )
    expect(screen.getByLabelText('Content Niche')).toHaveValue(
      'general-entertainment',
    )
    expect(screen.getByLabelText('Video Format')).toHaveValue('long-form')
    expect(screen.getByLabelText('Audience Region')).toHaveValue('global-mixed')
    expect(screen.getByText('$1.50 - $4.00')).toBeInTheDocument()
    expect(screen.getByText('$4,500 - $12,000')).toBeInTheDocument()
    expect(screen.getByLabelText('Revenue estimates')).toHaveAttribute(
      'aria-live',
      'polite',
    )
  })

  it('updates the estimated earnings when the niche changes', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.selectOptions(
      screen.getByLabelText('Content Niche'),
      'finance-investing',
    )

    expect(screen.getByText('$8.00 - $20.00')).toBeInTheDocument()
    expect(screen.getByText('$24,000 - $60,000')).toBeInTheDocument()
  })

  it('updates the estimate when viewers switch to Shorts and select a region', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.selectOptions(screen.getByLabelText('Video Format'), 'shorts')
    await user.selectOptions(screen.getByLabelText('Audience Region'), 'us-canada')

    expect(screen.getByText('$0.02 - $0.07')).toBeInTheDocument()
    expect(screen.getByText('$63 - $210')).toBeInTheDocument()
    expect(
      screen.getByText('Shorts RPM adjusted for United States & Canada'),
    ).toBeInTheDocument()
  })

  it('updates the estimate as daily views change', async () => {
    render(<App />)

    const dailyViews = screen.getByLabelText('Daily Views')
    fireEvent.change(dailyViews, { target: { value: '750' } })

    expect(screen.getByText('1,000,000')).toBeInTheDocument()
    expect(screen.getByText('$45,000 - $120,000')).toBeInTheDocument()
    expect(screen.getByTestId('monthly-amount')).toHaveClass(
      'money-card__amount--animated',
    )
  })
})
