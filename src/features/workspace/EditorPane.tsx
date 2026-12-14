import { useEffect, useMemo, useRef, useState } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { html, htmlLanguage } from '@codemirror/lang-html'
import { css, cssLanguage } from '@codemirror/lang-css'
import { javascript, javascriptLanguage } from '@codemirror/lang-javascript'
import { json, jsonLanguage } from '@codemirror/lang-json'
import { oneDark } from '@codemirror/theme-one-dark'
import { lintGutter, linter, type Diagnostic } from '@codemirror/lint'
import { EditorView, keymap } from '@codemirror/view'
import type { Extension } from '@codemirror/state'
import {
  snippetCompletion,
  type CompletionContext,
  type CompletionSource,
} from '@codemirror/autocomplete'
import {
  abbreviationTracker,
  EmmetKnownSyntax,
} from '@emmetio/codemirror6-plugin'
import { Copy, FileCode2, Loader2, Wand2 } from 'lucide-react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { useTheme } from '../../hooks/useTheme'
import { copyText, formatBytes, mimeFromPath } from '../../lib/utils'
import { toast } from '../../components/ui/Toast'
import type { FileLanguage, ProjectFile } from './types'

interface EditorPaneProps {
  file: ProjectFile | null
  onChange: (value: string) => void
  onFormat: () => void
  formatting: boolean
  reveal?: { fileId: string; line: number; column?: number; key: number } | null
}

const languageLabels: Record<ProjectFile['language'], string> = {
  html: 'HTML',
  css: 'CSS',
  js: 'JavaScript',
  json: 'JSON',
  svg: 'SVG',
  image: 'Image',
  binary: 'Binary',
  text: 'Text',
}

const snippets: Record<'html' | 'css' | 'js', { label: string; detail: string; snippet: string }[]> = {
  html: [
    {
      label: 'script',
      detail: 'Script tag',
      snippet: '<script src="${}"></script>',
    },
    {
      label: 'link',
      detail: 'Stylesheet link',
      snippet: '<link rel="stylesheet" href="${}" />',
    },
    {
      label: 'img',
      detail: 'Image element',
      snippet: '<img src="${}" alt="${}" />',
    },
    {
      label: 'section',
      detail: 'Section element',
      snippet: '<section class="${}">\n  ${}\n</section>',
    },
  ],
  css: [
    {
      label: 'flex',
      detail: 'Centered flex container',
      snippet: 'display: flex;\n${}align-items: center;\njustify-content: center;',
    },
    {
      label: 'grid',
      detail: 'Responsive grid',
      snippet:
        'display: grid;\ngrid-template-columns: repeat(auto-fit, minmax(${}, 1fr));\ngap: 16px;',
    },
    {
      label: 'fontface',
      detail: 'Font-face rule',
      snippet:
        "@font-face {\n  font-family: '${}';\n  src: url('${}');\n  font-display: swap;\n}",
    },
  ],
  js: [
    {
      label: 'console.log',
      detail: 'Log a value',
      snippet: 'console.log(${})',
    },
    {
      label: 'querySelector',
      detail: 'Select an element',
      snippet: "document.querySelector('${}')",
    },
    {
      label: 'addEventListener',
      detail: 'Attach an event listener',
      snippet: "addEventListener('${}', function (event) {\n  ${}\n})",
    },
    {
      label: 'fetch',
      detail: 'Fetch a URL',
      snippet: "fetch('${}').then(function (response) { return response.json() })",
    },
    {
      label: 'setTimeout',
      detail: 'Run code later',
      snippet: 'setTimeout(function () {\n  ${}\n}, 0)',
    },
  ],
}

function snippetSource(language: keyof typeof snippets): CompletionSource {
  return (context: CompletionContext) => {
    const word = context.matchBefore(/[\w.-]*$/)
    if (!word || (word.from === word.to && !context.explicit)) return null
    return {
      from: word.from,
      options: snippets[language].map((item) =>
        snippetCompletion(item.snippet, {
          label: item.label,
          detail: item.detail,
          type: 'snippet',
          boost: -1,
        }),
      ),
    }
  }
}

function parserForLanguage(language: FileLanguage) {
  if (language === 'html' || language === 'svg') return htmlLanguage.parser
  if (language === 'css') return cssLanguage.parser
  if (language === 'js') return javascriptLanguage.parser
  if (language === 'json') return jsonLanguage.parser
  return null
}

function syntaxLinter(language: FileLanguage) {
  const parser = parserForLanguage(language)
  if (!parser) return null

  return linter(
    (view) => {
      const source = view.state.doc.toString()
      if (!source.trim()) return []
      const length = source.length
      const diagnostics: Diagnostic[] = []
      const seen = new Set<number>()

      try {
        const tree = parser.parse(source)
        tree.iterate({
          enter(node) {
            if (node.type.isError) {
              if (seen.has(node.from)) return false
              seen.add(node.from)
              const from = Math.max(0, Math.min(node.from, Math.max(0, length - 1)))
              const to = Math.min(Math.max(node.to, from + 1), length)
              if (to > from && diagnostics.length < 30) {
                diagnostics.push({
                  from,
                  to,
                  severity: 'error',
                  message: 'Syntax error',
                  source: 'Drp Compiler',
                })
              }
              return false
            }
            return undefined
          },
        })
      } catch {
        // The parser can throw on incomplete documents; linting is best-effort.
      }

      return diagnostics
    },
    { delay: 500 },
  )
}

function buildExtensions(language: FileLanguage | undefined, onFormat: () => void) {
  if (!language) return []
  const formatKeymap = keymap.of([
    {
      key: 'Shift-Alt-f',
      run: () => {
        onFormat()
        return true
      },
    },
  ])

  const languageExtensions: Extension[] = []
  if (language === 'html') {
    languageExtensions.push(
      html(),
      ...abbreviationTracker({ syntax: EmmetKnownSyntax.html }),
      htmlLanguage.data.of({ autocomplete: snippetSource('html') }),
    )
  } else if (language === 'svg') {
    languageExtensions.push(
      html(),
      ...abbreviationTracker({ syntax: EmmetKnownSyntax.html }),
      htmlLanguage.data.of({ autocomplete: snippetSource('html') }),
    )
  } else if (language === 'css') {
    languageExtensions.push(
      css(),
      ...abbreviationTracker({ syntax: EmmetKnownSyntax.css }),
      cssLanguage.data.of({ autocomplete: snippetSource('css') }),
    )
  } else if (language === 'js') {
    languageExtensions.push(
      javascript(),
      javascriptLanguage.data.of({ autocomplete: snippetSource('js') }),
    )
  } else if (language === 'json') {
    languageExtensions.push(json())
  }

  const lint = syntaxLinter(language)
  const lintExtensions: Extension[] = lint ? [lintGutter(), lint] : []

  return [...languageExtensions, formatKeymap, ...lintExtensions]
}

function dataUrlToBlob(dataUrl: string) {
  const comma = dataUrl.indexOf(',')
  if (comma < 0) return null
  const header = dataUrl.slice(0, comma)
  const body = dataUrl.slice(comma + 1)
  const mimeMatch = /data:([^;,]+)/.exec(header)
  const mime = mimeMatch?.[1] || 'application/octet-stream'

  if (/;base64/i.test(header)) {
    const binary = atob(body)
    const bytes = new Uint8Array(binary.length)
    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index)
    }
    return new Blob([bytes], { type: mime })
  }
  return new Blob([decodeURIComponent(body)], { type: mime })
}

function MediaPreview({ file }: { file: ProjectFile }) {
  const [url, setUrl] = useState<string | null>(null)
  const mime = mimeFromPath(file.path)
  const fontFamily = useMemo(
    () => `drp-preview-${file.id.replace(/[^a-zA-Z0-9]/g, '')}`,
    [file.id],
  )

  useEffect(() => {
    if (!file.content.startsWith('data:')) {
      setUrl(null)
      return
    }
    let objectUrl = ''
    try {
      const blob = dataUrlToBlob(file.content)
      if (blob) {
        objectUrl = URL.createObjectURL(blob)
        setUrl(objectUrl)
        return () => URL.revokeObjectURL(objectUrl)
      }
    } catch {
      // Fall through to the unsupported preview.
    }
    setUrl(null)
    return undefined
  }, [file.content])

  if (!url) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center">
        <FileCode2 className="h-8 w-8 text-slate-300 dark:text-slate-600" />
        <p className="mt-3 text-sm font-semibold text-slate-600 dark:text-slate-300">
          No preview available
        </p>
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-400">
          Upload this asset from the file explorer to preview it here.
        </p>
      </div>
    )
  }

  if (mime.startsWith('image/')) {
    return (
      <div className="preview-grid flex min-h-0 flex-1 items-center justify-center overflow-auto p-8">
        <img
          src={url}
          alt={file.path}
          className="max-h-full max-w-full rounded-xl bg-white object-contain shadow-xl"
        />
      </div>
    )
  }

  if (mime.startsWith('audio/')) {
    return (
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 p-8">
        <audio controls src={url} className="w-full max-w-md" />
      </div>
    )
  }

  if (mime.startsWith('video/')) {
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto p-8">
        <video controls src={url} className="max-h-full max-w-full rounded-xl bg-black shadow-xl" />
      </div>
    )
  }

  if (mime === 'application/pdf') {
    return (
      <div className="min-h-0 flex-1">
        <iframe title={file.path} src={url} className="h-full w-full border-0" />
      </div>
    )
  }

  if (mime.startsWith('font/')) {
    return (
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 p-8">
        <style>{`@font-face{font-family:'${fontFamily}';src:url('${url}');font-display:swap;}`}</style>
        <p style={{ fontFamily }} className="text-5xl text-slate-900 dark:text-white">
          Aa Bb Cc 123
        </p>
        <p className="text-xs text-slate-400">Font preview</p>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col items-center justify-center p-8 text-center">
      <FileCode2 className="h-8 w-8 text-slate-300 dark:text-slate-600" />
      <p className="mt-3 text-sm font-semibold text-slate-600 dark:text-slate-300">
        Binary asset
      </p>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-400">
        {file.path} is stored as a data URL and can be referenced from HTML or CSS.
      </p>
    </div>
  )
}

export function EditorPane({
  file,
  onChange,
  onFormat,
  formatting,
  reveal,
}: EditorPaneProps) {
  const { theme } = useTheme()
  const viewRef = useRef<EditorView | null>(null)
  const onFormatRef = useRef(onFormat)
  const [viewReady, setViewReady] = useState(false)
  onFormatRef.current = onFormat

  const language = file?.language
  const extensions = useMemo(
    () => buildExtensions(language, () => onFormatRef.current()),
    [language],
  )

  const canFormat = Boolean(
    file && ['html', 'css', 'js', 'json', 'svg'].includes(file.language),
  )

  const fileContent = file?.content
  const bytes = useMemo(
    () => (fileContent ? new TextEncoder().encode(fileContent).length : 0),
    [fileContent],
  )

  const fileId = file?.id

  useEffect(() => {
    if (!reveal || !fileId || reveal.fileId !== fileId) return
    const view = viewRef.current
    if (!view) return
    const timer = window.setTimeout(() => {
      const lineNumber = Math.min(
        Math.max(1, Math.floor(reveal.line || 1)),
        view.state.doc.lines,
      )
      const line = view.state.doc.line(lineNumber)
      const column = Math.min(Math.max(0, (reveal.column ?? 1) - 1), line.length)
      const position = line.from + column
      view.dispatch({
        selection: { anchor: position },
        effects: EditorView.scrollIntoView(position, { y: 'center' }),
      })
      view.focus()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [reveal, fileId, viewReady])

  if (!file) {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-white p-8 text-center dark:bg-[#0b1020]">
        <FileCode2 className="h-8 w-8 text-slate-300 dark:text-slate-600" />
        <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
          No file selected
        </p>
        <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-400">
          Create or select a file in the explorer to start editing.
        </p>
      </div>
    )
  }

  if (
    (file.language === 'image' || file.language === 'binary') &&
    file.content.startsWith('data:')
  ) {
    return (
      <div className="flex h-full flex-col bg-white dark:bg-[#0b1020]">
        <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-slate-200 px-3 dark:border-white/10">
          <div className="flex min-w-0 items-center gap-2">
            <FileCode2 className="h-4 w-4 shrink-0 text-emerald-500" />
            <span className="truncate font-mono text-xs text-slate-600 dark:text-slate-300">
              {file.path}
            </span>
            <Badge>{languageLabels[file.language]}</Badge>
          </div>
        </div>
        <MediaPreview file={file} />
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-white dark:bg-[#0b1020]">
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-slate-200 px-3 dark:border-white/10">
        <div className="flex min-w-0 items-center gap-2">
          <FileCode2 className="h-4 w-4 shrink-0 text-cyan-500" />
          <span className="truncate font-mono text-xs text-slate-600 dark:text-slate-300">
            {file.path}
          </span>
          <Badge>{languageLabels[file.language]}</Badge>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 rounded-lg"
            onClick={() => {
              void copyText(file.content)
              toast({ title: 'File copied', variant: 'success' })
            }}
            aria-label="Copy file content"
            title="Copy file"
          >
            <Copy className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 gap-1.5 rounded-lg px-2 text-[11px]"
            onClick={onFormat}
            disabled={!canFormat || formatting}
            title={
              canFormat
                ? 'Format with Prettier (Shift+Alt+F)'
                : 'Formatting is not available for this file'
            }
          >
            {formatting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Wand2 className="h-3.5 w-3.5" />
            )}
            Format
          </Button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-hidden">
        <CodeMirror
          value={file.content}
          height="100%"
          theme={theme === 'dark' ? oneDark : 'light'}
          extensions={extensions}
          onChange={onChange}
          onCreateEditor={(view) => {
            viewRef.current = view
            setViewReady(true)
          }}
          basicSetup={{
            lineNumbers: true,
            foldGutter: true,
            highlightActiveLine: true,
            highlightActiveLineGutter: true,
            autocompletion: true,
            bracketMatching: true,
            closeBrackets: true,
            highlightSelectionMatches: true,
            searchKeymap: true,
          }}
          className="h-full text-sm"
        />
      </div>

      <div className="flex h-7 shrink-0 items-center justify-between border-t border-slate-200 px-3 text-[10px] text-slate-400 dark:border-white/10 dark:text-slate-500">
        <span>{file.content.split('\n').length} lines</span>
        <span>{formatBytes(bytes)}</span>
      </div>
    </div>
  )
}
