import { useEffect, useState } from 'react'
import { Github, Loader2 } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { importGitHubRepo } from '../export/githubImport'
import type { ImportResult } from '../export/importProject'

export function GitHubImportDialog({
  open,
  onOpenChange,
  onImported,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onImported: (result: ImportResult) => void
}) {
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setUrl('')
    setError('')
    setLoading(false)
  }, [open])

  const submit = async () => {
    if (!url.trim() || loading) return
    setLoading(true)
    setError('')
    try {
      const result = await importGitHubRepo(url)
      if (!result.files.length) {
        setError(result.warnings[0] ?? 'No supported files were found in that repository.')
        return
      }
      onImported(result)
      onOpenChange(false)
    } catch (importError) {
      setError(
        importError instanceof Error
          ? importError.message
          : 'The repository could not be imported.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Import from GitHub"
      description="Import files from a public GitHub repository directly in your browser. Nothing is uploaded to a server."
      footer={
        <>
          <Button variant="secondary" size="md" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button size="md" onClick={() => void submit()} disabled={loading || !url.trim()}>
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Github className="h-4 w-4" />
            )}
            {loading ? 'Importing...' : 'Import repository'}
          </Button>
        </>
      }
    >
      <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
        Repository URL
        <input
          autoFocus
          value={url}
          onChange={(event) => {
            setUrl(event.target.value)
            setError('')
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') void submit()
          }}
          placeholder="https://github.com/owner/repo"
          spellCheck={false}
          className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-mono text-sm text-slate-900 outline-none focus:border-cyan-400 dark:border-white/10 dark:bg-white/5 dark:text-white"
        />
      </label>
      <div className="mt-3 space-y-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
        <p>
          Supports <code>github.com/owner/repo</code> URLs, including a
          <code>/tree/branch</code> path to import a branch or subfolder.
        </p>
        <p>
          Only public repositories are supported. The unauthenticated GitHub API
          allows a small number of requests per hour, and files over 2 MB or
          repositories over 12 MB are skipped.
        </p>
      </div>
      {error ? (
        <p className="mt-3 rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-600 dark:text-red-300">
          {error}
        </p>
      ) : null}
    </Dialog>
  )
}
