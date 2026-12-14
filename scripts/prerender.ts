import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { render } from '../src/entry-server'
import { ROUTES, SEO, type SeoKey } from '../src/content/seo'
import { buildHeadTags, buildRobots, buildSitemap } from '../src/lib/head'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = resolve(root, 'dist')

function stripDefaultHead(html: string) {
  return html
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name="description"[^>]*>/gi, '')
    .replace(/<meta\s+name="keywords"[^>]*>/gi, '')
    .replace(/<meta\s+name="author"[^>]*>/gi, '')
    .replace(/<meta\s+name="robots"[^>]*>/gi, '')
    .replace(/<meta\s+name="application-name"[^>]*>/gi, '')
    .replace(/<meta\s+name="theme-color"[^>]*>/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*>/gi, '')
    .replace(/<link\s+rel="me"[^>]*>/gi, '')
    .replace(/<meta\s+property="og:[^"]*"[^>]*>/gi, '')
    .replace(/<meta\s+name="twitter:[^"]*"[^>]*>/gi, '')
}

function buildPage(template: string, page: SeoKey) {
  const head = buildHeadTags(page)
  const body = render(SEO[page].path)
  return stripDefaultHead(template)
    .replace('</head>', `    ${head}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
}

const template = await readFile(resolve(dist, 'index.html'), 'utf8')

for (const entry of ROUTES) {
  const outputPath = resolve(dist, 'index.html')
  await mkdir(dirname(outputPath), { recursive: true })
  await writeFile(outputPath, buildPage(template, entry.key), 'utf8')
  console.log(`prerendered ${entry.path}`)
}

// Keep the old /app bookmark working with the same workspace shell.
const workspaceHtml = buildPage(template, 'home')
await mkdir(resolve(dist, 'app'), { recursive: true })
await writeFile(resolve(dist, 'app', 'index.html'), workspaceHtml, 'utf8')
console.log('prerendered /app alias')

// Unknown paths are redirected to the workspace instead of showing a
// separate marketing-style 404 page.
const redirect = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Drp Compiler</title>
    <meta name="robots" content="noindex" />
    <meta http-equiv="refresh" content="0; url=/" />
    <script>window.location.replace('/')</script>
  </head>
  <body>
    <p>Redirecting to <a href="/">Drp Compiler</a>…</p>
  </body>
</html>
`
await writeFile(resolve(dist, '404.html'), redirect, 'utf8')
await writeFile(resolve(dist, 'sitemap.xml'), buildSitemap(), 'utf8')
await writeFile(resolve(dist, 'robots.txt'), buildRobots(), 'utf8')

console.log('prerendered 404 redirect, sitemap.xml and robots.txt')
