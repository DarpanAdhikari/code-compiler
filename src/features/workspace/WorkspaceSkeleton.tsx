import { BrandMark } from '../../components/brand/BrandMark'

function Block({ className }: { className: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-slate-200/80 dark:bg-white/[0.06] ${className}`}
    />
  )
}

export function WorkspaceSkeleton() {
  return (
    <div
      className="flex h-dvh flex-col overflow-hidden bg-slate-100 dark:bg-ink"
      aria-busy="true"
      aria-label="Loading compiler workspace"
    >
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-ink">
        <div className="flex items-center gap-2">
          <BrandMark size={30} />
          <Block className="h-4 w-28" />
        </div>
        <div className="flex items-center gap-2">
          <Block className="hidden h-8 w-20 sm:block" />
          <Block className="h-8 w-16" />
        </div>
      </div>
      <div className="flex min-h-0 flex-1">
        <div className="hidden w-60 shrink-0 border-r border-slate-200 p-3 dark:border-white/10 lg:block">
          <Block className="h-3 w-16" />
          <div className="mt-4 space-y-2">
            {Array.from({ length: 7 }).map((_, index) => (
              <Block key={index} className="h-6 w-full" />
            ))}
          </div>
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex min-h-0 flex-1">
            <div className="hidden min-w-0 flex-1 border-r border-slate-200 p-4 dark:border-white/10 md:block">
              <Block className="h-4 w-32" />
              <div className="mt-5 space-y-2.5">
                {Array.from({ length: 16 }).map((_, index) => (
                  <Block
                    key={index}
                    className={index % 4 === 0 ? 'h-3 w-2/3' : 'h-3 w-full'}
                  />
                ))}
              </div>
            </div>
            <div className="min-w-0 flex-1 p-4">
              <div className="preview-grid flex h-full items-center justify-center rounded-xl border border-slate-200 dark:border-white/10">
                <Block className="h-48 w-64 max-w-[80%]" />
              </div>
            </div>
          </div>
          <div className="h-28 border-t border-slate-200 p-3 dark:border-white/10">
            <Block className="h-3 w-20" />
            <div className="mt-3 space-y-2">
              <Block className="h-3 w-2/3" />
              <Block className="h-3 w-1/2" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
