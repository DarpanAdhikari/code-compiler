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
import {
  Activity,
  BookOpen,
  BookmarkPlus,
  CircleHelp,
  Code2,
  Download,
  Eye,
  FileArchive,
  FileCode2,
  FolderUp,
  Github,
  History,
  Info,
  Keyboard,
  LayoutTemplate,
  Play,
  Save,
  Terminal,
  Wand2,
  Zap,
} from 'lucide-react'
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
  type ImportResult,
} from '../export/importProject'
import { readAssetFiles } from './assets'
import { CommandPalette, type PaletteCommand } from './CommandPalette'
import { ConsolePanel, type InspectorTab } from './ConsolePanel'
import {
  createCustomTemplate,
  loadCustomTemplates,
  persistCustomTemplates,
} from './customTemplates'
import { EditorPane } from './EditorPane'
import { FileExplorer } from './FileExplorer'
import { GitHubImportDialog } from './GitHubImportDialog'
import { HelpDialog, type HelpTab } from './HelpDialog'
import { HistoryDialog } from './HistoryDialog'
import {
  createSnapshot,
  limitSnapshots,
  loadSnapshots,
  persistSnapshots,
  snapshotFilesEqual,
  type ProjectSnapshot,
} from './history'
import { MockResponseDialog, type MockDraft } from './MockResponseDialog'
import { Paste2CodeDialog, type Paste2CodeResult } from './Paste2CodeDialog'
import { PreviewPane } from './PreviewPane'
import { SaveTemplateDialog } from './SaveTemplateDialog'
import { StatusBar } from './StatusBar'
import { TemplateDialog } from './TemplateDialog'
import { TopBar } from './TopBar'
import { useWorkspaceStore } from './store'
import type {
  ConsoleEntry,
  ConsoleLevel,
  ConsoleSource,
  MockRule,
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

interface PreviewMessage {
  source?: string
  type?: string
  message?: string
  network?: NetworkEvent
  args?: ConsoleEntry['args']
  stack?: string
  filename?: string
  line?: number
  column?: number
  id?: string
  ok?: boolean
}

function readBooleanPreference(key: string, fallback: boolean) {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === '1') return true
    if (raw === '0') return false
  } catch {
    // Ignore storage access errors.
  }
  return fallback
}

function readStoredEntries<T>(key: string): T[] {
  if (typeof window === 'undefined') return []
  try {
    if (window.localStorage.getItem('drp-preserve-log') === '0') return []
    const raw = window.sessionStorage.getItem(key)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as T[]) : []
  } catch {
    return []
  }
}

function errorSourceFromMessage(data: PreviewMessage): ConsoleSource | undefined {
  const stack = typeof data.stack === 'string' ? data.stack : ''
  const stackMatch = stack.match(/drp\/([^\s):]+):(\d+):(\d+)/)
  if (stackMatch) {
    try {
      return {
        file: decodeURIComponent(stackMatch[1]),
        line: Number(stackMatch[2]),
        column: Number(stackMatch[3]),
      }
    } catch {
      // Ignore malformed source URLs.
    }
  }

  const filename = typeof data.filename === 'string' ? data.filename : ''
  const marker = filename.indexOf('drp/')
  if (marker >= 0) {
    const [encoded, line, column] = filename.slice(marker + 4).split(':')
    if (encoded) {
      try {
        return {
          file: decodeURIComponent(encoded),
          line: line ? Number(line) : data.line,
          column: column ? Number(column) : data.column,
        }
      } catch {
        // Ignore malformed source URLs.
      }
    }
  }

  return undefined
}

export default function Workspace() {
  const project = useWorkspaceStore((state) => state.project)
  const setProjectName = useWorkspaceStore((state) => state.setProjectName)
  const setActiveFile = useWorkspaceStore((state) => state.setActiveFile)
  const updateFile = useWorkspaceStore((state) => state.updateFile)
  const addFile = useWorkspaceStore((state) => state.addFile)
  const addFiles = useWorkspaceStore((state) => state.addFiles)
  const renameFile = useWorkspaceStore((state) => state.renameFile)
  const renameFolder = useWorkspaceStore((state) => state.renameFolder)
  const deleteFile = useWorkspaceStore((state) => state.deleteFile)
  const loadTemplate = useWorkspaceStore((state) => state.loadTemplate)
  const loadProjectTemplate = useWorkspaceStore((state) => state.loadProjectTemplate)
  const importFiles = useWorkspaceStore((state) => state.importFiles)
  const resetProject = useWorkspaceStore((state) => state.resetProject)

  const [searchParams, setSearchParams] = useSearchParams()
  const isDesktop = useMediaQuery('(min-width: 1024px)')

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [mobileTab, setMobileTab] = useState<MobileTab>('code')
  const [consoleOpen, setConsoleOpen] = useState(true)
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('console')
  const [consoleEntries, setConsoleEntries] = useState<ConsoleEntry[]>(() =>
    readStoredEntries<ConsoleEntry>('drp-console-log'),
  )
  const [networkEntries, setNetworkEntries] = useState<NetworkEntry[]>(() =>
    readStoredEntries<NetworkEntry>('drp-network-log'),
  )
  const [previewHtml, setPreviewHtml] = useState('')
  const [previewKey, setPreviewKey] = useState(0)
  const [saveState, setSaveState] = useState<'saved' | 'saving'>('saved')
  const [formatting, setFormatting] = useState(false)
  const [templateOpen, setTemplateOpen] = useState(false)
  const [saveTemplateOpen, setSaveTemplateOpen] = useState(false)
  const [githubOpen, setGithubOpen] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const [pasteOpen, setPasteOpen] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [helpTab, setHelpTab] = useState<HelpTab>('guide')
  const [autoRun, setAutoRun] = useState(() => readBooleanPreference('drp-auto-run', false))
  const [preserveLog, setPreserveLog] = useState(() =>
    readBooleanPreference('drp-preserve-log', true),
  )
  const [snapshots, setSnapshots] = useState<ProjectSnapshot[]>([])
  const [customTemplates, setCustomTemplates] = useState(() => loadCustomTemplates())
  const [mockOpen, setMockOpen] = useState(false)
  const [mockTarget, setMockTarget] = useState<NetworkEntry | null>(null)
  const [mockRules, setMockRules] = useState<MockRule[]>([])
  const [editorReveal, setEditorReveal] = useState<{
    fileId: string
    line: number
    column?: number
    key: number
  } | null>(null)

  const initialRun = useRef(false)
  const autoRunReady = useRef(false)
  const saveInitialized = useRef(false)
  const previewFrameRef = useRef<HTMLIFrameElement | null>(null)
  const snapshotsRef = useRef<ProjectSnapshot[]>([])
  const mockRulesRef = useRef<MockRule[]>([])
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

  const postToPreview = useCallback((message: Record<string, unknown>) => {
    const target = previewFrameRef.current?.contentWindow
    if (!target) return false
    target.postMessage(message, '*')
    return true
  }, [])

  useEffect(() => {
    let mounted = true
    void loadSnapshots().then((stored) => {
      if (!mounted) return
      const current = snapshotsRef.current
      const merged = current.length
        ? limitSnapshots(
            [...current, ...stored.filter((item) => !current.some((s) => s.id === item.id))].sort(
              (a, b) => b.timestamp - a.timestamp,
            ),
          )
        : stored
      snapshotsRef.current = merged
      setSnapshots(merged)
    })
    return () => {
      mounted = false
    }
  }, [])

  const captureSnapshot = useCallback(
    (reason: string) => {
      const snapshot = createSnapshot(project, reason)
      const existing = snapshotsRef.current
      if (existing[0] && snapshotFilesEqual(existing[0], snapshot)) return
      const next = limitSnapshots([snapshot, ...existing])
      snapshotsRef.current = next
      setSnapshots(next)
      void persistSnapshots(next).then((saved) => {
        if (!saved) {
          toast({
            title: 'Version history could not be saved',
            description: 'Browser storage is full. Export the project to keep a copy.',
            variant: 'warning',
          })
        }
      })
    },
    [project],
  )

  const applyProjectFiles = useCallback(
    (
      files: ProjectFile[],
      clearConsole = true,
      options?: { keepTab?: boolean },
    ) => {
      setPreviewHtml(buildPreviewHtml(files))
      setPreviewKey((value) => value + 1)
      if (clearConsole) {
        setConsoleEntries([])
        setNetworkEntries([])
      }
      if (!isDesktop && !options?.keepTab) setMobileTab('preview')
    },
    [isDesktop],
  )

  const runProject = useCallback(() => {
    captureSnapshot('Run')
    applyProjectFiles(project.files, !preserveLog)
  }, [applyProjectFiles, captureSnapshot, preserveLog, project.files])

  useEffect(() => {
    if (initialRun.current) return
    initialRun.current = true
    setPreviewHtml(buildPreviewHtml(project.files))
    setPreviewKey(1)
  }, [project.files])

  useEffect(() => {
    if (!autoRun) {
      autoRunReady.current = false
      return
    }
    if (!autoRunReady.current) {
      autoRunReady.current = true
      return
    }
    const timer = window.setTimeout(() => {
      applyProjectFiles(project.files, false, { keepTab: true })
    }, 600)
    return () => window.clearTimeout(timer)
  }, [autoRun, applyProjectFiles, project.files])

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
          requestHeaders: event.requestHeaders,
          requestBody: event.requestBody,
          mocked: event.mocked,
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
          requestHeaders: event.requestHeaders ?? entry.requestHeaders,
          responseHeaders: event.responseHeaders ?? entry.responseHeaders,
          requestBody: event.requestBody ?? entry.requestBody,
          mocked: event.mocked ?? entry.mocked,
        }
      })
    })
  }, [])

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const frame = previewFrameRef.current
      if (frame && event.source && event.source !== frame.contentWindow) return
      const data = event.data as PreviewMessage | null
      if (!data || data.source !== 'drp-preview') return

      if (data.type === 'network' && data.network) {
        handleNetworkEvent(data.network)
        return
      }

      if (data.type === 'clear') {
        setConsoleEntries([])
        return
      }

      if (data.type === 'system') {
        postToPreview({
          source: 'drp-host',
          type: 'mock',
          rules: mockRulesRef.current,
        })
      }

      if (data.type === 'eval-result') {
        const ok = data.ok !== false
        setConsoleEntries((current) => [
          ...current.slice(-399),
          {
            id: uid('console'),
            level: ok ? 'log' : 'error',
            message: String(data.message ?? ''),
            timestamp: Date.now(),
            args: data.args,
          },
        ])
        return
      }

      const levels: ConsoleLevel[] = ['log', 'info', 'warn', 'error', 'system']
      const level = levels.includes(data.type as ConsoleLevel)
        ? (data.type as ConsoleLevel)
        : 'log'
      const source = data.type === 'error' ? errorSourceFromMessage(data) : undefined

      setConsoleEntries((current) => [
        ...current.slice(-399),
        {
          id: uid('console'),
          level,
          message: String(data.message ?? ''),
          timestamp: Date.now(),
          args: data.args,
          source,
        },
      ])
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [handleNetworkEvent, postToPreview])

  useEffect(() => {
    if (!saveInitialized.current) {
      saveInitialized.current = true
      return
    }
    setSaveState('saving')
    const timer = window.setTimeout(() => setSaveState('saved'), 600)
    return () => window.clearTimeout(timer)
  }, [project])

  useEffect(() => {
    try {
      window.localStorage.setItem('drp-auto-run', autoRun ? '1' : '0')
    } catch {
      // Ignore storage access errors.
    }
  }, [autoRun])

  useEffect(() => {
    try {
      window.localStorage.setItem('drp-preserve-log', preserveLog ? '1' : '0')
    } catch {
      // Ignore storage access errors.
    }
    try {
      if (preserveLog) {
        window.sessionStorage.setItem('drp-console-log', JSON.stringify(consoleEntries))
        window.sessionStorage.setItem('drp-network-log', JSON.stringify(networkEntries))
      } else {
        window.sessionStorage.removeItem('drp-console-log')
        window.sessionStorage.removeItem('drp-network-log')
      }
    } catch {
      // Session storage can be unavailable or full; logging should keep working.
    }
  }, [preserveLog, consoleEntries, networkEntries])

  const handleSave = useCallback(() => {
    setSaveState('saved')
    captureSnapshot('Save')
    toast({
      title: 'Project saved locally',
      description: 'Your project is stored in this browser.',
      variant: 'success',
    })
  }, [captureSnapshot])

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
      if (event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setCommandOpen(true)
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

  const handleRenameFolder = (path: string, newPath: string) => {
    const ok = renameFolder(path, newPath)
    if (ok) {
      toast({ title: 'Folder renamed', description: newPath, variant: 'success' })
    } else {
      toast({
        title: 'Rename failed',
        description: 'A file with that path already exists.',
        variant: 'error',
      })
    }
    return ok
  }

  const handleUploadFiles = async (incoming: File[]) => {
    try {
      const result = await readAssetFiles(incoming)
      if (!result.files.length) {
        toast({
          title: 'Nothing uploaded',
          description: result.warnings[0] ?? 'No supported files were selected.',
          variant: 'error',
        })
        return
      }
      const created = addFiles(result.files)
      toast({
        title: 'Assets added',
        description: `${created.length} file${created.length === 1 ? '' : 's'} added to the project.`,
        variant: 'success',
      })
      if (result.warnings.length) {
        toast({
          title: 'Some files were skipped',
          description: result.warnings[0],
          variant: 'warning',
        })
      }
    } catch (error) {
      toast({
        title: 'Upload failed',
        description:
          error instanceof Error ? error.message : 'The selected files could not be read.',
        variant: 'error',
      })
    }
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

  const applyImportResult = useCallback(
    (result: ImportResult) => {
      if (!result.files.length) {
        toast({
          title: 'Nothing imported',
          description: result.warnings[0] ?? 'No supported files were found.',
          variant: 'error',
        })
        return false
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
      return true
    },
    [applyProjectFiles, importFiles],
  )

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

      applyImportResult(result)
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
    const custom = customTemplates.find((template) => template.id === id)
    if (custom) {
      loadProjectTemplate(custom)
    } else if (!loadTemplate(id)) {
      return
    }
    const next = useWorkspaceStore.getState().project
    applyProjectFiles(next.files)
    setTemplateOpen(false)
    toast({
      title: 'Template loaded',
      description: next.name,
      variant: 'success',
    })
  }

  const handleSaveTemplate = (name: string, description: string) => {
    const template = createCustomTemplate(project, name, description)
    const next = [template, ...customTemplates]
    if (!persistCustomTemplates(next)) {
      toast({
        title: 'Template could not be saved',
        description: 'Browser storage is full. Export the project to keep a copy.',
        variant: 'error',
      })
      return
    }
    setCustomTemplates(next)
    setSaveTemplateOpen(false)
    toast({
      title: 'Template saved',
      description: template.name,
      variant: 'success',
    })
  }

  const handleDeleteCustomTemplate = (id: string) => {
    const next = customTemplates.filter((template) => template.id !== id)
    persistCustomTemplates(next)
    setCustomTemplates(next)
    toast({ title: 'Custom template deleted', variant: 'default' })
  }

  const handleOpenSource = (filePath: string, line?: number, column?: number) => {
    const file =
      project.files.find((entry) => entry.path === filePath) ??
      project.files.find(
        (entry) => entry.path.endsWith(`/${filePath}`) || filePath.endsWith(`/${entry.path}`),
      )
    if (!file) {
      toast({
        title: 'Source file not found',
        description: filePath,
        variant: 'warning',
      })
      return
    }
    setActiveFile(file.id)
    if (!isDesktop) setMobileTab('code')
    setEditorReveal({
      fileId: file.id,
      line: line ?? 1,
      column,
      key: Date.now(),
    })
  }

  const handleEvaluate = (expression: string) => {
    const sent = postToPreview({
      source: 'drp-host',
      type: 'evaluate',
      id: uid('eval'),
      expression,
    })
    if (!sent) {
      toast({
        title: 'Preview is not ready',
        description: 'Open the preview or press Run before evaluating an expression.',
        variant: 'warning',
      })
      return
    }
    setConsoleEntries((current) => [
      ...current.slice(-399),
      {
        id: uid('console'),
        level: 'info',
        message: `› ${expression}`,
        timestamp: Date.now(),
      },
    ])
  }

  const handleReplay = (entry: NetworkEntry) => {
    const sent = postToPreview({
      source: 'drp-host',
      type: 'replay',
      method: entry.method,
      url: entry.url,
      headers: entry.requestHeaders ?? {},
      body: entry.requestBody,
    })
    if (!sent) {
      toast({
        title: 'Preview is not ready',
        description: 'Open the preview or press Run before replaying a request.',
        variant: 'warning',
      })
    }
  }

  const handleOpenMock = (entry: NetworkEntry) => {
    setMockTarget(entry)
    setMockOpen(true)
  }

  const handleSaveMock = (values: MockDraft, replay: boolean) => {
    if (!mockTarget) return
    const existing = mockRules.find(
      (rule) => rule.method === mockTarget.method && rule.url === mockTarget.url,
    )
    const rule: MockRule = {
      id: existing?.id ?? uid('mock'),
      method: mockTarget.method,
      url: mockTarget.url,
      status: values.status,
      contentType: values.contentType,
      body: values.body,
      delayMs: values.delayMs,
      enabled: true,
    }
    const next = [
      ...mockRules.filter(
        (item) => !(item.method === rule.method && item.url === rule.url),
      ),
      rule,
    ]
    setMockRules(next)
    mockRulesRef.current = next
    postToPreview({ source: 'drp-host', type: 'mock', rules: next })
    setMockOpen(false)
    toast({
      title: 'Mock response saved',
      description: `${rule.method} ${rule.url}`,
      variant: 'success',
    })
    if (replay) {
      window.setTimeout(() => handleReplay(mockTarget), 0)
    }
  }

  const handleRestoreSnapshot = (snapshot: ProjectSnapshot) => {
    captureSnapshot('Before restore')
    importFiles(snapshot.files, snapshot.name)
    const next = useWorkspaceStore.getState().project
    applyProjectFiles(next.files)
    toast({
      title: 'Snapshot restored',
      description: snapshot.reason,
      variant: 'success',
    })
  }

  const handleDeleteSnapshot = (id: string) => {
    const next = snapshotsRef.current.filter((snapshot) => snapshot.id !== id)
    snapshotsRef.current = next
    setSnapshots(next)
    void persistSnapshots(next)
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

  const existingMockRule = mockTarget
    ? mockRules.find(
        (rule) => rule.method === mockTarget.method && rule.url === mockTarget.url,
      ) ?? null
    : null

  const paletteCommands: PaletteCommand[] = [
    {
      id: 'run',
      title: 'Run project',
      group: 'Workspace',
      hint: 'Ctrl/Cmd+Enter',
      icon: <Play className="h-3.5 w-3.5" />,
      run: runProject,
    },
    {
      id: 'auto-run',
      title: autoRun ? 'Disable auto-run preview' : 'Enable auto-run preview',
      group: 'Workspace',
      icon: <Zap className="h-3.5 w-3.5" />,
      run: () => setAutoRun((value) => !value),
    },
    {
      id: 'save',
      title: 'Save project',
      group: 'Workspace',
      hint: 'Ctrl/Cmd+S',
      icon: <Save className="h-3.5 w-3.5" />,
      run: handleSave,
    },
    {
      id: 'templates',
      title: 'Open templates',
      group: 'Project',
      icon: <LayoutTemplate className="h-3.5 w-3.5" />,
      run: () => setTemplateOpen(true),
    },
    {
      id: 'save-template',
      title: 'Save current project as template',
      group: 'Project',
      icon: <BookmarkPlus className="h-3.5 w-3.5" />,
      run: () => setSaveTemplateOpen(true),
    },
    {
      id: 'paste',
      title: 'Open Paste2Code',
      group: 'Project',
      icon: <Wand2 className="h-3.5 w-3.5" />,
      run: () => setPasteOpen(true),
    },
    {
      id: 'import-zip',
      title: 'Import zip project',
      group: 'Project',
      icon: <FileArchive className="h-3.5 w-3.5" />,
      run: () => void handleImport('zip'),
    },
    {
      id: 'import-folder',
      title: 'Import folder',
      group: 'Project',
      icon: <FolderUp className="h-3.5 w-3.5" />,
      run: () => void handleImport('folder'),
    },
    {
      id: 'import-html',
      title: 'Import HTML component',
      group: 'Project',
      icon: <FileCode2 className="h-3.5 w-3.5" />,
      run: () => void handleImport('html'),
    },
    {
      id: 'import-github',
      title: 'Import from GitHub repository',
      group: 'Project',
      icon: <Github className="h-3.5 w-3.5" />,
      run: () => setGithubOpen(true),
    },
    {
      id: 'export-zip',
      title: 'Export zip',
      group: 'Project',
      icon: <Download className="h-3.5 w-3.5" />,
      run: () => void handleExportZip(),
    },
    {
      id: 'export-html',
      title: 'Export standalone HTML',
      group: 'Project',
      icon: <FileCode2 className="h-3.5 w-3.5" />,
      run: handleExportHtml,
    },
    {
      id: 'history',
      title: 'Open version history',
      group: 'Project',
      icon: <History className="h-3.5 w-3.5" />,
      run: () => setHistoryOpen(true),
    },
    {
      id: 'console',
      title: 'Show console',
      group: 'View',
      icon: <Terminal className="h-3.5 w-3.5" />,
      run: handleOpenConsole,
    },
    {
      id: 'network',
      title: 'Show network inspector',
      group: 'View',
      icon: <Activity className="h-3.5 w-3.5" />,
      run: handleOpenNetwork,
    },
    {
      id: 'help-guide',
      title: 'Open documentation',
      group: 'Help',
      icon: <BookOpen className="h-3.5 w-3.5" />,
      run: () => {
        setHelpTab('guide')
        setHelpOpen(true)
      },
    },
    {
      id: 'help-faq',
      title: 'Open FAQ',
      group: 'Help',
      icon: <CircleHelp className="h-3.5 w-3.5" />,
      run: () => {
        setHelpTab('faq')
        setHelpOpen(true)
      },
    },
    {
      id: 'help-shortcuts',
      title: 'Show keyboard shortcuts',
      group: 'Help',
      icon: <Keyboard className="h-3.5 w-3.5" />,
      run: () => {
        setHelpTab('shortcuts')
        setHelpOpen(true)
      },
    },
    {
      id: 'help-about',
      title: 'About Drp Compiler',
      group: 'Help',
      icon: <Info className="h-3.5 w-3.5" />,
      run: () => {
        setHelpTab('about')
        setHelpOpen(true)
      },
    },
    ...project.files.map<PaletteCommand>((file) => ({
      id: `file-${file.id}`,
      title: `Open ${file.path}`,
      group: 'Files',
      keywords: file.path,
      icon: <FileCode2 className="h-3.5 w-3.5" />,
      run: () => {
        setActiveFile(file.id)
        if (!isDesktop) setMobileTab('code')
      },
    })),
  ]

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
        onOpenCommandPalette={() => setCommandOpen(true)}
        onSaveTemplate={() => setSaveTemplateOpen(true)}
        onOpenHistory={() => setHistoryOpen(true)}
        onImportGitHub={() => setGithubOpen(true)}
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
            onRenameFolder={handleRenameFolder}
            onDelete={handleDeleteFile}
            onUploadFiles={(files) => void handleUploadFiles(files)}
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
                      reveal={editorReveal}
                    />
                  </Panel>
                  <PanelResizeHandle className="w-1 bg-slate-200 transition hover:bg-cyan-400/60 dark:bg-white/10" />
                  <Panel defaultSize={48} minSize={25}>
                    <PreviewPane
                      html={previewHtml}
                      previewKey={previewKey}
                      onRefresh={runProject}
                      autoRun={autoRun}
                      onToggleAutoRun={() => setAutoRun((value) => !value)}
                      iframeRef={previewFrameRef}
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
                      onOpenSource={handleOpenSource}
                      onEvaluate={handleEvaluate}
                      preserveLog={preserveLog}
                      onTogglePreserveLog={() => setPreserveLog((value) => !value)}
                      onReplay={handleReplay}
                      onMock={handleOpenMock}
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
                    reveal={editorReveal}
                  />
                ) : null}
                {mobileTab === 'preview' ? (
                  <PreviewPane
                    html={previewHtml}
                    previewKey={previewKey}
                    onRefresh={runProject}
                    autoRun={autoRun}
                    onToggleAutoRun={() => setAutoRun((value) => !value)}
                    iframeRef={previewFrameRef}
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
                    onOpenSource={handleOpenSource}
                    onEvaluate={handleEvaluate}
                    preserveLog={preserveLog}
                    onTogglePreserveLog={() => setPreserveLog((value) => !value)}
                    onReplay={handleReplay}
                    onMock={handleOpenMock}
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
              onRenameFolder={handleRenameFolder}
              onDelete={handleDeleteFile}
              onUploadFiles={(files) => void handleUploadFiles(files)}
              onClose={() => setSidebarOpen(false)}
            />
          </div>
        </div>
      ) : null}

      <TemplateDialog
        open={templateOpen}
        onOpenChange={setTemplateOpen}
        onSelect={handleSelectTemplate}
        customTemplates={customTemplates}
        onDeleteCustom={handleDeleteCustomTemplate}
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
      <CommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        commands={paletteCommands}
      />
      <SaveTemplateDialog
        open={saveTemplateOpen}
        onOpenChange={setSaveTemplateOpen}
        defaultName={project.name}
        fileCount={project.files.length}
        onSave={handleSaveTemplate}
      />
      <GitHubImportDialog
        open={githubOpen}
        onOpenChange={setGithubOpen}
        onImported={(result) => {
          applyImportResult(result)
        }}
      />
      <HistoryDialog
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        snapshots={snapshots}
        currentFiles={project.files.map((file) => ({
          path: file.path,
          content: file.content,
        }))}
        onRestore={handleRestoreSnapshot}
        onDelete={handleDeleteSnapshot}
      />
      <MockResponseDialog
        open={mockOpen}
        onOpenChange={setMockOpen}
        entry={mockTarget}
        existing={existingMockRule}
        onSave={handleSaveMock}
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
