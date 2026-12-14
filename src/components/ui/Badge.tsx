import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

type BadgeVariant = 'default' | 'accent' | 'success' | 'warning' | 'danger'

const styles: Record<BadgeVariant, string> = {
  default:
    'border-slate-200 bg-slate-100 text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300',
  accent:
    'border-cyan-400/20 bg-cyan-400/10 text-cyan-700 dark:text-cyan-300',
  success:
    'border-emerald-400/20 bg-emerald-400/10 text-emerald-700 dark:text-emerald-300',
  warning:
    'border-amber-400/20 bg-amber-400/10 text-amber-700 dark:text-amber-300',
  danger: 'border-red-400/20 bg-red-400/10 text-red-700 dark:text-red-300',
}

export function Badge({
  children,
  variant = 'default',
  className,
}: {
  children: ReactNode
  variant?: BadgeVariant
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
        styles[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}
