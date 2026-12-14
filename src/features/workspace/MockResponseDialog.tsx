import { useEffect, useState } from 'react'
import { Wand2 } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import type { MockRule, NetworkEntry } from './types'

export interface MockDraft {
  status: number
  contentType: string
  body: string
  delayMs: number
}

export function MockResponseDialog({
  open,
  onOpenChange,
  entry,
  existing,
  onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  entry: NetworkEntry | null
  existing: MockRule | null
  onSave: (values: MockDraft, replay: boolean) => void
}) {
  const [status, setStatus] = useState('200')
  const [contentType, setContentType] = useState('application/json')
  const [body, setBody] = useState('')
  const [delayMs, setDelayMs] = useState('0')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setStatus(String(existing?.status ?? entry?.status ?? 200))
    setContentType(
      existing?.contentType ||
        (entry?.contentType ? entry.contentType.split(';')[0].trim() : 'application/json'),
    )
    setBody(existing?.body ?? entry?.bodyPreview ?? '{\n  "ok": true\n}')
    setDelayMs(String(existing?.delayMs ?? 0))
    setError('')
  }, [open, entry, existing])

  const submit = (replay: boolean) => {
    const parsedStatus = Number(status)
    const parsedDelay = Number(delayMs)
    if (!Number.isFinite(parsedStatus) || parsedStatus < 200 || parsedStatus > 599) {
      setError('Status must be a number between 200 and 599.')
      return
    }
    if (!Number.isFinite(parsedDelay) || parsedDelay < 0) {
      setError('Delay must be zero or a positive number of milliseconds.')
      return
    }
    onSave(
      {
        status: Math.round(parsedStatus),
        contentType: contentType.trim() || 'text/plain',
        body,
        delayMs: Math.round(parsedDelay),
      },
      replay,
    )
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Mock response"
      description="The preview will return this response instead of sending the matching request."
      footer={
        <>
          <Button variant="secondary" size="md" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="secondary" size="md" onClick={() => submit(false)}>
            Save mock
          </Button>
          <Button size="md" onClick={() => submit(true)}>
            <Wand2 className="h-4 w-4" />
            Save &amp; replay
          </Button>
        </>
      }
    >
      {entry ? (
        <div className="mb-4 break-all rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
          <span className="mr-1.5 font-bold text-slate-400">{entry.method}</span>
          {entry.url}
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-[110px_1fr]">
        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
          Status
          <input
            value={status}
            onChange={(event) => {
              setStatus(event.target.value)
              setError('')
            }}
            inputMode="numeric"
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-mono text-sm text-slate-900 outline-none focus:border-cyan-400 dark:border-white/10 dark:bg-white/5 dark:text-white"
          />
        </label>
        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
          Content-Type
          <input
            value={contentType}
            onChange={(event) => setContentType(event.target.value)}
            spellCheck={false}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-mono text-sm text-slate-900 outline-none focus:border-cyan-400 dark:border-white/10 dark:bg-white/5 dark:text-white"
          />
        </label>
        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 sm:col-span-2">
          Body
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={6}
            spellCheck={false}
            className="mt-2 w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-mono text-xs text-slate-900 outline-none focus:border-cyan-400 dark:border-white/10 dark:bg-white/5 dark:text-white"
          />
        </label>
        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
          Delay (ms)
          <input
            value={delayMs}
            onChange={(event) => {
              setDelayMs(event.target.value)
              setError('')
            }}
            inputMode="numeric"
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-mono text-sm text-slate-900 outline-none focus:border-cyan-400 dark:border-white/10 dark:bg-white/5 dark:text-white"
          />
        </label>
        <p className="self-end text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
          Applies to matching fetch and XHR requests. Rules are kept for this
          workspace session and are reattached after preview reloads.
        </p>
      </div>

      {error ? <p className="mt-3 text-xs font-medium text-red-500">{error}</p> : null}
    </Dialog>
  )
}
