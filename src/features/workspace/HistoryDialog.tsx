import { useEffect, useMemo, useState } from 'react'
import { History, RotateCcw, Trash2 } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { diffLines } from '../../lib/diff'
import { cn, formatTime } from '../../lib/utils'
import type { ProjectSnapshot, SnapshotFile } from './history'

export function HistoryDialog({
  open,
  onOpenChange,
  snapshots,
  currentFiles,
  onRestore,
  onDelete,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  snapshots: ProjectSnapshot[]
  currentFiles: SnapshotFile[]
  onRestore: (snapshot: ProjectSnapshot) => void
  onDelete?: (id: string) => void
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setSelectedId((current) => {
      if (current && snapshots.some((snapshot) => snapshot.id === current)) return current
      return snapshots[0]?.id ?? null
    })
  }, [open, snapshots])

  const selected = snapshots.find((snapshot) => snapshot.id === selectedId) ?? null

  const changes = useMemo(() => {
    if (!selected) return []
    const beforeMap = new Map(selected.files.map((file) => [file.path, file.content]))
    const afterMap = new Map(currentFiles.map((file) => [file.path, file.content]))
    const paths = Array.from(new Set([...beforeMap.keys(), ...afterMap.keys()])).sort()

    return paths
      .map((path) => {
        const before = beforeMap.get(path)
        const after = afterMap.get(path)
        if (before === after) return null
        return {
          path,
          status:
            before === undefined ? 'added' : after === undefined ? 'removed' : 'modified',
          lines: diffLines(before ?? '', after ?? ''),
        }
      })
      .filter((change): change is NonNullable<typeof change> => Boolean(change))
  }, [currentFiles, selected])

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Version history"
      description="Snapshots are created when you Run or Save. Restore any snapshot to bring its files back."
      className="max-w-4xl"
      footer={
        <>
          <Button variant="secondary" size="md" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          {selected ? (
            <Button
              size="md"
              onClick={() => {
                onRestore(selected)
                onOpenChange(false)
              }}
            >
              <RotateCcw className="h-4 w-4" />
              Restore snapshot
            </Button>
          ) : null}
        </>
      }
    >
      {snapshots.length ? (
        <div className="grid gap-4 sm:grid-cols-[190px_minmax(0,1fr)]">
          <div className="scrollbar-thin max-h-[min(50vh,360px)] space-y-1 overflow-y-auto pr-1">
            {snapshots.map((snapshot) => {
              const active = snapshot.id === selectedId
              return (
                <div key={snapshot.id} className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setSelectedId(snapshot.id)}
                    className={cn(
                      'min-w-0 flex-1 rounded-lg border px-2.5 py-2 text-left transition',
                      active
                        ? 'border-cyan-400/40 bg-cyan-400/10'
                        : 'border-transparent hover:bg-slate-100 dark:hover:bg-white/5',
                    )}
                  >
                    <span className="block truncate text-xs font-bold text-slate-700 dark:text-slate-200">
                      {snapshot.reason}
                    </span>
                    <span className="mt-0.5 block truncate text-[10px] text-slate-400">
                      {formatTime(snapshot.timestamp)} · {snapshot.files.length} files
                    </span>
                  </button>
                  {onDelete ? (
                    <button
                      type="button"
                      aria-label={`Delete snapshot from ${formatTime(snapshot.timestamp)}`}
                      onClick={() => onDelete(snapshot.id)}
                      className="rounded-md p-1 text-slate-400 transition hover:bg-red-500/10 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
              )
            })}
          </div>

          <div className="scrollbar-thin max-h-[min(50vh,360px)] overflow-auto rounded-xl border border-slate-200 dark:border-white/10">
            {selected ? (
              changes.length ? (
                <div className="divide-y divide-slate-100 dark:divide-white/5">
                  {changes.map((change) => (
                    <div key={change.path}>
                      <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-3 py-1.5 text-[10px] font-bold dark:border-white/5 dark:bg-white/[0.03]">
                        <span className="truncate font-mono text-slate-600 dark:text-slate-300">
                          {change.path}
                        </span>
                        <span
                          className={cn(
                            'ml-auto rounded px-1.5 py-0.5 uppercase',
                            change.status === 'added'
                              ? 'bg-emerald-400/15 text-emerald-600 dark:text-emerald-300'
                              : change.status === 'removed'
                                ? 'bg-red-400/15 text-red-600 dark:text-red-300'
                                : 'bg-amber-400/15 text-amber-600 dark:text-amber-300',
                          )}
                        >
                          {change.status}
                        </span>
                      </div>
                      <pre className="overflow-x-auto whitespace-pre-wrap break-words p-2 font-mono text-[10px] leading-relaxed">
                        {change.lines.map((line, index) => (
                          <span
                            key={`${change.path}-${index}`}
                            className={cn(
                              'block',
                              line.type === 'added'
                                ? 'bg-emerald-400/10 text-emerald-700 dark:text-emerald-300'
                                : line.type === 'removed'
                                  ? 'bg-red-400/10 text-red-700 dark:text-red-300'
                                  : 'text-slate-500 dark:text-slate-400',
                            )}
                          >
                            {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}{' '}
                            {line.text}
                          </span>
                        ))}
                      </pre>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex h-full min-h-40 flex-col items-center justify-center p-6 text-center">
                  <History className="h-5 w-5 text-slate-300 dark:text-slate-600" />
                  <p className="mt-2 text-xs text-slate-400">
                    This snapshot matches the current project.
                  </p>
                </div>
              )
            ) : null}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 p-8 text-center dark:border-white/10">
          <History className="h-6 w-6 text-slate-300 dark:text-slate-600" />
          <p className="mt-3 text-sm font-semibold text-slate-600 dark:text-slate-300">
            No snapshots yet
          </p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-400">
            Press Run or Save and a snapshot of the current files will be stored
            locally in this browser.
          </p>
        </div>
      )}
    </Dialog>
  )
}
