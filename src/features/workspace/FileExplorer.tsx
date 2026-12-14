import { useMemo, useRef, useState } from 'react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import {
  ChevronRight,
  File,
  FileCode2,
  FileImage,
  FileJson,
  FileText,
  Folder,
  FolderOpen,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { cn } from '../../lib/utils'
import { buildFileTree, type FileTreeNode } from './files'
import type { FileLanguage, ProjectFile } from './types'

interface FileExplorerProps {
  files: ProjectFile[]
  activeFileId: string
  onSelect: (id: string) => void
  onCreate: (path: string) => void
  onRename: (id: string, path: string) => boolean
  onRenameFolder?: (path: string, newPath: string) => boolean
  onDelete: (id: string) => void
  onUploadFiles?: (files: File[]) => void
  onClose?: () => void
}

const languageColor: Record<FileLanguage, string> = {
  html: 'text-rose-500',
  css: 'text-sky-500',
  js: 'text-amber-500',
  json: 'text-yellow-500',
  svg: 'text-violet-500',
  image: 'text-emerald-500',
  binary: 'text-slate-400',
  text: 'text-slate-400',
}

function FileGlyph({ file }: { file: ProjectFile }) {
  const className = cn('h-4 w-4 shrink-0', languageColor[file.language])
  if (file.language === 'html') return <FileCode2 className={className} />
  if (file.language === 'css') return <FileCode2 className={className} />
  if (file.language === 'js') return <FileCode2 className={className} />
  if (file.language === 'json') return <FileJson className={className} />
  if (file.language === 'svg') return <FileImage className={className} />
  if (file.language === 'image') return <FileImage className={className} />
  if (file.language === 'text') return <FileText className={className} />
  return <File className={className} />
}

const menuItem =
  'flex cursor-pointer select-none items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-600 outline-none data-[highlighted]:bg-slate-100 data-[highlighted]:text-slate-900 dark:text-slate-300 dark:data-[highlighted]:bg-white/10 dark:data-[highlighted]:text-white'

export function FileExplorer({
  files,
  activeFileId,
  onSelect,
  onCreate,
  onRename,
  onRenameFolder,
  onDelete,
  onUploadFiles,
  onClose,
}: FileExplorerProps) {
  const tree = useMemo(() => buildFileTree(files), [files])
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set())
  const [newOpen, setNewOpen] = useState(false)
  const [newPath, setNewPath] = useState('new-file.html')
  const [newError, setNewError] = useState('')
  const [renameId, setRenameId] = useState<string | null>(null)
  const [renamePath, setRenamePath] = useState('')
  const [renameError, setRenameError] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [folderRenamePath, setFolderRenamePath] = useState<string | null>(null)
  const [folderRenameValue, setFolderRenameValue] = useState('')
  const [folderRenameError, setFolderRenameError] = useState('')
  const [dragActive, setDragActive] = useState(false)
  const uploadInputRef = useRef<HTMLInputElement>(null)

  const toggleFolder = (path: string) => {
    setCollapsed((current) => {
      const next = new Set(current)
      if (next.has(path)) next.delete(path)
      else next.add(path)
      return next
    })
  }

  const openNew = () => {
    setNewPath('new-file.html')
    setNewError('')
    setNewOpen(true)
  }

  const submitNew = () => {
    if (!newPath.trim()) {
      setNewError('Enter a file name.')
      return
    }
    onCreate(newPath.trim())
    setNewOpen(false)
  }

  const openRename = (file: ProjectFile) => {
    setRenameId(file.id)
    setRenamePath(file.path)
    setRenameError('')
  }

  const openFolderRename = (path: string) => {
    setFolderRenamePath(path)
    setFolderRenameValue(path)
    setFolderRenameError('')
  }

  const submitFolderRename = () => {
    if (!folderRenamePath || !folderRenameValue.trim()) {
      setFolderRenameError('Enter a folder path.')
      return
    }
    const ok = onRenameFolder?.(folderRenamePath, folderRenameValue.trim())
    if (!ok) {
      setFolderRenameError('A file with that path already exists.')
      return
    }
    setFolderRenamePath(null)
  }

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    if (!onUploadFiles) return
    event.preventDefault()
    setDragActive(false)
    const files = Array.from(event.dataTransfer.files)
    if (files.length) onUploadFiles(files)
  }

  const submitRename = () => {
    if (!renameId) return
    if (!renamePath.trim()) {
      setRenameError('Enter a file name.')
      return
    }
    const ok = onRename(renameId, renamePath.trim())
    if (!ok) {
      setRenameError('A file with that path already exists.')
      return
    }
    setRenameId(null)
  }

  const renderNodes = (nodes: FileTreeNode[], depth = 0) =>
    nodes.map((node) => {
      if (node.type === 'folder') {
        const isCollapsed = collapsed.has(node.path)
        return (
          <div key={`folder-${node.path}`}>
            <div className="group flex items-center gap-1 rounded-lg pr-1 transition hover:bg-slate-100 dark:hover:bg-white/5">
              <button
                type="button"
                onClick={() => toggleFolder(node.path)}
                className="flex min-w-0 flex-1 items-center gap-1.5 rounded-lg px-2 py-1.5 text-left text-xs font-semibold text-slate-500 transition hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                style={{ paddingLeft: `${8 + depth * 12}px` }}
              >
                <ChevronRight
                  className={cn(
                    'h-3.5 w-3.5 shrink-0 transition',
                    !isCollapsed && 'rotate-90',
                  )}
                />
                {isCollapsed ? (
                  <Folder className="h-4 w-4 shrink-0 text-cyan-500/80" />
                ) : (
                  <FolderOpen className="h-4 w-4 shrink-0 text-cyan-500/80" />
                )}
                <span className="truncate">{node.name}</span>
              </button>
              {onRenameFolder ? (
                <DropdownMenu.Root>
                  <DropdownMenu.Trigger asChild>
                    <button
                      type="button"
                      aria-label={`Actions for folder ${node.path}`}
                      className="rounded-md p-1 text-slate-400 opacity-0 transition hover:bg-slate-200/70 hover:text-slate-700 focus:opacity-100 group-hover:opacity-100 dark:hover:bg-white/10 dark:hover:text-white data-[state=open]:opacity-100"
                    >
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </button>
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Portal>
                    <DropdownMenu.Content
                      align="end"
                      sideOffset={4}
                      className="z-[70] min-w-[160px] rounded-xl border border-slate-200 bg-white p-1 shadow-2xl shadow-slate-950/10 dark:border-white/10 dark:bg-surface"
                    >
                      <DropdownMenu.Item
                        className={menuItem}
                        onSelect={() => openFolderRename(node.path)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Rename folder
                      </DropdownMenu.Item>
                    </DropdownMenu.Content>
                  </DropdownMenu.Portal>
                </DropdownMenu.Root>
              ) : null}
            </div>
            {!isCollapsed && node.children ? renderNodes(node.children, depth + 1) : null}
          </div>
        )
      }

      const file = node.file
      if (!file) return null
      const active = file.id === activeFileId

      return (
        <div
          key={file.id}
          className={cn(
            'group flex items-center gap-1 rounded-lg pr-1 transition',
            active
              ? 'bg-cyan-400/10 text-slate-900 dark:bg-cyan-400/10 dark:text-white'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-slate-200',
          )}
          style={{ marginLeft: `${depth * 12}px` }}
        >
          <button
            type="button"
            onClick={() => {
              onSelect(file.id)
              onClose?.()
            }}
            className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs font-medium"
            title={file.path}
          >
            <FileGlyph file={file} />
            <span className="truncate">{node.name}</span>
          </button>
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button
                type="button"
                aria-label={`Actions for ${file.path}`}
                className="rounded-md p-1 text-slate-400 opacity-0 transition hover:bg-slate-200/70 hover:text-slate-700 focus:opacity-100 group-hover:opacity-100 dark:hover:bg-white/10 dark:hover:text-white data-[state=open]:opacity-100"
              >
                <MoreHorizontal className="h-3.5 w-3.5" />
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="end"
                sideOffset={4}
                className="z-[70] min-w-[160px] rounded-xl border border-slate-200 bg-white p-1 shadow-2xl shadow-slate-950/10 dark:border-white/10 dark:bg-surface"
              >
                <DropdownMenu.Item
                  className={menuItem}
                  onSelect={() => openRename(file)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Rename
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  className={cn(menuItem, 'text-red-600 dark:text-red-300')}
                  onSelect={() => setDeleteId(file.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      )
    })

  const deleteTarget = files.find((file) => file.id === deleteId)

  return (
    <div
      className="relative flex h-full min-h-0 flex-col bg-white/70 dark:bg-white/[0.02]"
      onDragOver={(event) => {
        if (!onUploadFiles) return
        event.preventDefault()
        setDragActive(true)
      }}
      onDragLeave={(event) => {
        if (event.currentTarget.contains(event.relatedTarget as Node | null)) return
        setDragActive(false)
      }}
      onDrop={handleDrop}
    >
      {dragActive ? (
        <div className="pointer-events-none absolute inset-2 z-20 flex items-center justify-center rounded-xl border-2 border-dashed border-cyan-400/70 bg-white/90 p-4 text-center text-xs font-bold text-cyan-700 shadow-xl backdrop-blur-sm dark:bg-slate-900/90 dark:text-cyan-300">
          Drop files to add them as assets
        </div>
      ) : null}
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-slate-200 px-3 dark:border-white/10">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
            Files
          </span>
          <Badge>{files.length}</Badge>
        </div>
        <div className="flex items-center gap-0.5">
          {onUploadFiles ? (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 rounded-lg"
              onClick={() => uploadInputRef.current?.click()}
              aria-label="Upload assets"
              title="Upload assets"
            >
              <UploadCloud className="h-4 w-4" />
            </Button>
          ) : null}
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 rounded-lg"
            onClick={openNew}
            aria-label="Create file"
            title="New file"
          >
            <Plus className="h-4 w-4" />
          </Button>
          {onClose ? (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 rounded-lg lg:hidden"
              onClick={onClose}
              aria-label="Close file explorer"
            >
              <X className="h-4 w-4" />
            </Button>
          ) : null}
        </div>
      </div>

      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto p-2">
        {tree.length ? (
          <div className="space-y-0.5">{renderNodes(tree)}</div>
        ) : (
          <div className="px-3 py-8 text-center">
            <p className="text-xs text-slate-400">No files yet.</p>
            <Button variant="secondary" size="sm" className="mt-3" onClick={openNew}>
              <Plus className="h-3.5 w-3.5" />
              Create a file
            </Button>
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-slate-200 p-2 dark:border-white/10">
        <button
          type="button"
          onClick={openNew}
          className="flex w-full items-center gap-2 rounded-lg border border-dashed border-slate-300 px-2.5 py-2 text-xs font-semibold text-slate-500 transition hover:border-cyan-400/60 hover:text-slate-800 dark:border-white/15 dark:text-slate-400 dark:hover:border-cyan-400/40 dark:hover:text-slate-200"
        >
          <Plus className="h-3.5 w-3.5" />
          New file
        </button>
      </div>

      <Dialog
        open={newOpen}
        onOpenChange={setNewOpen}
        title="Create a file"
        description="Use a relative path such as components/card.html or assets/logo.svg."
        footer={
          <>
            <Button variant="secondary" size="md" onClick={() => setNewOpen(false)}>
              Cancel
            </Button>
            <Button size="md" onClick={submitNew}>
              Create file
            </Button>
          </>
        }
      >
        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
          File path
          <input
            autoFocus
            value={newPath}
            onChange={(event) => {
              setNewPath(event.target.value)
              setNewError('')
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') submitNew()
            }}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-mono text-sm text-slate-900 outline-none focus:border-cyan-400 dark:border-white/10 dark:bg-white/5 dark:text-white"
            placeholder="index.html"
          />
        </label>
        {newError ? (
          <p className="mt-2 text-xs font-medium text-red-500">{newError}</p>
        ) : null}
      </Dialog>

      <Dialog
        open={Boolean(renameId)}
        onOpenChange={(open) => {
          if (!open) setRenameId(null)
        }}
        title="Rename file"
        description="The file extension determines the editor language and preview handling."
        footer={
          <>
            <Button variant="secondary" size="md" onClick={() => setRenameId(null)}>
              Cancel
            </Button>
            <Button size="md" onClick={submitRename}>
              Rename
            </Button>
          </>
        }
      >
        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
          File path
          <input
            autoFocus
            value={renamePath}
            onChange={(event) => {
              setRenamePath(event.target.value)
              setRenameError('')
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') submitRename()
            }}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-mono text-sm text-slate-900 outline-none focus:border-cyan-400 dark:border-white/10 dark:bg-white/5 dark:text-white"
          />
        </label>
        {renameError ? (
          <p className="mt-2 text-xs font-medium text-red-500">{renameError}</p>
        ) : null}
      </Dialog>

      <Dialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null)
        }}
        title="Delete file?"
        description={
          deleteTarget
            ? `${deleteTarget.path} will be removed from this project. This cannot be undone.`
            : undefined
        }
        footer={
          <>
            <Button variant="secondary" size="md" onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="md"
              onClick={() => {
                if (deleteId) onDelete(deleteId)
                setDeleteId(null)
              }}
            >
              <Trash2 className="h-4 w-4" />
              Delete file
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          Export the project first if you want to keep a copy.
        </p>
      </Dialog>

      <Dialog
        open={Boolean(folderRenamePath)}
        onOpenChange={(open) => {
          if (!open) setFolderRenamePath(null)
        }}
        title="Rename folder"
        description="All files inside the folder move to the new path."
        footer={
          <>
            <Button variant="secondary" size="md" onClick={() => setFolderRenamePath(null)}>
              Cancel
            </Button>
            <Button size="md" onClick={submitFolderRename}>
              Rename folder
            </Button>
          </>
        }
      >
        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
          Folder path
          <input
            autoFocus
            value={folderRenameValue}
            onChange={(event) => {
              setFolderRenameValue(event.target.value)
              setFolderRenameError('')
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') submitFolderRename()
            }}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-mono text-sm text-slate-900 outline-none focus:border-cyan-400 dark:border-white/10 dark:bg-white/5 dark:text-white"
          />
        </label>
        {folderRenameError ? (
          <p className="mt-2 text-xs font-medium text-red-500">{folderRenameError}</p>
        ) : null}
      </Dialog>

      {onUploadFiles ? (
        <input
          ref={uploadInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(event) => {
            const selected = Array.from(event.target.files ?? [])
            event.target.value = ''
            if (selected.length) onUploadFiles(selected)
          }}
        />
      ) : null}
    </div>
  )
}
