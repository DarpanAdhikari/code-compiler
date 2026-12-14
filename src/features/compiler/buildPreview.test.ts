import { describe, expect, it } from 'vitest'
import { createFile } from '../workspace/files'
import { buildPreviewHtml, buildStandaloneHtml } from './buildPreview'

function projectFiles() {
  return [
    createFile(
      'index.html',
      '<!DOCTYPE html><html><head><link rel="stylesheet" href="style.css" /></head><body><h1>Hello</h1><script src="script.js"></script></body></html>',
    ),
    createFile('style.css', 'h1 { color: red; }'),
    createFile('script.js', "console.log('ready')"),
    createFile('assets/logo.svg', '<svg xmlns="http://www.w3.org/2000/svg"></svg>'),
  ]
}

describe('buildPreviewHtml', () => {
  it('inlines referenced CSS and JavaScript and adds the console runtime', () => {
    const html = buildPreviewHtml(projectFiles())

    expect(html).toContain('<style data-drp-file="style.css">h1 { color: red; }</style>')
    expect(html).toContain('data-drp-file="script.js"')
    expect(html).toContain("console.log('ready')")
    expect(html).toContain('data-drp-runtime="true"')
    expect(html).toContain('parent.postMessage')
    expect(html).toContain('sendNetwork')
    expect(html).toContain('window.fetch')
    expect(html).toContain('XMLHttpRequest')
  })

  it('inlines SVG assets as data URLs', () => {
    const files = projectFiles()
    files[0] = createFile(
      'index.html',
      '<html><body><img src="assets/logo.svg" alt="logo" /></body></html>',
    )
    const html = buildPreviewHtml(files)
    expect(html).toContain('src="data:image/svg+xml;charset=utf-8,')
  })

  it('can omit the console runtime for standalone exports', () => {
    const html = buildStandaloneHtml(projectFiles())
    expect(html).not.toContain('data-drp-runtime="true"')
    expect(html).toContain('<style data-drp-file="style.css">')
  })

  it('returns a helpful page when no HTML file exists', () => {
    const html = buildPreviewHtml([createFile('style.css', 'body{}')])
    expect(html).toContain('No HTML file yet')
  })

  it('adds source URLs to inlined scripts and inlines binary font data URLs', () => {
    const html = buildPreviewHtml([
      createFile(
        'index.html',
        '<!DOCTYPE html><html><head><link rel="stylesheet" href="style.css" /></head><body><script src="script.js"></script></body></html>',
      ),
      createFile('style.css', '@font-face { font-family: Demo; src: url("font.woff2"); }'),
      createFile('font.woff2', 'data:font/woff2;base64,AAAA'),
      createFile('script.js', "console.log('ready')"),
    ])

    expect(html).toContain('data:font/woff2;base64,AAAA')
    expect(html).toContain('//# sourceURL=drp/script.js')
  })
})
