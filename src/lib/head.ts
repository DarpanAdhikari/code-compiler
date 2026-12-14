import {
  AUTHOR_NAME,
  GITHUB_URL,
  OG_IMAGE,
  ROUTES,
  SEO,
  SITE_NAME,
  SITE_URL,
  type SeoKey,
} from '../content/seo'
import { escapeAttr, escapeHtml } from './utils'

function pageUrl(page: SeoKey) {
  const entry = SEO[page]
  return `${SITE_URL}${entry.path === '/' ? '/' : entry.path}`
}

export function buildHeadTags(page: SeoKey) {
  const entry = SEO[page]
  const url = pageUrl(page)
  const robots = entry.noindex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'

  const tags = [
    `<title>${escapeHtml(entry.title)}</title>`,
    `<meta name="description" content="${escapeAttr(entry.description)}" />`,
    `<meta name="keywords" content="${escapeAttr(entry.keywords)}" />`,
    `<meta name="author" content="${escapeAttr(AUTHOR_NAME)}" />`,
    `<meta name="robots" content="${robots}" />`,
    `<meta name="application-name" content="${escapeAttr(SITE_NAME)}" />`,
    `<meta name="theme-color" content="#070b16" />`,
    `<link rel="canonical" href="${escapeAttr(url)}" />`,
    `<link rel="alternate" hreflang="en" href="${escapeAttr(url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${escapeAttr(SITE_NAME)}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:title" content="${escapeAttr(entry.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(entry.description)}" />`,
    `<meta property="og:url" content="${escapeAttr(url)}" />`,
    `<meta property="og:image" content="${escapeAttr(OG_IMAGE)}" />`,
    `<meta property="og:image:type" content="image/png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${escapeAttr('Drp Compiler online code compiler workspace')}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeAttr(entry.title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(entry.description)}" />`,
    `<meta name="twitter:image" content="${escapeAttr(OG_IMAGE)}" />`,
    `<meta name="twitter:image:alt" content="${escapeAttr('Drp Compiler online code compiler workspace')}" />`,
    `<meta name="twitter:url" content="${escapeAttr(url)}" />`,
    `<link rel="me" href="${escapeAttr(GITHUB_URL)}" />`,
  ]

  entry.jsonLd.forEach((jsonLd, index) => {
    const json = JSON.stringify(jsonLd).replace(/</g, '\\u003c')
    tags.push(
      `<script type="application/ld+json" data-drp-seo="${entry.key}-${index}">${json}</script>`,
    )
  })

  return tags.join('\n    ')
}

export function buildSitemap() {
  const lastmod = new Date().toISOString().slice(0, 10)
  const priorities: Record<string, string> = {
    home: '1.0',
    app: '0.9',
    features: '0.8',
    templates: '0.8',
    faq: '0.7',
    docs: '0.7',
  }

  const urls = ROUTES.map((entry) => {
    const loc = `${SITE_URL}${entry.path === '/' ? '/' : entry.path}`
    return [
      '  <url>',
      `    <loc>${escapeHtml(loc)}</loc>`,
      `    <lastmod>${lastmod}</lastmod>`,
      '    <changefreq>weekly</changefreq>',
      `    <priority>${priorities[entry.key] ?? '0.6'}</priority>`,
      '  </url>',
    ].join('\n')
  }).join('\n')

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urls,
    '</urlset>',
    '',
  ].join('\n')
}

export function buildRobots() {
  return ['User-agent: *', 'Allow: /', '', `Sitemap: ${SITE_URL}/sitemap.xml`, ''].join(
    '\n',
  )
}
