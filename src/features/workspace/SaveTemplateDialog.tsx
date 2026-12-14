import { useEffect, useState } from 'react'
import { BookmarkPlus } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'

export function SaveTemplateDialog({
  open,
  onOpenChange,
  defaultName,
  fileCount,
  onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultName: string
  fileCount: number
  onSave: (name: string, description: string) => void
}) {
  const [name, setName] = useState(defaultName)
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setName(defaultName)
    setDescription('')
    setError('')
  }, [open, defaultName])

  const submit = () => {
    if (!name.trim()) {
      setError('Enter a template name.')
      return
    }
    onSave(name.trim(), description.trim())
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Save as template"
      description={`Save the current ${fileCount} file${fileCount === 1 ? '' : 's'} as a reusable template stored in this browser.`}
      footer={
        <>
          <Button variant="secondary" size="md" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button size="md" onClick={submit}>
            <BookmarkPlus className="h-4 w-4" />
            Save template
          </Button>
        </>
      }
    >
      <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
        Template name
        <input
          autoFocus
          value={name}
          onChange={(event) => {
            setName(event.target.value)
            setError('')
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') submit()
          }}
          className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-400 dark:border-white/10 dark:bg-white/5 dark:text-white"
        />
      </label>
      <label className="mt-4 block text-xs font-bold text-slate-600 dark:text-slate-300">
        Description
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={3}
          className="mt-2 w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-400 dark:border-white/10 dark:bg-white/5 dark:text-white"
          placeholder="Optional short description"
        />
      </label>
      {error ? <p className="mt-2 text-xs font-medium text-red-500">{error}</p> : null}
    </Dialog>
  )
}
