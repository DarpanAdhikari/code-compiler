import { describe, expect, it } from 'vitest'
import { extractFromPastedHtml } from './pasteToCode'

describe('extractFromPastedHtml', () => {
  it('extracts styles and scripts into separate files', () => {
    const result = extractFromPastedHtml(`
      <section class="card">
        <h2>Hello</h2>
        <button onclick="console.log('clicked')">Click</button>
      </section>
      <style>.card { padding: 24px; }</style>
      <script>console.log('loaded')</script>
    `)

    expect(result.html).toContain('class="card"')
    expect(result.html).toContain('href="style.css"')
    expect(result.html).toContain('src="script.js"')
    expect(result.css).toContain('.card {')
    expect(result.js).toContain("console.log('loaded')")
    expect(result.js).toContain("addEventListener('click'")
    expect(result.html).toContain('drp-event-1')
  })

  it('converts inline styles into generated CSS classes', () => {
    const result = extractFromPastedHtml(
      '<div style="color: red; font-weight: 700;">Hello</div>',
    )

    expect(result.html).toContain('drp-style-1')
    expect(result.html).not.toContain('style="color: red')
    expect(result.css).toContain('.drp-style-1 {')
    expect(result.css).toContain('color: red;')
  })
})
