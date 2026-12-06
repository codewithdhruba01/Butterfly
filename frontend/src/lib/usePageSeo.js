import { useEffect } from 'react'

const SITE_ORIGIN = 'https://butterfly-ai.pages.dev'
const DEFAULT_IMAGE = `${SITE_ORIGIN}/og/home.webp`

function upsertMeta(selector, attrName, attrValue, content) {
  let node = document.head.querySelector(selector)
  if (!node) {
    node = document.createElement('meta')
    node.setAttribute(attrName, attrValue)
    document.head.appendChild(node)
  }
  node.setAttribute('content', content)
}

function upsertCanonical(url) {
  let link = document.head.querySelector('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  link.setAttribute('href', url)
}

export default function usePageSeo({
  title,
  description,
  path = '/',
  noindex = false,
  ogType = 'website',
  image = DEFAULT_IMAGE,
  imageAlt,
}) {
  useEffect(() => {
    if (typeof document === 'undefined') return

    const normalizedPath = path.startsWith('/') ? path : `/${path}`
    const canonicalUrl = `${SITE_ORIGIN}${normalizedPath}`
    const robotsValue = noindex ? 'noindex, nofollow' : 'index, follow'
    const resolvedImage = image.startsWith('http')
      ? image
      : `${SITE_ORIGIN}${image.startsWith('/') ? image : `/${image}`}`

    if (title) {
      document.title = title
      upsertMeta('meta[name="title"]', 'name', 'title', title)
      upsertMeta('meta[property="og:title"]', 'property', 'og:title', title)
      upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title)
    }

    if (description) {
      upsertMeta('meta[name="description"]', 'name', 'description', description)
      upsertMeta('meta[property="og:description"]', 'property', 'og:description', description)
      upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description)
    }

    upsertMeta('meta[name="robots"]', 'name', 'robots', robotsValue)
    upsertMeta('meta[property="og:type"]', 'property', 'og:type', ogType)
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl)
    upsertMeta('meta[name="twitter:url"]', 'name', 'twitter:url', canonicalUrl)
    upsertMeta('meta[property="og:image"]', 'property', 'og:image', resolvedImage)
    upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', resolvedImage)
    if (imageAlt) {
      upsertMeta('meta[property="og:image:alt"]', 'property', 'og:image:alt', imageAlt)
      upsertMeta('meta[name="twitter:image:alt"]', 'name', 'twitter:image:alt', imageAlt)
    }
    upsertCanonical(canonicalUrl)
  }, [title, description, path, noindex, ogType, image, imageAlt])
}
