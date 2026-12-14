import { escapeAttr, resolveProjectPath } from '../../lib/utils'
import type { ProjectFile } from '../workspace/types'
import runtimeSource from './preview-runtime.js?raw'

interface PreviewOptions {
  includeRuntime?: boolean
}

const RUNTIME_SCRIPT = `<script data-drp-runtime="true">
${escapeScript(runtimeSource)}
</script>`

function escapeScript(code: string) {
  return code.replace(/<\/script/gi, '<\\/script')
}

function withSourceUrl(code: string, path: string) {
  return `${code}\n//# sourceURL=drp/${encodeURIComponent(path)}`
}

function toDataUrl(file: ProjectFile) {
  if (file.content.startsWith('data:')) return file.content
  if (file.language === 'svg') {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(file.content)}`
  }
  return null
}

function injectIntoHead(html: string, snippet: string) {
  if (/<head[^>]*>/i.test(html)) {
    return html.replace(/<head[^>]*>/i, (match) => `${match}\n${snippet}`)
  }
  if (/<html[^>]*>/i.test(html)) {
    return html.replace(/<html[^>]*>/i, (match) => `${match}\n<head>${snippet}</head>`)
  }
  return `<head>${snippet}</head>\n${html}`
}

function injectBeforeBodyClose(html: string, snippet: string) {
  if (/<\/body>/i.test(html)) {
    return html.replace(/<\/body>/i, `${snippet}\n</body>`)
  }
  return `${html}\n${snippet}`
}

function inlineCssAssets(css: string, filesByPath: Map<string, ProjectFile>, fromPath: string) {
  return css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (match, quote, reference) => {
    const path = resolveProjectPath(reference, fromPath)
    const file = filesByPath.get(path)
    if (!file) return match
    const dataUrl = toDataUrl(file)
    return dataUrl ? `url("${dataUrl}")` : match
  })
}

export function buildPreviewHtml(files: ProjectFile[], options: PreviewOptions = {}) {
  const includeRuntime = options.includeRuntime !== false
  const filesByPath = new Map(files.map((file) => [file.path, file]))
  const htmlFile =
    filesByPath.get('index.html') ?? files.find((file) => file.language === 'html')

  if (!htmlFile) {
    return `<!DOCTYPE html><html><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#070b16;color:#94a3b8;font-family:system-ui,sans-serif}main{text-align:center;padding:32px}strong{display:block;margin-bottom:8px;color:#f8fafc;font-size:20px}</style></head><body><main><strong>No HTML file yet</strong><p>Create an index.html file to see the preview.</p></main></body></html>`
  }

  const htmlPath = htmlFile.path
  const referenced = new Set<string>()
  let html = htmlFile.content

  html = html.replace(
    /<link\b([^>]*?)href=["']([^"']+)["']([^>]*?)>/gi,
    (match, ...args) => {
      const reference = args[1]
      const path = resolveProjectPath(reference, htmlPath)
      const file = filesByPath.get(path)
      if (!file || file.language !== 'css') return match
      referenced.add(path)
      const css = inlineCssAssets(file.content, filesByPath, path)
      return `<style data-drp-file="${escapeAttr(path)}">${css}</style>`
    },
  )

  html = html.replace(
    /<script\b([^>]*?)src=["']([^"']+)["']([^>]*?)>\s*<\/script>/gi,
    (match, before, reference, after) => {
      const path = resolveProjectPath(reference, htmlPath)
      const file = filesByPath.get(path)
      if (!file || file.language !== 'js') return match
      referenced.add(path)
      const attributes = `${before}${after}`
        .replace(/\s*src=["'][^"']*["']/gi, '')
        .replace(/\s*type=["']module["']/gi, '')
      return `<script${attributes} data-drp-file="${escapeAttr(path)}">${escapeScript(
        withSourceUrl(file.content, path),
      )}</script>`
    },
  )

  html = html.replace(
    /\b(src|href)=["']([^"']+)["']/gi,
    (match, attribute, reference) => {
      const path = resolveProjectPath(reference, htmlPath)
      const file = filesByPath.get(path)
      if (!file) return match
      const dataUrl = toDataUrl(file)
      return dataUrl ? `${attribute}="${dataUrl}"` : match
    },
  )

  const unreferencedCss = files
    .filter((file) => file.language === 'css' && !referenced.has(file.path))
    .map((file) => {
      const css = inlineCssAssets(file.content, filesByPath, file.path)
      return `<style data-drp-file="${escapeAttr(file.path)}">${css}</style>`
    })
    .join('\n')

  const unreferencedJs = files
    .filter((file) => file.language === 'js' && !referenced.has(file.path))
    .map(
      (file) =>
        `<script data-drp-file="${escapeAttr(file.path)}">${escapeScript(
          withSourceUrl(file.content, file.path),
        )}</script>`,
    )
    .join('\n')

  if (!/<meta\b[^>]*name=["']viewport["']/i.test(html)) {
    html = injectIntoHead(
      html,
      '<meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    )
  }

  if (unreferencedCss) {
    html = injectIntoHead(html, unreferencedCss)
  }

  if (includeRuntime) {
    html = injectIntoHead(html, RUNTIME_SCRIPT)
  }

  if (unreferencedJs) {
    html = injectBeforeBodyClose(html, unreferencedJs)
  }

  if (!/<!doctype/i.test(html)) {
    html = `<!DOCTYPE html>\n${html}`
  }

  return html
}

export function buildStandaloneHtml(files: ProjectFile[]) {
  return buildPreviewHtml(files, { includeRuntime: false })
}
