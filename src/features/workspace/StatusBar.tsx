import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  GitBranch,
  Terminal,
  XCircle,
} from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { cn } from '../../lib/utils'
import type { ProjectFile } from './types'

interface StatusBarProps {
  file: ProjectFile | null
  saveState: 'saved' | 'saving'
  consoleOpen: boolean
  errorCount: number
  warnCount: number
  networkCount: number
  networkFailedCount: number
  onToggleConsole: () => void
  onOpenNetwork: () => void
}

export function StatusBar({
  file,
  saveState,
  consoleOpen,
  errorCount,
  warnCount,
  networkCount,
  networkFailedCount,
  onToggleConsole,
  onOpenNetwork,
}: StatusBarProps) {
  return (
    <footer className="flex h-7 shrink-0 items-center justify-between gap-2 border-t border-slate-200 bg-white px-2 text-[10px] text-slate-500 dark:border-white/10 dark:bg-ink dark:text-slate-400 sm:px-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="hidden items-center gap-1 sm:flex">
          <GitBranch className="h-3 w-3" />
          main
        </span>
        <span className="truncate font-mono text-[10px] text-slate-600 dark:text-slate-300">
          {file?.path ?? 'No file selected'}
        </span>
        {file ? (
          <span className="hidden rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-slate-500 dark:bg-white/5 dark:text-slate-400 sm:inline">
            {file.language}
          </span>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        {errorCount > 0 ? (
          <span className="inline-flex items-center gap-1 text-red-500 dark:text-red-300">
            <XCircle className="h-3 w-3" />
            {errorCount}
          </span>
        ) : null}
        {warnCount > 0 ? (
          <span className="inline-flex items-center gap-1 text-amber-500 dark:text-amber-300">
            <AlertTriangle className="h-3 w-3" />
            {warnCount}
          </span>
        ) : null}
        <span className="hidden items-center gap-1 sm:flex">
          <CheckCircle2
            className={cn(
              'h-3 w-3',
              saveState === 'saved' ? 'text-emerald-500' : 'text-amber-400',
            )}
          />
          {saveState === 'saved' ? 'Saved locally' : 'Saving...'}
        </span>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            'h-6 gap-1 rounded-md px-1.5 text-[10px]',
            consoleOpen && 'bg-cyan-400/10 text-cyan-600 dark:text-cyan-300',
          )}
          onClick={onToggleConsole}
          aria-label={consoleOpen ? 'Hide console' : 'Show console'}
          aria-pressed={consoleOpen}
        >
          <Terminal className="h-3 w-3" />
          Console
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            'h-6 gap-1 rounded-md px-1.5 text-[10px]',
            networkFailedCount > 0 && 'text-red-500 dark:text-red-300',
          )}
          onClick={onOpenNetwork}
          aria-label="Show network requests"
          title="Network requests"
        >
          <Activity className="h-3 w-3" />
          <span className="hidden sm:inline">Network</span>
          {networkCount > 0 ? (
            <span
              className={cn(
                'rounded-full px-1 text-[9px] font-bold',
                networkFailedCount > 0
                  ? 'bg-red-400/15 text-red-500 dark:text-red-300'
                  : 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400',
              )}
            >
              {networkCount}
            </span>
          ) : null}
        </Button>
      </div>
    </footer>
  )
}
