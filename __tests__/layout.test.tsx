import { describe, expect, test, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'

vi.mock('next/font/google', () => ({
  Inter: () => ({ className: 'inter', variable: 'inter-var' }),
  Abril_Fatface: () => ({ className: 'abril', variable: 'display-var' }),
}))

import RootLayout, { metadata } from '../app/layout'

describe('RootLayout', () => {
  test('renders <html lang="en"> with both font variables', () => {
    const html = renderToStaticMarkup(
      <RootLayout>
        <p>child</p>
      </RootLayout>,
    )
    expect(html).toMatch(/^<html lang="en" class="inter-var display-var">/)
  })

  test('renders children inside <body>', () => {
    const html = renderToStaticMarkup(
      <RootLayout>
        <main data-testid="content">Hello Paperwave</main>
      </RootLayout>,
    )
    expect(html).toContain(
      '<body class="font-sans"><main data-testid="content">Hello Paperwave</main></body>',
    )
  })
})

describe('metadata', () => {
  test('exports title and description', () => {
    expect(metadata.title).toBe('Paperwave — AI Greeting Cards')
    expect(metadata.description).toBe(
      'Create beautiful personalized greeting cards with AI',
    )
  })
})
