import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type InputHTMLAttributes,
} from 'react'
import { useSearchParams } from 'react-router-dom'
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels'
import { Activity, Code2, Eye, Terminal } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { toast } from '../../components/ui/Toast'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { uid } from '../../lib/utils'
import { cn } from '../../lib/utils'
import { buildPreviewHtml } from '../compiler/buildPreview'
import { formatCode } from '../compiler/format'
import { exportProjectZip, exportStandaloneHtml } from '../export/exportProject'
import {
  importCodeFile,
  importFolder,
  importZip,
} from '../export/importProject'
import { ConsolePanel, type InspectorTab } from './ConsolePanel'
import { EditorPane } from './EditorPane'
import { FileExplorer } from './FileExplorer'
import { HelpDialog, type HelpTab } from './HelpDialog'
import { Paste2CodeDialog, type Paste2CodeResult } from './Paste2CodeDialog'
import { PreviewPane } from './PreviewPane'
import { StatusBar } from './StatusBar'
import { TemplateDialog } from './TemplateDialog'
import { TopBar } from './TopBar'
import { useWorkspaceStore } from './store'
import type {
  ConsoleEntry,
  ConsoleLevel,
  NetworkEntry,
  NetworkEvent,
  ProjectFile,
} from './types'

type MobileTab = 'code' | 'preview' | 'console' | 'network'
type ImportKind = 'zip' | 'folder' | 'html'

const mobileTabs: { key: MobileTab; label: string; icon: typeof Code2 }[] = [
  { key: 'code', label: 'Code', icon: Code2 },
  { key: 'preview', label: 'Preview', icon: Eye },
  { key: 'console', label: 'Console', icon: Terminal },
  { key: 'network', label: 'Network', icon: Activity },
]

export default function Workspace() {
  const project = useWorkspaceStore((state) => state.project)
  const setProjectName = useWorkspaceStore((state) => state.setProjectName)
  const setActiveFile = useWorkspaceStore((state) => state.setActiveFile)
  const updateFile = useWorkspaceStore((state) => state.updateFile)
  const addFile = useWorkspaceStore((state) => state.addFile)
  const renameFile = useWorkspaceStore((state) => state.renameFile)
  const deleteFile = useWorkspaceStore((state) => state.deleteFile)
  const loadTemplate = useWorkspaceStore((state) => state.loadTemplate)
  const importFiles = useWorkspaceStore((state) => state.importFiles)
  const resetProject = useWorkspaceStore((state) => state.resetProject)

  const [searchParams, setSearchParams] = useSearchParams()
  const isDesktop = useMediaQuery('(min-width: 1024px)')

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [mobileTab, setMobileTab] = useState<MobileTab>('code')
  const [consoleOpen, setConsoleOpen] = useState(true)
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('console')
  const [consoleEntries, setConsoleEntries] = useState<ConsoleEntry[]>([])
  const [networkEntries, setNetworkEntries] = useState<NetworkEntry[]>([])
  const [previewHtml, setPreviewHtml] = useState('')
  const [previewKey, setPreviewKey] = useState(0)
  const [saveState, setSaveState] = useState<'saved' | 'saving'>('saved')
  const [formatting, setFormatting] = useState(false)
  const [templateOpen, setTemplateOpen] = useState(false)
  const [pasteOpen, setPasteOpen] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [helpTab, setHelpTab] = useState<HelpTab>('guide')

  const initialRun = useRef(false)
  const saveInitialized = useRef(false)
  const zipInputRef = useRef<HTMLInputElement>(null)
  const folderInputRef = useRef<HTMLInputElement>(null)
  const htmlInputRef = useRef<HTMLInputElement>(null)

  const activeFile =
    project.files.find((file) => file.id === project.activeFileId) ??
    project.files[0] ??
    null

  const errorCount = consoleEntries.filter((entry) => entry.level === 'error').length
  const warnCount = consoleEntries.filter((entry) => entry.level === 'warn').length
  const networkFailedCount = networkEntries.filter(
    (entry) => entry.state === 'error',
  ).length

  const directoryProps = useMemo(
    () =>
      ({
        webkitdirectory: '',
        directory: '',
      }) as unknown as InputHTMLAttributes<HTMLInputElement>,
    [],
  )

  const applyProjectFiles = useCallback(
    (files: ProjectFile[], clearConsole = true) => {
      setPreviewHtml(buildPreviewHtml(files))
      setPreviewKey((value) => value + 1)
      if (clearConsole) {
        setConsoleEntries([])
        setNetworkEntries([])
      }
      if (!isDesktop) setMobileTab('preview')
    },
    [isDesktop],
  )

  const runProject = useCallback(() => {
    applyProjectFiles(project.files)
  }, [applyProjectFiles, project.files])

  useEffect(() => {
    if (initialRun.current) return
    initialRun.current = true
    setPreviewHtml(buildPreviewHtml(project.files))
    setPreviewKey(1)
  }, [project.files])

  useEffect(() => {
    const templateId = searchParams.get('template')
    if (!templateId) return

    if (loadTemplate(templateId)) {
      const next = useWorkspaceStore.getState().project
      applyProjectFiles(next.files)
      toast({
        title: 'Template loaded',
        description: next.name,
        variant: 'success',
      })
    }
    setSearchParams({}, { replace: true })
  }, [searchParams, setSearchParams, loadTemplate, applyProjectFiles])

  const handleNetworkEvent = useCallback((event: NetworkEvent) => {
    setNetworkEntries((current) => {
      if (event.action === 'start') {
        const entry: NetworkEntry = {
          id: event.id,
          kind: event.kind ?? 'fetch',
          method: event.method ?? 'GET',
          url: event.url ?? '',
          startedAt: event.startedAt ?? Date.now(),
          state: 'pending',
        }
        return [...current.slice(-199), entry]
      }

      if (event.action === 'body') {
        return current.map((entry) =>
          entry.id === event.id
            ? { ...entry, bodyPreview: event.bodyPreview }
            : entry,
        )
      }

      return current.map((entry) => {
        if (entry.id !== event.id) return entry
        const failed =
          Boolean(event.error) ||
          event.status === 0 ||
          (typeof event.status === 'number' && event.status >= 400)
        return {
          ...entry,
          state: failed ? 'error' : 'success',
          status: event.status,
          statusText: event.statusText,
          duration: event.duration,
          size: event.size,
          error: event.error,
          contentType: event.contentType,
          bodyPreview: event.bodyPreview,
        }
      })
    })
  }, [])

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const data = event.data as
        | {
            source?: string
            type?: string
            message?: string
            network?: NetworkEvent
          }
        | null
      if (!data || data.source !== 'drp-preview') return

      if (data.type === 'network' && data.network) {
        handleNetworkEvent(data.network)
        return
      }

      if (data.type === 'clear') {
        setConsoleEntries([])
        return
      }

      const levels: ConsoleLevel[] = ['log', 'info', 'warn', 'error', 'system']
      const level = levels.includes(data.type as ConsoleLevel)
        ? (data.type as ConsoleLevel)
        : 'log'

      setConsoleEntries((current) => [
        ...current.slice(-399),
        {
          id: uid('console'),
          level,
          message: String(data.message ?? ''),
          timestamp: Date.now(),
        },
      ])
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [handleNetworkEvent])

  useEffect(() => {
    if (!saveInitialized.current) {
      saveInitialized.current = true
      return
    }
    setSaveState('saving')
    const timer = window.setTimeout(() => setSaveState('saved'), 600)
    return () => window.clearTimeout(timer)
  }, [project])

  const handleSave = useCallback(() => {
    setSaveState('saved')
    toast({
      title: 'Project saved locally',
      description: 'Your project is stored in this browser.',
      variant: 'success',
    })
  }, [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const modifier = event.metaKey || event.ctrlKey
      if (!modifier) return
      if (event.key === 'Enter') {
        event.preventDefault()
        runProject()
      }
      if (event.key.toLowerCase() === 's') {
        event.preventDefault()
        handleSave()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [runProject, handleSave])

  const handleCreateFile = (path: string) => {
    const file = addFile(path)
    if (!file) {
      toast({ title: 'Could not create file', variant: 'error' })
      return
    }
    toast({ title: 'File created', description: file.path, variant: 'success' })
  }

  const handleRenameFile = (id: string, path: string) => {
    const ok = renameFile(id, path)
    if (ok) {
      toast({ title: 'File renamed', description: path, variant: 'success' })
    } else {
      toast({
        title: 'Rename failed',
        description: 'A file with that path already exists.',
        variant: 'error',
      })
    }
    return ok
  }

  const handleDeleteFile = (id: string) => {
    if (project.files.length <= 1) {
      toast({
        title: 'Keep at least one file',
        description: 'Create another file before deleting this one.',
        variant: 'warning',
      })
      return
    }
    const file = project.files.find((item) => item.id === id)
    deleteFile(id)
    toast({
      title: 'File deleted',
      description: file?.path,
      variant: 'default',
    })
  }

  const handleFormat = async () => {
    if (!activeFile) return
    if (!['html', 'css', 'js', 'json', 'svg'].includes(activeFile.language)) {
      toast({
        title: 'Formatting is not available',
        description: 'Try an HTML, CSS, JavaScript, JSON or SVG file.',
        variant: 'warning',
      })
      return
    }
    setFormatting(true)
    try {
      const formatted = await formatCode(activeFile.content, activeFile.language)
      updateFile(activeFile.id, formatted)
      toast({
        title: 'File formatted',
        description: activeFile.path,
        variant: 'success',
      })
    } finally {
      setFormatting(false)
    }
  }

  const handleImport = async (kind: ImportKind) => {
    try {
      let result
      if (kind === 'zip') {
        const file = zipInputRef.current?.files?.[0]
        if (!file) return
        result = await importZip(file)
      } else if (kind === 'folder') {
        const files = folderInputRef.current?.files
        if (!files?.length) return
        result = await importFolder(files)
      } else {
        const file = htmlInputRef.current?.files?.[0]
        if (!file) return
        result = await importCodeFile(file)
      }

      if (!result.files.length) {
        toast({
          title: 'Nothing imported',
          description: result.warnings[0] ?? 'No supported files were found.',
          variant: 'error',
        })
        return
      }

      importFiles(result.files, result.name)
      const next = useWorkspaceStore.getState().project
      applyProjectFiles(next.files)
      toast({
        title: 'Project imported',
        description: `${result.files.length} files from ${result.name}`,
        variant: 'success',
      })
      if (result.warnings.length) {
        toast({
          title: 'Some files were skipped',
          description: result.warnings[0],
          variant: 'warning',
        })
      }
      setSidebarOpen(false)
    } catch (error) {
      toast({
        title: 'Import failed',
        description:
          error instanceof Error ? error.message : 'Check the file and try again.',
        variant: 'error',
      })
    } finally {
      if (zipInputRef.current) zipInputRef.current.value = ''
      if (folderInputRef.current) folderInputRef.current.value = ''
      if (htmlInputRef.current) htmlInputRef.current.value = ''
    }
  }

  const handleExportZip = async () => {
    try {
      await exportProjectZip(project)
      toast({
        title: 'Zip exported',
        description: 'Your project download should begin shortly.',
        variant: 'success',
      })
    } catch {
      toast({ title: 'Export failed', variant: 'error' })
    }
  }

  const handleExportHtml = () => {
    try {
      exportStandaloneHtml(project)
      toast({
        title: 'HTML exported',
        description: 'A standalone preview file was downloaded.',
        variant: 'success',
      })
    } catch {
      toast({ title: 'Export failed', variant: 'error' })
    }
  }

  const handleSelectTemplate = (id: string) => {
    if (!loadTemplate(id)) return
    const next = useWorkspaceStore.getState().project
    applyProjectFiles(next.files)
    setTemplateOpen(false)
    toast({
      title: 'Template loaded',
      description: next.name,
      variant: 'success',
    })
  }

  const handlePasteApply = (result: Paste2CodeResult, mode: 'replace' | 'add') => {
    if (mode === 'replace') {
      importFiles(
        [
          { path: 'index.html', content: result.html },
          { path: 'style.css', content: result.css },
          { path: 'script.js', content: result.js },
        ],
        'Pasted component',
      )
    } else {
      const htmlFile = project.files.find((file) => file.path === 'index.html')
      if (htmlFile) {
        const doc = new DOMParser().parseFromString(result.html, 'text/html')
        const body = doc.body.innerHTML
        updateFile(
          htmlFile.id,
          htmlFile.content.replace(/<\/body>/i, `${body}\n</body>`),
        )
        setActiveFile(htmlFile.id)
      } else {
        addFile('index.html', result.html)
      }

      const cssFile = project.files.find((file) => file.path === 'style.css')
      if (cssFile && result.css) {
        updateFile(cssFile.id, `${cssFile.content}\n\n${result.css}`)
      } else if (result.css) {
        addFile('style.css', result.css)
      }

      const jsFile = project.files.find((file) => file.path === 'script.js')
      if (jsFile && result.js) {
        updateFile(jsFile.id, `${jsFile.content}\n\n${result.js}`)
      } else if (result.js) {
        addFile('script.js', result.js)
      }
    }

    const next = useWorkspaceStore.getState().project
    applyProjectFiles(next.files)
    toast({
      title: 'Paste2Code complete',
      description:
        mode === 'replace'
          ? 'The project was replaced with the converted component.'
          : 'Converted files were added to your project.',
      variant: 'success',
    })
  }

  const handleReset = () => {
    resetProject()
    const next = useWorkspaceStore.getState().project
    applyProjectFiles(next.files)
    setResetOpen(false)
    toast({
      title: 'Project reset',
      description: 'The starter project is ready.',
      variant: 'success',
    })
  }

  const handleToggleConsole = () => {
    if (!isDesktop) {
      setConsoleOpen(true)
      setMobileTab('console')
      setInspectorTab('console')
      return
    }
    setConsoleOpen((value) => !value)
  }

  const handleCloseConsole = () => {
    setConsoleOpen(false)
    if (!isDesktop) setMobileTab('code')
  }

  const handleOpenNetwork = () => {
    setInspectorTab('network')
    setConsoleOpen(true)
    if (!isDesktop) setMobileTab('network')
  }

  const handleOpenConsole = () => {
    setInspectorTab('console')
    setConsoleOpen(true)
    if (!isDesktop) setMobileTab('console')
  }

  const selectMobileTab = (tab: MobileTab) => {
    setMobileTab(tab)
    if (tab === 'console') {
      setConsoleOpen(true)
      setInspectorTab('console')
    }
    if (tab === 'network') {
      setConsoleOpen(true)
      setInspectorTab('network')
    }
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-slate-100 text-slate-900 dark:bg-ink dark:text-slate-100">
      <TopBar
        projectName={project.name}
        onProjectNameChange={setProjectName}
        onSave={handleSave}
        onRun={runProject}
        onOpenTemplates={() => setTemplateOpen(true)}
        onOpenPaste={() => setPasteOpen(true)}
        onOpenHelp={(tab) => {
          setHelpTab(tab)
          setHelpOpen(true)
        }}
        onOpenConsole={handleOpenConsole}
        onOpenNetwork={handleOpenNetwork}
        onImportZip={() => void handleImport('zip')}
        onImportFolder={() => void handleImport('folder')}
        onImportHtml={() => void handleImport('html')}
        onExportZip={() => void handleExportZip()}
        onExportHtml={handleExportHtml}
        onReset={() => setResetOpen(true)}
        onToggleSidebar={() => setSidebarOpen(true)}
        saveState={saveState}
      />

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-60 shrink-0 border-r border-slate-200 dark:border-white/10 lg:block">
          <FileExplorer
            files={project.files}
            activeFileId={activeFile?.id ?? ''}
            onSelect={setActiveFile}
            onCreate={handleCreateFile}
            onRename={handleRenameFile}
            onDelete={handleDeleteFile}
          />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {isDesktop ? (
            <PanelGroup direction="vertical" className="min-h-0 flex-1">
              <Panel defaultSize={consoleOpen ? 68 : 100} minSize={25}>
                <PanelGroup direction="horizontal" className="h-full">
                  <Panel defaultSize={52} minSize={25}>
                    <EditorPane
                      file={activeFile}
                      onChange={(value) => {
                        if (activeFile) updateFile(activeFile.id, value)
                      }}
                      onFormat={() => void handleFormat()}
                      formatting={formatting}
                    />
                  </Panel>
                  <PanelResizeHandle className="w-1 bg-slate-200 transition hover:bg-cyan-400/60 dark:bg-white/10" />
                  <Panel defaultSize={48} minSize={25}>
                    <PreviewPane
                      html={previewHtml}
                      previewKey={previewKey}
                      onRefresh={runProject}
                    />
                  </Panel>
                </PanelGroup>
              </Panel>

              {consoleOpen ? (
                <>
                  <PanelResizeHandle className="h-1 bg-slate-200 transition hover:bg-cyan-400/60 dark:bg-white/10" />
                  <Panel defaultSize={32} minSize={12}>
                    <ConsolePanel
                      entries={consoleEntries}
                      networkEntries={networkEntries}
                      activeTab={inspectorTab}
                      onTabChange={setInspectorTab}
                      onClear={() => setConsoleEntries([])}
                      onClearNetwork={() => setNetworkEntries([])}
                      onClose={handleCloseConsole}
                    />
                  </Panel>
                </>
              ) : null}
            </PanelGroup>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex h-10 shrink-0 items-center gap-1 border-b border-slate-200 bg-white px-2 dark:border-white/10 dark:bg-ink">
                {mobileTabs.map((tab) => {
                  const Icon = tab.icon
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => selectMobileTab(tab.key)}
                      className={cn(
                        'inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-bold transition',
                        mobileTab === tab.key
                          ? 'bg-cyan-400/10 text-cyan-700 dark:text-cyan-300'
                          : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/5',
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {tab.label}
                    </button>
                  )
                })}
              </div>

              <div className="min-h-0 flex-1">
                {mobileTab === 'code' ? (
                  <EditorPane
                    file={activeFile}
                    onChange={(value) => {
                      if (activeFile) updateFile(activeFile.id, value)
                    }}
                    onFormat={() => void handleFormat()}
                    formatting={formatting}
                  />
                ) : null}
                {mobileTab === 'preview' ? (
                  <PreviewPane
                    html={previewHtml}
                    previewKey={previewKey}
                    onRefresh={runProject}
                  />
                ) : null}
                {mobileTab === 'console' || mobileTab === 'network' ? (
                  <ConsolePanel
                    entries={consoleEntries}
                    networkEntries={networkEntries}
                    activeTab={inspectorTab}
                    onTabChange={setInspectorTab}
                    onClear={() => setConsoleEntries([])}
                    onClearNetwork={() => setNetworkEntries([])}
                    onClose={handleCloseConsole}
                  />
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>

      <StatusBar
        file={activeFile}
        saveState={saveState}
        consoleOpen={consoleOpen}
        errorCount={errorCount}
        warnCount={warnCount}
        networkCount={networkEntries.length}
        networkFailedCount={networkFailedCount}
        onToggleConsole={handleToggleConsole}
        onOpenNetwork={handleOpenNetwork}
      />

      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] border-r border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-surface">
            <FileExplorer
              files={project.files}
              activeFileId={activeFile?.id ?? ''}
              onSelect={setActiveFile}
              onCreate={handleCreateFile}
              onRename={handleRenameFile}
              onDelete={handleDeleteFile}
              onClose={() => setSidebarOpen(false)}
            />
          </div>
        </div>
      ) : null}

      <TemplateDialog
        open={templateOpen}
        onOpenChange={setTemplateOpen}
        onSelect={handleSelectTemplate}
      />
      <Paste2CodeDialog
        open={pasteOpen}
        onOpenChange={setPasteOpen}
        onApply={handlePasteApply}
      />
      <HelpDialog
        open={helpOpen}
        onOpenChange={setHelpOpen}
        tab={helpTab}
        onTabChange={setHelpTab}
      />
      <Dialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset project?"
        description="This replaces the current project with the starter template. Export your work first if you want to keep it."
        footer={
          <>
            <Button variant="secondary" size="md" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" size="md" onClick={handleReset}>
              Reset project
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          Files that are not exported will be lost. Local autosave will be
          overwritten with the starter project.
        </p>
      </Dialog>

      <input
        ref={zipInputRef}
        type="file"
        accept=".zip,application/zip"
        className="hidden"
        onChange={() => void handleImport('zip')}
      />
      <input
        ref={folderInputRef}
        type="file"
        multiple
        className="hidden"
        {...directoryProps}
        onChange={() => void handleImport('folder')}
      />
      <input
        ref={htmlInputRef}
        type="file"
        accept=".html,.htm,text/html"
        className="hidden"
        onChange={() => void handleImport('html')}
      />
    </div>
  )
}
