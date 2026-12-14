import { formatCode } from './format'

const EVENT_ATTRIBUTES = [
  'onclick',
  'ondblclick',
  'onmouseover',
  'onmouseout',
  'onmousedown',
  'onmouseup',
  'onchange',
  'oninput',
  'onsubmit',
  'onkeydown',
  'onkeyup',
  'onfocus',
  'onblur',
]

function formatCssRule(selector: string, style: string) {
  const declarations = style
    .split(';')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `  ${line};`)
    .join('\n')
  return `${selector} {\n${declarations}\n}`
}

export function extractFromPastedHtml(source: string) {
  const parser = new DOMParser()
  const doc = parser.parseFromString(source, 'text/html')
  const cssParts: string[] = []
  const jsParts: string[] = []

  const title = doc.querySelector('title')?.textContent?.trim() || 'Drp Compiler project'
  doc.querySelector('title')?.remove()

  doc.querySelectorAll('style').forEach((style) => {
    const css = style.textContent?.trim()
    if (css) cssParts.push(css)
    style.remove()
  })

  doc.querySelectorAll('script').forEach((script) => {
    if (script.hasAttribute('src')) return
    const js = script.textContent?.trim()
    if (js) jsParts.push(js)
    script.remove()
  })

  let styleIndex = 0
  doc.body.querySelectorAll('[style]').forEach((element) => {
    const style = element.getAttribute('style')?.trim()
    if (!style) return
    const className = `drp-style-${styleIndex + 1}`
    styleIndex += 1
    element.classList.add(className)
    cssParts.push(formatCssRule(`.${className}`, style))
    element.removeAttribute('style')
  })

  let eventIndex = 0
  doc.body.querySelectorAll('*').forEach((element) => {
    for (const attribute of EVENT_ATTRIBUTES) {
      const handler = element.getAttribute(attribute)
      if (!handler) continue
      const className = `drp-event-${eventIndex + 1}`
      eventIndex += 1
      element.classList.add(className)
      const eventName = attribute.slice(2)
      jsParts.push(
        `document.querySelector('.${className}')?.addEventListener('${eventName}', function (event) {\n  ${handler}\n});`,
      )
      element.removeAttribute(attribute)
    }
  })

  const headContent = (doc.head?.innerHTML || '')
    .replace(/<meta[^>]+charset[^>]*>/gi, '')
    .replace(/<meta[^>]+name=["']viewport["'][^>]*>/gi, '')
    .trim()

  const css = cssParts.filter(Boolean).join('\n\n')
  const js = jsParts.filter(Boolean).join('\n\n')
  const bodyContent = doc.body.innerHTML.trim()

  const styleLink =
    css && !/<link[^>]+href=["']style\.css["']/i.test(source)
      ? '\n    <link rel="stylesheet" href="style.css" />'
      : ''
  const scriptTag =
    js && !/<script[^>]+src=["']script\.js["']/i.test(source)
      ? '\n    <script src="script.js"></script>'
      : ''

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>${styleLink}
    ${headContent}
  </head>
  <body>
    ${bodyContent}${scriptTag}
  </body>
</html>`

  return { html, css, js }
}

export async function pasteToCode(source: string) {
  const extracted = extractFromPastedHtml(source)
  const [html, css, js] = await Promise.all([
    formatCode(extracted.html, 'html'),
    formatCode(extracted.css, 'css'),
    formatCode(extracted.js, 'js'),
  ])
  return { html, css, js }
}
