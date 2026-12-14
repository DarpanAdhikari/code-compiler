import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Search } from 'lucide-react'
import { Dialog } from '../../components/ui/Dialog'
import { cn } from '../../lib/utils'

export interface PaletteCommand {
  id: string
  title: string
  group: string
  hint?: string
  keywords?: string
  icon?: ReactNode
  run: () => void
}

export function CommandPalette({
  open,
  onOpenChange,
  commands,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  commands: PaletteCommand[]
}) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActiveIndex(0)
    const timer = window.setTimeout(() => inputRef.current?.focus(), 0)
    return () => window.clearTimeout(timer)
  }, [open])

  const filtered = useMemo(() => {
    const clean = query.trim().toLowerCase()
    if (!clean) return commands
    return commands.filter((command) =>
      `${command.title} ${command.group} ${command.keywords ?? ''}`
        .toLowerCase()
        .includes(clean),
    )
  }, [commands, query])

  useEffect(() => {
    if (activeIndex < filtered.length) return
    setActiveIndex(Math.max(0, filtered.length - 1))
  }, [activeIndex, filtered.length])

  const runCommand = (command: PaletteCommand) => {
    onOpenChange(false)
    window.setTimeout(() => command.run(), 0)
  }

  let lastGroup = ''
  let flatIndex = -1

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Command palette"
      description="Jump to a file or run a workspace action."
      className="max-w-xl"
    >
      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 dark:border-white/10 dark:bg-white/[0.03]">
        <Search className="h-4 w-4 shrink-0 text-slate-400" />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActiveIndex(0)
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              setActiveIndex((index) =>
                filtered.length ? Math.min(index + 1, filtered.length - 1) : 0,
              )
            } else if (event.key === 'ArrowUp') {
              event.preventDefault()
              setActiveIndex((index) => Math.max(0, index - 1))
            } else if (event.key === 'Enter') {
              event.preventDefault()
              const command = filtered[activeIndex]
              if (command) runCommand(command)
            }
          }}
          placeholder="Type a command or file name..."
          aria-label="Search commands"
          spellCheck={false}
          className="h-11 min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400 dark:text-slate-100"
        />
        <kbd className="hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-400 dark:border-white/10 dark:bg-white/5 sm:block">
          Esc
        </kbd>
      </div>

      <div className="scrollbar-thin mt-3 max-h-[min(50vh,380px)] overflow-y-auto">
        {filtered.length ? (
          filtered.map((command) => {
            flatIndex += 1
            const index = flatIndex
            const showGroup = command.group !== lastGroup
            lastGroup = command.group
            return (
              <div key={command.id}>
                {showGroup ? (
                  <div className="px-2 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
                    {command.group}
                  </div>
                ) : null}
                <button
                  type="button"
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => runCommand(command)}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition',
                    index === activeIndex
                      ? 'bg-cyan-400/10 text-slate-900 dark:text-white'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5',
                  )}
                >
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center text-slate-400">
                    {command.icon}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{command.title}</span>
                  {command.hint ? (
                    <span className="hidden shrink-0 text-[10px] text-slate-400 sm:block">
                      {command.hint}
                    </span>
                  ) : null}
                </button>
              </div>
            )
          })
        ) : (
          <p className="px-2 py-6 text-center text-xs text-slate-400">
            No commands match that search.
          </p>
        )}
      </div>
    </Dialog>
  )
}
