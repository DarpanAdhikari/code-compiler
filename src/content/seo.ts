export const SITE_URL = 'https://compiler.darpanadhikari.com.np'
export const SITE_NAME = 'Drp Compiler'
export const AUTHOR_NAME = 'Darpan Adhikari'
export const AUTHOR_URL = 'https://darpanadhikari.com.np'
export const GITHUB_URL = 'https://github.com/DarpanAdhikari/code-compiler'
export const OG_IMAGE = `${SITE_URL}/og-image.png`

export type SeoKey = 'home'

export interface SeoEntry {
  key: SeoKey
  path: string
  title: string
  description: string
  keywords: string
  noindex?: boolean
  jsonLd: Record<string, unknown>[]
}

const softwareApplication = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: SITE_NAME,
  description:
    'A free online HTML, CSS and JavaScript compiler with live preview, console, network inspector, multi-file projects, templates and zip export.',
  url: SITE_URL,
  image: OG_IMAGE,
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Any',
  browserRequirements: 'Requires a modern web browser with JavaScript enabled.',
  isAccessibleForFree: true,
  softwareVersion: '1.0.0',
  author: {
    '@type': 'Person',
    name: AUTHOR_NAME,
    url: AUTHOR_URL,
  },
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
  featureList: [
    'CodeMirror code editor',
    'Multi-file project explorer',
    'Live HTML, CSS and JavaScript preview',
    'Console with filters and error capture',
    'Network inspector for fetch and XHR requests',
    'Responsive device preview',
    'Paste2Code HTML/CSS/JS extraction',
    'Project templates',
    'Zip import and export',
    'Local autosave',
    'Keyboard shortcuts',
  ],
}

const website = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  url: SITE_URL,
  description:
    'Drp Compiler is a free online HTML, CSS and JavaScript compiler with a live preview, console, network inspector and multi-file workspace.',
  inLanguage: 'en',
  publisher: {
    '@type': 'Person',
    name: AUTHOR_NAME,
    url: AUTHOR_URL,
  },
}

const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: AUTHOR_NAME,
  url: AUTHOR_URL,
  sameAs: [GITHUB_URL, AUTHOR_URL],
  jobTitle: 'Software Developer',
  knowsAbout: ['Web development', 'JavaScript', 'Python', 'App development'],
}

function breadcrumb(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path === '/' ? '/' : item.path}`,
    })),
  }
}

export const SEO: Record<SeoKey, SeoEntry> = {
  home: {
    key: 'home',
    path: '/',
    title: 'Drp Compiler | Online HTML, CSS & JavaScript Compiler',
    description:
      'Compile HTML, CSS and JavaScript online with Drp Compiler. Live preview, console, network inspector, multi-file projects, responsive testing, templates and zip export. Free and fast.',
    keywords:
      'online code compiler, HTML compiler, CSS compiler, JavaScript compiler, frontend playground, live code editor, network inspector, code runner, Drp Compiler',
    jsonLd: [softwareApplication, website, person, breadcrumb([{ name: 'Home', path: '/' }])],
  },
}

export const ROUTES = Object.values(SEO)
