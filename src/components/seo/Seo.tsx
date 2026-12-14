import { useEffect } from 'react'
import {
  AUTHOR_NAME,
  GITHUB_URL,
  OG_IMAGE,
  SEO,
  SITE_NAME,
  SITE_URL,
  type SeoKey,
} from '../../content/seo'

function upsertMeta(attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`,
  )
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

function upsertLink(rel: string, href: string) {
  let element = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`)
  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', rel)
    document.head.appendChild(element)
  }
  element.setAttribute('href', href)
}

function upsertJsonLd(page: SeoKey, items: Record<string, unknown>[]) {
  document.head
    .querySelectorAll('script[data-drp-seo]')
    .forEach((element) => element.remove())

  items.forEach((item, index) => {
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.dataset.drpSeo = `${page}-${index}`
    script.textContent = JSON.stringify(item)
    document.head.appendChild(script)
  })
}

export function Seo({ page }: { page: SeoKey }) {
  useEffect(() => {
    const entry = SEO[page]
    const url = `${SITE_URL}${entry.path === '/' ? '/' : entry.path}`
    const robots = entry.noindex
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'

    document.title = entry.title
    upsertMeta('name', 'description', entry.description)
    upsertMeta('name', 'keywords', entry.keywords)
    upsertMeta('name', 'author', AUTHOR_NAME)
    upsertMeta('name', 'robots', robots)
    upsertMeta('name', 'application-name', SITE_NAME)
    upsertMeta('property', 'og:type', 'website')
    upsertMeta('property', 'og:site_name', SITE_NAME)
    upsertMeta('property', 'og:locale', 'en_US')
    upsertMeta('property', 'og:title', entry.title)
    upsertMeta('property', 'og:description', entry.description)
    upsertMeta('property', 'og:url', url)
    upsertMeta('property', 'og:image', OG_IMAGE)
    upsertMeta('property', 'og:image:type', 'image/png')
    upsertMeta('property', 'og:image:width', '1200')
    upsertMeta('property', 'og:image:height', '630')
    upsertMeta('property', 'og:image:alt', 'Drp Compiler online code compiler workspace')
    upsertMeta('name', 'twitter:card', 'summary_large_image')
    upsertMeta('name', 'twitter:title', entry.title)
    upsertMeta('name', 'twitter:description', entry.description)
    upsertMeta('name', 'twitter:image', OG_IMAGE)
    upsertMeta('name', 'twitter:image:alt', 'Drp Compiler online code compiler workspace')
    upsertMeta('name', 'twitter:url', url)
    upsertLink('canonical', url)
    upsertLink('me', GITHUB_URL)
    upsertJsonLd(page, entry.jsonLd)
  }, [page])

  return null
}
