import { useState } from 'react'
import { Code2, Loader2, Sparkles, Wand2 } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { cn } from '../../lib/utils'
import { pasteToCode } from '../compiler/pasteToCode'

export interface Paste2CodeResult {
  html: string
  css: string
  js: string
}

const example = `<section class="promo">
  <span class="promo-badge">New</span>
  <h2>Build your next idea faster.</h2>
  <p>Paste a component, convert it into files and keep editing.</p>
  <button onclick="alert('Hello from Paste2Code!')">Try it</button>
</section>

<style>
  .promo {
    padding: 40px;
    border-radius: 24px;
    font-family: Inter, system-ui, sans-serif;
    background: linear-gradient(135deg, #0f172a, #1e293b);
    color: #f8fafc;
  }
  .promo-badge {
    color: #22d3ee;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }
  .promo button {
    padding: 10px 16px;
    border: 0;
    border-radius: 999px;
    background: #22d3ee;
    font-weight: 700;
  }
</style>`

export function Paste2CodeDialog({
  open,
  onOpenChange,
  onApply,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onApply: (result: Paste2CodeResult, mode: 'replace' | 'add') => void
}) {
  const [source, setSource] = useState('')
  const [mode, setMode] = useState<'replace' | 'add'>('replace')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const convert = async () => {
    if (!source.trim()) {
      setError('Paste an HTML component first.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const result = await pasteToCode(source)
      onApply(result, mode)
      setSource('')
      onOpenChange(false)
    } catch {
      setError('That component could not be converted. Check the markup and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Paste2Code"
      description="Turn a pasted HTML component into clean HTML, CSS and JavaScript files."
      className="max-w-3xl"
      footer={
        <>
          <Button
            variant="secondary"
            size="md"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button size="md" onClick={() => void convert()} disabled={loading}>
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Wand2 className="h-4 w-4" />
            )}
            {loading ? 'Converting...' : 'Convert to project'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
              How should it be added?
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Replace the current files or add converted files alongside them.
            </p>
          </div>
          <div className="flex gap-1">
            {(
              [
                ['replace', 'Replace project'],
                ['add', 'Add to project'],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setMode(value)}
                className={cn(
                  'rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition',
                  mode === value
                    ? 'bg-cyan-400/15 text-cyan-700 dark:text-cyan-300'
                    : 'text-slate-500 hover:bg-white hover:text-slate-800 dark:hover:bg-white/10 dark:hover:text-slate-200',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="paste2code-source"
              className="text-xs font-bold text-slate-600 dark:text-slate-300"
            >
              HTML component
            </label>
            <button
              type="button"
              onClick={() => {
                setSource(example)
                setError('')
              }}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-600 hover:text-cyan-500 dark:text-cyan-400"
            >
              <Sparkles className="h-3 w-3" />
              Load example
            </button>
          </div>
          <textarea
            id="paste2code-source"
            value={source}
            onChange={(event) => {
              setSource(event.target.value)
              setError('')
            }}
            spellCheck={false}
            rows={11}
            placeholder={'<section class="card">\n  <h2>Hello</h2>\n</section>\n\n<style>\n  .card { padding: 24px; }\n</style>'}
            className="scrollbar-thin mt-2 w-full resize-y rounded-xl border border-slate-200 bg-white p-3 font-mono text-xs leading-relaxed text-slate-800 outline-none placeholder:text-slate-400 focus:border-cyan-400 dark:border-white/10 dark:bg-[#0b1020] dark:text-slate-200 dark:placeholder:text-slate-600"
          />
        </div>

        {error ? (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-200">
            {error}
          </p>
        ) : null}

        <div className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
          <Code2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-500" />
          <span>
            Inline styles become CSS classes and common inline event handlers
            move into <span className="font-mono">script.js</span>. External
            libraries and scripts are preserved as-is.
          </span>
        </div>
      </div>
    </Dialog>
  )
}
