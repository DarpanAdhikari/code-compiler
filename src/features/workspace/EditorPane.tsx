import { useMemo } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { html } from '@codemirror/lang-html'
import { css } from '@codemirror/lang-css'
import { javascript } from '@codemirror/lang-javascript'
import { json } from '@codemirror/lang-json'
import { oneDark } from '@codemirror/theme-one-dark'
import { Copy, FileCode2, Loader2, Wand2 } from 'lucide-react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { useTheme } from '../../hooks/useTheme'
import { copyText, formatBytes } from '../../lib/utils'
import { toast } from '../../components/ui/Toast'
import type { ProjectFile } from './types'

interface EditorPaneProps {
  file: ProjectFile | null
  onChange: (value: string) => void
  onFormat: () => void
  formatting: boolean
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

export function EditorPane({ file, onChange, onFormat, formatting }: EditorPaneProps) {
  const { theme } = useTheme()

  const extensions = useMemo(() => {
    if (!file) return []
    switch (file.language) {
      case 'html':
        return [html()]
      case 'css':
        return [css()]
      case 'js':
        return [javascript()]
      case 'json':
        return [json()]
      case 'svg':
        return [html()]
      default:
        return []
    }
  }, [file])

  const canFormat = Boolean(
    file && ['html', 'css', 'js', 'json', 'svg'].includes(file.language),
  )

  const bytes = useMemo(
    () => (file ? new TextEncoder().encode(file.content).length : 0),
    [file],
  )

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

  if (file.language === 'image' && file.content.startsWith('data:')) {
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
        <div className="preview-grid flex min-h-0 flex-1 items-center justify-center overflow-auto p-8">
          <img
            src={file.content}
            alt={file.path}
            className="max-h-full max-w-full rounded-xl bg-white object-contain shadow-xl"
          />
        </div>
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
            title={canFormat ? 'Format with Prettier' : 'Formatting is not available for this file'}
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
