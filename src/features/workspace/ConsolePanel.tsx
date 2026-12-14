import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  ChevronDown,
  Copy,
  ExternalLink,
  Info,
  Pin,
  PinOff,
  Search,
  Terminal,
  Trash2,
  XCircle,
} from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { toast } from '../../components/ui/Toast'
import { copyText, formatTime } from '../../lib/utils'
import { cn } from '../../lib/utils'
import { NetworkPanel, copyNetworkEntries } from './NetworkPanel'
import type { ConsoleArg, ConsoleEntry, ConsoleLevel, NetworkEntry } from './types'

export type InspectorTab = 'console' | 'network'

interface ConsolePanelProps {
  entries: ConsoleEntry[]
  networkEntries: NetworkEntry[]
  activeTab: InspectorTab
  onTabChange: (tab: InspectorTab) => void
  onClear: () => void
  onClearNetwork: () => void
  onClose: () => void
  onOpenSource?: (file: string, line?: number, column?: number) => void
  onEvaluate?: (expression: string) => void
  preserveLog: boolean
  onTogglePreserveLog: () => void
  onReplay?: (entry: NetworkEntry) => void
  onMock?: (entry: NetworkEntry) => void
}

function argToPlain(arg: ConsoleArg): unknown {
  if (arg.type === 'object' && arg.value && !Array.isArray(arg.value)) {
    return Object.fromEntries(
      Object.entries(arg.value).map(([key, value]) => [key, argToPlain(value)]),
    )
  }
  if (arg.type === 'array' && Array.isArray(arg.value)) {
    return arg.value.map((value) => argToPlain(value))
  }
  if (arg.type === 'error') {
    return arg.value ? argToPlain(arg.value) : arg.preview
  }
  return arg.value ?? arg.preview
}

const levelStyles: Record<ConsoleLevel, string> = {
  log: 'text-slate-300',
  info: 'text-cyan-300',
  warn: 'text-amber-300',
  error: 'text-red-300',
  system: 'text-emerald-300',
}

const levelLabels: Record<ConsoleLevel, string> = {
  log: 'LOG',
  info: 'INFO',
  warn: 'WARN',
  error: 'ERROR',
  system: 'SYSTEM',
}

function LevelIcon({ level }: { level: ConsoleLevel }) {
  const className = cn('mt-0.5 h-3.5 w-3.5 shrink-0', levelStyles[level])
  if (level === 'error') return <XCircle className={className} />
  if (level === 'warn') return <AlertTriangle className={className} />
  if (level === 'info') return <Info className={className} />
  if (level === 'system') return <Terminal className={className} />
  return <Terminal className={className} />
}

const filters: { key: 'all' | ConsoleLevel; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'log', label: 'Log' },
  { key: 'info', label: 'Info' },
  { key: 'warn', label: 'Warn' },
  { key: 'error', label: 'Error' },
]

export function ConsolePanel({
  entries,
  networkEntries,
  activeTab,
  onTabChange,
  onClear,
  onClearNetwork,
  onClose,
  onOpenSource,
  onEvaluate,
  preserveLog,
  onTogglePreserveLog,
  onReplay,
  onMock,
}: ConsolePanelProps) {
  const [filter, setFilter] = useState<'all' | ConsoleLevel>('all')
  const [search, setSearch] = useState('')
  const [expression, setExpression] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  const errorCount = entries.filter((entry) => entry.level === 'error').length
  const warnCount = entries.filter((entry) => entry.level === 'warn').length
  const failedCount = networkEntries.filter((entry) => entry.state === 'error').length

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return entries.filter((entry) => {
      if (filter !== 'all' && entry.level !== filter) return false
      if (query && !entry.message.toLowerCase().includes(query)) return false
      return true
    })
  }, [entries, filter, search])

  useEffect(() => {
    const element = scrollRef.current
    if (element) element.scrollTop = element.scrollHeight
  }, [filtered.length])

  const handleCopy = () => {
    if (activeTab === 'network') {
      if (!networkEntries.length) return
      copyNetworkEntries(networkEntries)
      return
    }
    if (!filtered.length) return
    void copyText(
      filtered
        .map((entry) => `[${levelLabels[entry.level]}] ${entry.message}`)
        .join('\n'),
    )
    toast({ title: 'Console copied', variant: 'success' })
  }

  const handleClear = () => {
    if (activeTab === 'network') {
      onClearNetwork()
      return
    }
    onClear()
  }

  const hasEntries =
    activeTab === 'network' ? networkEntries.length > 0 : entries.length > 0
  const hasFiltered =
    activeTab === 'network' ? networkEntries.length > 0 : filtered.length > 0

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#070b16] text-slate-300">
      <div className="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-white/10 px-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onTabChange('console')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] transition',
              activeTab === 'console'
                ? 'bg-cyan-400/15 text-cyan-300'
                : 'text-slate-500 hover:bg-white/5 hover:text-slate-300',
            )}
            aria-pressed={activeTab === 'console'}
          >
            <Terminal className="h-3.5 w-3.5" />
            Console
          </button>
          {errorCount > 0 ? (
            <span className="rounded-full bg-red-400/15 px-1.5 py-0.5 text-[10px] font-bold text-red-300">
              {errorCount}
            </span>
          ) : null}
          {warnCount > 0 ? (
            <span className="rounded-full bg-amber-400/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
              {warnCount}
            </span>
          ) : null}
          <button
            type="button"
            onClick={() => onTabChange('network')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] transition',
              activeTab === 'network'
                ? 'bg-cyan-400/15 text-cyan-300'
                : 'text-slate-500 hover:bg-white/5 hover:text-slate-300',
            )}
            aria-pressed={activeTab === 'network'}
          >
            <Activity className="h-3.5 w-3.5" />
            Network
          </button>
          {networkEntries.length > 0 ? (
            <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-slate-400">
              {networkEntries.length}
            </span>
          ) : null}
          {failedCount > 0 ? (
            <span className="rounded-full bg-red-400/15 px-1.5 py-0.5 text-[10px] font-bold text-red-300">
              {failedCount}
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              'h-6 w-6 rounded-md text-slate-400 hover:bg-white/10 hover:text-white',
              preserveLog && 'bg-cyan-400/10 text-cyan-300',
            )}
            onClick={onTogglePreserveLog}
            aria-label={preserveLog ? 'Stop preserving log' : 'Preserve log'}
            aria-pressed={preserveLog}
            title={
              preserveLog
                ? 'Preserve log is on — logs stay across preview reloads'
                : 'Preserve log across preview reloads'
            }
          >
            {preserveLog ? <Pin className="h-3.5 w-3.5" /> : <PinOff className="h-3.5 w-3.5" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 rounded-md text-slate-400 hover:bg-white/10 hover:text-white"
            onClick={handleCopy}
            disabled={!hasFiltered}
            aria-label={
              activeTab === 'network' ? 'Copy network requests' : 'Copy console output'
            }
            title={activeTab === 'network' ? 'Copy requests' : 'Copy output'}
          >
            <Copy className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 rounded-md text-slate-400 hover:bg-white/10 hover:text-white"
            onClick={handleClear}
            disabled={!hasEntries}
            aria-label={
              activeTab === 'network' ? 'Clear network requests' : 'Clear console'
            }
            title={activeTab === 'network' ? 'Clear requests' : 'Clear console'}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 rounded-md text-slate-400 hover:bg-white/10 hover:text-white"
            onClick={onClose}
            aria-label="Close console and network"
            title="Close panel"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {activeTab === 'console' ? (
        <>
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
                placeholder="Filter output"
                aria-label="Search console output"
                className="h-6 w-full rounded-md border border-white/10 bg-white/5 pl-6 pr-2 text-[10px] text-slate-200 outline-none placeholder:text-slate-600 focus:border-cyan-400/40"
              />
            </div>
          </div>

          <div
            ref={scrollRef}
            role="log"
            aria-live="polite"
            className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-2 py-1.5 font-mono text-[11px] leading-relaxed"
          >
            {filtered.length ? (
              filtered.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-start gap-2 rounded-md px-1.5 py-1 hover:bg-white/[0.04]"
                >
                  <LevelIcon level={entry.level} />
                  <span className="w-14 shrink-0 text-[9px] text-slate-600">
                    {formatTime(entry.timestamp)}
                  </span>
                  <div className="min-w-0">
                    <span
                      className={cn(
                        'whitespace-pre-wrap break-words',
                        levelStyles[entry.level],
                      )}
                    >
                      {entry.message}
                    </span>
                    {entry.args
                      ?.filter((arg) =>
                        ['object', 'array', 'error', 'dom'].includes(arg.type),
                      )
                      .map((arg, index) => {
                        const plain = argToPlain(arg)
                        return (
                          <details
                            key={`${entry.id}-arg-${index}`}
                            className="mt-1 rounded border border-white/10 bg-white/[0.03] px-1.5 py-1"
                          >
                            <summary className="cursor-pointer text-[9px] font-bold uppercase tracking-[0.08em] text-slate-500 outline-none">
                              Expand {arg.type}
                            </summary>
                            <pre className="scrollbar-thin mt-1 max-h-48 overflow-auto whitespace-pre-wrap break-words text-[10px] leading-relaxed text-slate-300">
                              {typeof plain === 'string'
                                ? plain
                                : JSON.stringify(plain, null, 2)}
                            </pre>
                          </details>
                        )
                      })}
                    {entry.source?.file && onOpenSource ? (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenSource(
                            entry.source?.file ?? '',
                            entry.source?.line,
                            entry.source?.column,
                          )
                        }
                        className="mt-1 inline-flex items-center gap-1 rounded px-1 py-0.5 text-[9px] font-bold text-cyan-400 transition hover:bg-white/5"
                      >
                        <ExternalLink className="h-2.5 w-2.5" />
                        {entry.source.file}
                        {entry.source.line ? `:${entry.source.line}` : ''}
                      </button>
                    ) : null}
                  </div>
                </div>
              ))
            ) : (
              <div className="flex h-full flex-col items-center justify-center py-6 text-center">
                <Terminal className="h-5 w-5 text-slate-700" />
                <p className="mt-2 text-[11px] text-slate-500">
                  {entries.length
                    ? 'No output matches this filter.'
                    : 'Console output will appear here.'}
                </p>
              </div>
            )}
          </div>

          <form
            className="flex shrink-0 items-center gap-2 border-t border-white/10 px-2 py-1.5"
            onSubmit={(event) => {
              event.preventDefault()
              if (!expression.trim() || !onEvaluate) return
              onEvaluate(expression)
              setExpression('')
            }}
          >
            <span className="font-mono text-[11px] text-cyan-400">›</span>
            <input
              value={expression}
              onChange={(event) => setExpression(event.target.value)}
              placeholder="Evaluate an expression in the preview"
              aria-label="Evaluate an expression in the preview"
              spellCheck={false}
              className="min-w-0 flex-1 bg-transparent font-mono text-[11px] text-slate-200 outline-none placeholder:text-slate-600"
            />
          </form>
        </>
      ) : (
        <NetworkPanel entries={networkEntries} onReplay={onReplay} onMock={onMock} />
      )}
    </div>
  )
}
