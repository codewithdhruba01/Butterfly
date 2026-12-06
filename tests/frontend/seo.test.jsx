// @vitest-environment jsdom
import React from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import indexHtml from '../../frontend/index.html?raw'
import usePageSeo from '../../frontend/src/lib/usePageSeo.js'

function SeoHarness(props) {
  usePageSeo(props)
  return null
}

afterEach(() => {
  cleanup()
  document.head.innerHTML = ''
  document.title = ''
})

describe('SEO metadata and Open Graph tags', () => {
  it('defines static Open Graph, Twitter Card, canonical, manifest, and JSON-LD tags in index.html', () => {
    const doc = new DOMParser().parseFromString(indexHtml, 'text/html')
    const head = doc.head

    expect(head.querySelector('meta[property="og:title"]')?.getAttribute('content')).toContain('Butterfly')
    expect(head.querySelector('meta[property="og:description"]')?.getAttribute('content')).toContain('citations')
    expect(head.querySelector('meta[property="og:image"]')?.getAttribute('content')).toBe(
      'https://butterfly-ai.pages.dev/og/home.webp',
    )
    expect(head.querySelector('meta[property="og:url"]')?.getAttribute('content')).toBe('https://butterfly-ai.pages.dev/')
    expect(head.querySelector('meta[name="twitter:card"]')?.getAttribute('content')).toBe('summary_large_image')
    expect(head.querySelector('meta[name="twitter:title"]')?.getAttribute('content')).toContain('Butterfly')
    expect(head.querySelector('meta[name="twitter:image"]')?.getAttribute('content')).toBe(
      'https://butterfly-ai.pages.dev/og/home.webp',
    )
    expect(head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://butterfly-ai.pages.dev/')
    expect(head.querySelector('link[rel="manifest"]')?.getAttribute('href')).toBe('/site.webmanifest')
    expect(head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('index, follow')

    const jsonLd = head.querySelector('script[type="application/ld+json"]')?.textContent || '{}'
    const schema = JSON.parse(jsonLd)
    expect(schema['@graph'].some((item) => item['@type'] === 'SoftwareApplication')).toBe(true)
  })

  it('updates dynamic route metadata and robots directives via usePageSeo', () => {
    render(
      <SeoHarness
        title="Documentation — Butterfly"
        description="Butterfly documentation overview."
        path="/docs"
        ogType="article"
        image="/og/document.webp"
      />,
    )

    expect(document.title).toBe('Documentation — Butterfly')
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('index, follow')
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://butterfly-ai.pages.dev/docs')
    expect(document.head.querySelector('meta[property="og:type"]')?.getAttribute('content')).toBe('article')
    expect(document.head.querySelector('meta[property="og:image"]')?.getAttribute('content')).toBe(
      'https://butterfly-ai.pages.dev/og/document.webp',
    )
    expect(document.head.querySelector('meta[property="og:title"]')?.getAttribute('content')).toBe('Documentation — Butterfly')
    expect(document.head.querySelector('meta[name="twitter:description"]')?.getAttribute('content')).toBe(
      'Butterfly documentation overview.',
    )

    cleanup()
    render(
      <SeoHarness
        title="Sign In — Butterfly"
        description="Sign in to Butterfly."
        path="/login"
        noindex
        image="/og/chat.webp"
      />,
    )

    expect(document.title).toBe('Sign In — Butterfly')
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex, nofollow')
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://butterfly-ai.pages.dev/login')
    expect(document.head.querySelector('meta[property="og:image"]')?.getAttribute('content')).toBe(
      'https://butterfly-ai.pages.dev/og/chat.webp',
    )
  })
})
