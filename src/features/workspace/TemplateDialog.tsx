import { ArrowRight, LayoutTemplate, Trash2 } from 'lucide-react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { TEMPLATES } from '../../content/templates'
import { cn } from '../../lib/utils'
import type { ProjectTemplate } from './types'

function TemplateCard({
  template,
  onSelect,
  onDelete,
}: {
  template: ProjectTemplate
  onSelect: (id: string) => void
  onDelete?: (id: string) => void
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-cyan-400/50 hover:shadow-xl dark:border-white/10 dark:bg-white/[0.035] dark:hover:border-cyan-400/40">
      <button
        type="button"
        onClick={() => onSelect(template.id)}
        className="block w-full text-left"
      >
        <div className={cn('relative h-20 overflow-hidden bg-gradient-to-br', template.accent)}>
          <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.16)_1px,transparent_1px)] bg-[size:14px_14px] opacity-50" />
          <div className="absolute inset-x-4 bottom-3 rounded-lg border border-white/30 bg-slate-950/20 p-2 backdrop-blur-sm">
            <div className="h-1.5 w-14 rounded-full bg-white/70" />
            <div className="mt-1.5 h-1.5 w-20 rounded-full bg-white/40" />
          </div>
        </div>
        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {template.name}
            </h3>
            <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-cyan-500" />
          </div>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {template.description}
          </p>
          <div className="mt-3 flex flex-wrap gap-1">
            {template.tags.slice(0, 2).map((tag) => (
              <Badge key={tag}>{tag}</Badge>
            ))}
          </div>
        </div>
      </button>
      {onDelete ? (
        <button
          type="button"
          aria-label={`Delete template ${template.name}`}
          title="Delete custom template"
          onClick={() => onDelete(template.id)}
          className="absolute right-2.5 top-2.5 rounded-lg bg-slate-950/45 p-1.5 text-white/80 backdrop-blur-sm transition hover:bg-red-500/80 hover:text-white"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      ) : null}
    </div>
  )
}

export function TemplateDialog({
  open,
  onOpenChange,
  onSelect,
  customTemplates = [],
  onDeleteCustom,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (id: string) => void
  customTemplates?: ProjectTemplate[]
  onDeleteCustom?: (id: string) => void
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Choose a template"
      description="Loading a template replaces the current project. Export your work first if you want to keep it."
      className="max-w-3xl"
      footer={
        <Button variant="secondary" size="md" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
      }
    >
      {customTemplates.length ? (
        <div className="mb-5">
          <div className="mb-2 flex items-center gap-2">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
              Your templates
            </h3>
            <Badge>{customTemplates.length}</Badge>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {customTemplates.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                onSelect={onSelect}
                onDelete={onDeleteCustom}
              />
            ))}
          </div>
        </div>
      ) : null}

      <div className="mb-2 flex items-center gap-2">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
          Starter templates
        </h3>
        <Badge>{TEMPLATES.length}</Badge>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {TEMPLATES.map((template) => (
          <TemplateCard
            key={template.id}
            template={template}
            onSelect={onSelect}
          />
        ))}
      </div>
      <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
        <LayoutTemplate className="h-4 w-4 shrink-0 text-cyan-500" />
        Templates are normal projects. You can edit every file after loading one.
      </div>
    </Dialog>
  )
}
