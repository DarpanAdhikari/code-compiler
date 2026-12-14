import { useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  ChevronDown,
  Copy,
  ExternalLink,
  RotateCcw,
  Search,
  Wand2,
} from 'lucide-react'
import { toast } from '../../components/ui/Toast'
import { cn, copyText, formatBytes, formatTime } from '../../lib/utils'
import type { NetworkEntry, NetworkHeaders, NetworkKind } from './types'

type NetworkFilter = 'all' | NetworkKind | 'failed'

const filters: { key: NetworkFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'fetch', label: 'Fetch' },
  { key: 'xhr', label: 'XHR' },
  { key: 'failed', label: 'Failed' },
]

const methodStyles: Record<string, string> = {
  GET: 'bg-cyan-400/10 text-cyan-300',
  POST: 'bg-emerald-400/10 text-emerald-300',
  PUT: 'bg-amber-400/10 text-amber-300',
  PATCH: 'bg-violet-400/10 text-violet-300',
  DELETE: 'bg-red-400/10 text-red-300',
}

function statusLabel(entry: NetworkEntry) {
  if (entry.state === 'pending') return 'pending'
  if (entry.error) return 'failed'
  if (entry.status) {
    return entry.statusText ? `${entry.status} ${entry.statusText}` : String(entry.status)
  }
  return 'failed'
}

function statusClass(entry: NetworkEntry) {
  if (entry.state === 'pending') return 'text-amber-300'
  if (entry.state === 'error') return 'text-red-300'
  if (entry.status && entry.status >= 400) return 'text-red-300'
  if (entry.status && entry.status >= 300) return 'text-amber-300'
  return 'text-emerald-300'
}

function durationLabel(entry: NetworkEntry) {
  if (typeof entry.duration !== 'number') return 'pending'
  if (entry.duration < 1000) return `${entry.duration} ms`
  return `${(entry.duration / 1000).toFixed(2)} s`
}

function sizeLabel(entry: NetworkEntry) {
  if (typeof entry.size !== 'number') return 'unknown'
  return formatBytes(entry.size)
}

function shellQuote(value: string) {
  return `'${value.replace(/'/g, "'\\''")}'`
}

export function buildFetchSnippet(entry: NetworkEntry) {
  const init: Record<string, unknown> = { method: entry.method }
  if (entry.requestHeaders && Object.keys(entry.requestHeaders).length) {
    init.headers = entry.requestHeaders
  }
  if (entry.requestBody) init.body = entry.requestBody
  return `fetch(${JSON.stringify(entry.url)}, ${JSON.stringify(init, null, 2)})`
}

export function buildCurlSnippet(entry: NetworkEntry) {
  const parts = ['curl', '-X', entry.method]
  for (const [name, value] of Object.entries(entry.requestHeaders ?? {})) {
    parts.push('-H', shellQuote(`${name}: ${value}`))
  }
  if (entry.requestBody) {
    parts.push('--data', shellQuote(entry.requestBody))
  }
  parts.push(shellQuote(entry.url))
  return parts.join(' ')
}

export function copyNetworkEntries(entries: NetworkEntry[]) {
  void copyText(
    entries
      .map(
        (entry) =>
          `${entry.method} ${entry.url} | ${statusLabel(entry)} | ${durationLabel(entry)}`,
      )
      .join('\n'),
  )
  toast({ title: 'Network log copied', variant: 'success' })
}

interface NetworkPanelProps {
  entries: NetworkEntry[]
  onReplay?: (entry: NetworkEntry) => void
  onMock?: (entry: NetworkEntry) => void
}

export function NetworkPanel({ entries, onReplay, onMock }: NetworkPanelProps) {
  const [filter, setFilter] = useState<NetworkFilter>('all')
  const [search, setSearch] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return entries.filter((entry) => {
      if (filter === 'failed') {
        if (entry.state !== 'error') return false
      } else if (filter !== 'all' && entry.kind !== filter) {
        return false
      }
      if (query && !entry.url.toLowerCase().includes(query)) return false
      return true
    })
  }, [entries, filter, search])

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center gap-1 border-b border-white/10 px-2 py-1.5">
        <div className="flex items-center gap-0.5">
          {filters.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={cn(
                'rounded-md px-2 py-1 text-[10px] font-bold transition',
                filter === item.key
                  ? 'bg-cyan-400/15 text-cyan-300'
                  : 'text-slate-500 hover:bg-white/5 hover:text-slate-300',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="relative ml-auto w-40">
          <Search className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Filter by URL"
            aria-label="Search network requests"
            className="h-6 w-full rounded-md border border-white/10 bg-white/5 pl-6 pr-2 text-[10px] text-slate-200 outline-none placeholder:text-slate-600 focus:border-cyan-400/40"
          />
        </div>
        <button
          type="button"
          onClick={() => copyNetworkEntries(filtered)}
          disabled={!filtered.length}
          className="ml-1 hidden rounded-md px-2 py-1 text-[10px] font-bold text-slate-500 transition hover:bg-white/5 hover:text-slate-300 disabled:cursor-not-allowed disabled:opacity-40 sm:block"
          aria-label="Copy network requests"
          title="Copy network requests"
        >
          Copy
        </button>
      </div>

      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-2 py-1.5 font-mono text-[11px] leading-relaxed">
        {filtered.length ? (
          filtered.map((entry) => {
            const expanded = expandedId === entry.id
            return (
              <div key={entry.id} className="border-b border-white/5 last:border-0">
                <button
                  type="button"
                  onClick={() => setExpandedId(expanded ? null : entry.id)}
                  className="flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-left transition hover:bg-white/[0.04]"
                  aria-expanded={expanded}
                >
                  <ChevronDown
                    className={cn(
                      'h-3 w-3 shrink-0 text-slate-600 transition',
                      expanded && 'rotate-180',
                    )}
                  />
                  <span
                    className={cn(
                      'w-12 shrink-0 rounded px-1 py-0.5 text-center text-[9px] font-bold',
                      methodStyles[entry.method] ?? 'bg-white/5 text-slate-400',
                    )}
                  >
                    {entry.method}
                  </span>
                  <span
                    className="min-w-0 flex-1 truncate text-slate-300"
                    title={entry.url}
                  >
                    {entry.url || '(empty URL)'}
                  </span>
                  {entry.mocked ? (
                    <span className="hidden shrink-0 rounded bg-violet-400/15 px-1 py-0.5 text-[8px] font-bold uppercase text-violet-300 sm:block">
                      mock
                    </span>
                  ) : null}
                  <span
                    className={cn(
                      'hidden shrink-0 text-[9px] font-bold sm:block',
                      statusClass(entry),
                    )}
                  >
                    {statusLabel(entry)}
                  </span>
                  <span className="hidden w-14 shrink-0 text-right text-[9px] text-slate-600 md:block">
                    {durationLabel(entry)}
                  </span>
                </button>
                {expanded ? (
                  <NetworkDetails entry={entry} onReplay={onReplay} onMock={onMock} />
                ) : null}
              </div>
            )
          })
        ) : (
          <div className="flex h-full flex-col items-center justify-center py-6 text-center">
            <Activity className="h-5 w-5 text-slate-700" />
            <p className="mt-2 text-[11px] text-slate-500">
              {entries.length
                ? 'No requests match this filter.'
                : 'No network activity yet.'}
            </p>
            <p className="mt-1 max-w-xs text-[10px] leading-relaxed text-slate-600">
              Fetch and XHR requests from the preview appear here. APIs must
              allow cross-origin requests.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

function NetworkDetails({
  entry,
  onReplay,
  onMock,
}: {
  entry: NetworkEntry
  onReplay?: (entry: NetworkEntry) => void
  onMock?: (entry: NetworkEntry) => void
}) {
  const copy = (value: string, title: string) => {
    void copyText(value)
    toast({ title, variant: 'success' })
  }

  return (
    <div className="mb-2 ml-5 rounded-lg border border-white/10 bg-white/[0.03] p-2.5 text-[10px]">
      <div className="break-all text-slate-200">
        <span className="mr-1.5 font-bold text-slate-400">{entry.method}</span>
        {entry.url || '(empty URL)'}
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Detail label="Type" value={entry.kind.toUpperCase()} />
        <Detail label="Status" value={statusLabel(entry)} valueClass={statusClass(entry)} />
        <Detail label="Duration" value={durationLabel(entry)} />
        <Detail label="Size" value={sizeLabel(entry)} />
        <Detail label="Started" value={formatTime(entry.startedAt)} />
        <Detail label="Source" value={entry.mocked ? 'Mock response' : 'Network'} />
        {entry.contentType ? (
          <Detail label="Content type" value={entry.contentType} className="col-span-2" />
        ) : null}
      </div>

      {entry.error ? (
        <div className="mt-2 flex items-start gap-2 rounded-md border border-red-400/20 bg-red-400/10 p-2 text-red-200">
          <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
          <span className="break-words">{entry.error}</span>
        </div>
      ) : null}

      <HeadersBlock label="Request headers" headers={entry.requestHeaders} />
      {entry.requestBody ? (
        <div className="mt-2">
          <div className="mb-1 text-slate-500">Request body</div>
          <pre className="scrollbar-thin max-h-32 overflow-auto whitespace-pre-wrap break-words rounded-md border border-white/10 bg-black/20 p-2 text-[10px] leading-relaxed text-slate-300">
            {entry.requestBody}
          </pre>
        </div>
      ) : null}
      <HeadersBlock label="Response headers" headers={entry.responseHeaders} />

      {entry.bodyPreview ? (
        <div className="mt-2">
          <div className="mb-1 flex items-center justify-between text-slate-500">
            <span>Response preview</span>
            <button
              type="button"
              onClick={() => copy(entry.bodyPreview ?? '', 'Response copied')}
              className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-bold text-slate-400 transition hover:bg-white/5 hover:text-slate-200"
            >
              <Copy className="h-3 w-3" />
              Copy
            </button>
          </div>
          <pre className="scrollbar-thin max-h-40 overflow-auto whitespace-pre-wrap break-words rounded-md border border-white/10 bg-black/20 p-2 text-[10px] leading-relaxed text-slate-300">
            {entry.bodyPreview}
          </pre>
        </div>
      ) : null}

      {entry.state === 'pending' ? (
        <p className="mt-2 text-amber-300">Waiting for response...</p>
      ) : null}

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => copy(entry.url, 'URL copied')}
          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-bold text-slate-400 transition hover:bg-white/5 hover:text-slate-200"
        >
          <Copy className="h-3 w-3" />
          Copy URL
        </button>
        <button
          type="button"
          onClick={() => copy(buildFetchSnippet(entry), 'fetch snippet copied')}
          className="rounded px-1.5 py-0.5 font-bold text-slate-400 transition hover:bg-white/5 hover:text-slate-200"
        >
          Copy as fetch
        </button>
        <button
          type="button"
          onClick={() => copy(buildCurlSnippet(entry), 'curl command copied')}
          className="rounded px-1.5 py-0.5 font-bold text-slate-400 transition hover:bg-white/5 hover:text-slate-200"
        >
          Copy as curl
        </button>
        {onReplay ? (
          <button
            type="button"
            onClick={() => onReplay(entry)}
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-bold text-cyan-300 transition hover:bg-white/5"
            title="Replay this request in the preview"
          >
            <RotateCcw className="h-3 w-3" />
            Replay
          </button>
        ) : null}
        {onMock ? (
          <button
            type="button"
            onClick={() => onMock(entry)}
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-bold text-violet-300 transition hover:bg-white/5"
            title="Create a mock response for this request"
          >
            <Wand2 className="h-3 w-3" />
            Mock response
          </button>
        ) : null}
        {/^https?:\/\//i.test(entry.url) ? (
          <a
            href={entry.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-bold text-slate-400 transition hover:bg-white/5 hover:text-slate-200"
          >
            <ExternalLink className="h-3 w-3" />
            Open
          </a>
        ) : null}
      </div>
    </div>
  )
}

function HeadersBlock({
  label,
  headers,
}: {
  label: string
  headers?: NetworkHeaders
}) {
  const rows = headers ? Object.entries(headers) : []
  if (!rows.length) return null
  return (
    <div className="mt-2">
      <div className="mb-1 text-slate-500">{label}</div>
      <pre className="scrollbar-thin max-h-32 overflow-auto whitespace-pre-wrap break-words rounded-md border border-white/10 bg-black/20 p-2 text-[10px] leading-relaxed text-slate-300">
        {rows.map(([name, value]) => `${name}: ${value}`).join('\n')}
      </pre>
    </div>
  )
}

function Detail({
  label,
  value,
  valueClass,
  className,
}: {
  label: string
  value: string
  valueClass?: string
  className?: string
}) {
  return (
    <div className={className}>
      <span className="block text-slate-600">{label}</span>
      <span className={cn('break-all text-slate-300', valueClass)}>{value}</span>
    </div>
  )
}
