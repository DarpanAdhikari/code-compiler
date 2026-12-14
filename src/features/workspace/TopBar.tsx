import { Link } from 'react-router-dom'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import {
  Activity,
  BookmarkPlus,
  BookOpen,
  ChevronDown,
  CircleHelp,
  Download,
  FileArchive,
  FileCode2,
  FolderUp,
  Github,
  History,
  Info,
  Keyboard,
  LayoutTemplate,
  Menu,
  Moon,
  MoreHorizontal,
  Play,
  RotateCcw,
  Save,
  Search,
  Sun,
  Terminal,
  Wand2,
} from 'lucide-react'
import { BrandMark } from '../../components/brand/BrandMark'
import { Button } from '../../components/ui/Button'
import { GITHUB_URL } from '../../content/seo'
import { useTheme } from '../../hooks/useTheme'
import { cn } from '../../lib/utils'
import type { HelpTab } from './HelpDialog'

interface TopBarProps {
  projectName: string
  onProjectNameChange: (name: string) => void
  onSave: () => void
  onRun: () => void
  onOpenTemplates: () => void
  onOpenPaste: () => void
  onOpenHelp: (tab: HelpTab) => void
  onOpenCommandPalette: () => void
  onSaveTemplate: () => void
  onOpenHistory: () => void
  onImportGitHub: () => void
  onOpenConsole: () => void
  onOpenNetwork: () => void
  onImportZip: () => void
  onImportFolder: () => void
  onImportHtml: () => void
  onExportZip: () => void
  onExportHtml: () => void
  onReset: () => void
  onToggleSidebar: () => void
  saveState: 'saved' | 'saving'
}

const menuContent =
  'z-[70] min-w-[220px] rounded-xl border border-slate-200 bg-white p-1 shadow-2xl shadow-slate-950/10 dark:border-white/10 dark:bg-surface'
const menuItem =
  'flex cursor-pointer select-none items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-600 outline-none data-[highlighted]:bg-slate-100 data-[highlighted]:text-slate-900 dark:text-slate-300 dark:data-[highlighted]:bg-white/10 dark:data-[highlighted]:text-white'
const menuLabel =
  'px-2.5 pb-1.5 pt-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500'
const navTrigger =
  'inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-slate-600 outline-none transition hover:bg-slate-100 hover:text-slate-900 data-[state=open]:bg-slate-100 data-[state=open]:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white dark:data-[state=open]:bg-white/10 dark:data-[state=open]:text-white'
const separator = 'my-1 h-px bg-slate-200 dark:bg-white/10'

export function TopBar({
  projectName,
  onProjectNameChange,
  onSave,
  onRun,
  onOpenTemplates,
  onOpenPaste,
  onOpenHelp,
  onOpenCommandPalette,
  onSaveTemplate,
  onOpenHistory,
  onImportGitHub,
  onOpenConsole,
  onOpenNetwork,
  onImportZip,
  onImportFolder,
  onImportHtml,
  onExportZip,
  onExportHtml,
  onReset,
  onToggleSidebar,
  saveState,
}: TopBarProps) {
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white/90 px-2 backdrop-blur-xl dark:border-white/10 dark:bg-ink/90 sm:px-3">
      <div className="flex min-w-0 items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onToggleSidebar}
          aria-label="Toggle file explorer"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <Link
          to="/"
          className="flex items-center gap-2 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          aria-label="Drp Compiler workspace"
        >
          <BrandMark size={30} />
          <span className="hidden text-sm font-extrabold tracking-[-0.03em] text-slate-900 dark:text-white sm:block">
            Drp Compiler
          </span>
        </Link>

        <span className="hidden h-5 w-px bg-slate-200 dark:bg-white/10 sm:block" />

        <div className="hidden min-w-0 items-center gap-2 lg:flex">
          <input
            value={projectName}
            onChange={(event) => onProjectNameChange(event.target.value)}
            aria-label="Project name"
            spellCheck={false}
            className="w-32 truncate rounded-lg border border-transparent bg-transparent px-2 py-1 text-sm font-semibold text-slate-700 outline-none transition hover:border-slate-200 focus:border-cyan-400 focus:bg-white dark:text-slate-200 dark:hover:border-white/10 dark:focus:border-cyan-400/50 dark:focus:bg-white/5 md:w-44"
          />
          <span className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-400 dark:text-slate-500">
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                saveState === 'saved' ? 'bg-emerald-400' : 'bg-amber-400',
              )}
            />
            {saveState === 'saved' ? 'Saved' : 'Saving'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="hidden sm:inline-flex"
          onClick={onOpenCommandPalette}
          aria-label="Open command palette"
          title="Command palette (Ctrl/Cmd+K)"
        >
          <Search className="h-4 w-4" />
        </Button>
        <nav className="hidden items-center gap-0.5 md:flex" aria-label="Workspace navigation">
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button type="button" className={navTrigger}>
                Project
                <ChevronDown className="h-3.5 w-3.5 opacity-60" />
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content align="end" sideOffset={8} className={menuContent}>
                <DropdownMenu.Label className={menuLabel}>Start</DropdownMenu.Label>
                <DropdownMenu.Item className={menuItem} onSelect={onOpenTemplates}>
                  <LayoutTemplate className="h-4 w-4 text-cyan-500" />
                  Templates
                </DropdownMenu.Item>
                <DropdownMenu.Item className={menuItem} onSelect={onOpenPaste}>
                  <Wand2 className="h-4 w-4 text-violet-500" />
                  Paste2Code
                </DropdownMenu.Item>
                <DropdownMenu.Item className={menuItem} onSelect={onSaveTemplate}>
                  <BookmarkPlus className="h-4 w-4 text-emerald-500" />
                  Save as template
                </DropdownMenu.Item>

                <DropdownMenu.Separator className={separator} />
                <DropdownMenu.Label className={menuLabel}>Import</DropdownMenu.Label>
                <DropdownMenu.Item className={menuItem} onSelect={onImportZip}>
                  <FileArchive className="h-4 w-4 text-cyan-500" />
                  Zip project
                </DropdownMenu.Item>
                <DropdownMenu.Item className={menuItem} onSelect={onImportFolder}>
                  <FolderUp className="h-4 w-4 text-violet-500" />
                  Folder
                </DropdownMenu.Item>
                <DropdownMenu.Item className={menuItem} onSelect={onImportHtml}>
                  <FileCode2 className="h-4 w-4 text-amber-500" />
                  HTML component
                </DropdownMenu.Item>
                <DropdownMenu.Item className={menuItem} onSelect={onImportGitHub}>
                  <Github className="h-4 w-4 text-slate-500" />
                  GitHub repository
                </DropdownMenu.Item>

                <DropdownMenu.Separator className={separator} />
                <DropdownMenu.Item className={menuItem} onSelect={onSave}>
                  <Save className="h-4 w-4 text-emerald-500" />
                  Save project
                  <span className="ml-auto text-[10px] font-semibold text-slate-400 dark:text-slate-500">
                    Ctrl/Cmd+S
                  </span>
                </DropdownMenu.Item>
                <DropdownMenu.Item className={menuItem} onSelect={onOpenHistory}>
                  <History className="h-4 w-4 text-cyan-500" />
                  Version history
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  className={cn(menuItem, 'text-red-600 dark:text-red-300')}
                  onSelect={onReset}
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset project
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>

          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button type="button" className={navTrigger}>
                View
                <ChevronDown className="h-3.5 w-3.5 opacity-60" />
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content align="end" sideOffset={8} className={menuContent}>
                <DropdownMenu.Label className={menuLabel}>Panels</DropdownMenu.Label>
                <DropdownMenu.Item className={menuItem} onSelect={onOpenConsole}>
                  <Terminal className="h-4 w-4 text-cyan-500" />
                  Console
                </DropdownMenu.Item>
                <DropdownMenu.Item className={menuItem} onSelect={onOpenNetwork}>
                  <Activity className="h-4 w-4 text-violet-500" />
                  Network
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>

          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button type="button" className={navTrigger}>
                Help
                <ChevronDown className="h-3.5 w-3.5 opacity-60" />
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content align="end" sideOffset={8} className={menuContent}>
                <DropdownMenu.Label className={menuLabel}>Resources</DropdownMenu.Label>
                <DropdownMenu.Item className={menuItem} onSelect={() => onOpenHelp('guide')}>
                  <BookOpen className="h-4 w-4 text-cyan-500" />
                  Documentation
                </DropdownMenu.Item>
                <DropdownMenu.Item className={menuItem} onSelect={() => onOpenHelp('faq')}>
                  <CircleHelp className="h-4 w-4 text-violet-500" />
                  FAQ
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  className={menuItem}
                  onSelect={() => onOpenHelp('shortcuts')}
                >
                  <Keyboard className="h-4 w-4 text-amber-500" />
                  Keyboard shortcuts
                </DropdownMenu.Item>
                <DropdownMenu.Item className={menuItem} onSelect={() => onOpenHelp('about')}>
                  <Info className="h-4 w-4 text-emerald-500" />
                  About Drp Compiler
                </DropdownMenu.Item>
                <DropdownMenu.Separator className={separator} />
                <DropdownMenu.Item className={menuItem} asChild>
                  <a href={GITHUB_URL} target="_blank" rel="noreferrer">
                    <Github className="h-4 w-4 text-slate-500" />
                    GitHub repository
                  </a>
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </nav>

        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <Button variant="secondary" size="sm" className="hidden sm:inline-flex">
              <Download className="h-4 w-4" />
              Export
              <ChevronDown className="h-3.5 w-3.5 opacity-60" />
            </Button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content align="end" sideOffset={8} className={menuContent}>
              <DropdownMenu.Label className={menuLabel}>Export</DropdownMenu.Label>
              <DropdownMenu.Item className={menuItem} onSelect={onExportZip}>
                <FileArchive className="h-4 w-4 text-cyan-500" />
                Download zip
              </DropdownMenu.Item>
              <DropdownMenu.Item className={menuItem} onSelect={onExportHtml}>
                <FileCode2 className="h-4 w-4 text-emerald-500" />
                Standalone HTML
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>

        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>

        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="Open workspace menu"
              title="Menu"
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={8}
              className={cn(menuContent, 'max-h-[min(80vh,600px)] overflow-y-auto')}
            >
              <DropdownMenu.Label className={menuLabel}>Project</DropdownMenu.Label>
              <DropdownMenu.Item className={menuItem} onSelect={onOpenCommandPalette}>
                <Search className="h-4 w-4 text-cyan-500" />
                Command palette
              </DropdownMenu.Item>
              <DropdownMenu.Item className={menuItem} onSelect={onOpenTemplates}>
                <LayoutTemplate className="h-4 w-4 text-cyan-500" />
                Templates
              </DropdownMenu.Item>
              <DropdownMenu.Item className={menuItem} onSelect={onOpenPaste}>
                <Wand2 className="h-4 w-4 text-violet-500" />
                Paste2Code
              </DropdownMenu.Item>
              <DropdownMenu.Item className={menuItem} onSelect={onSaveTemplate}>
                <BookmarkPlus className="h-4 w-4 text-emerald-500" />
                Save as template
              </DropdownMenu.Item>
              <DropdownMenu.Item className={menuItem} onSelect={onImportZip}>
                <FileArchive className="h-4 w-4 text-cyan-500" />
                Import zip
              </DropdownMenu.Item>
              <DropdownMenu.Item className={menuItem} onSelect={onImportFolder}>
                <FolderUp className="h-4 w-4 text-violet-500" />
                Import folder
              </DropdownMenu.Item>
              <DropdownMenu.Item className={menuItem} onSelect={onImportHtml}>
                <FileCode2 className="h-4 w-4 text-amber-500" />
                Import HTML
              </DropdownMenu.Item>
              <DropdownMenu.Item className={menuItem} onSelect={onImportGitHub}>
                <Github className="h-4 w-4 text-slate-500" />
                Import GitHub repo
              </DropdownMenu.Item>
              <DropdownMenu.Item className={menuItem} onSelect={onExportZip}>
                <Download className="h-4 w-4 text-cyan-500" />
                Export zip
              </DropdownMenu.Item>
              <DropdownMenu.Item className={menuItem} onSelect={onExportHtml}>
                <Download className="h-4 w-4 text-emerald-500" />
                Export standalone HTML
              </DropdownMenu.Item>
              <DropdownMenu.Item className={menuItem} onSelect={onSave}>
                <Save className="h-4 w-4 text-emerald-500" />
                Save project
              </DropdownMenu.Item>
              <DropdownMenu.Item className={menuItem} onSelect={onOpenHistory}>
                <History className="h-4 w-4 text-cyan-500" />
                Version history
              </DropdownMenu.Item>
              <DropdownMenu.Item
                className={cn(menuItem, 'text-red-600 dark:text-red-300')}
                onSelect={onReset}
              >
                <RotateCcw className="h-4 w-4" />
                Reset project
              </DropdownMenu.Item>

              <DropdownMenu.Separator className={separator} />
              <DropdownMenu.Label className={menuLabel}>View</DropdownMenu.Label>
              <DropdownMenu.Item className={menuItem} onSelect={onOpenConsole}>
                <Terminal className="h-4 w-4 text-cyan-500" />
                Console
              </DropdownMenu.Item>
              <DropdownMenu.Item className={menuItem} onSelect={onOpenNetwork}>
                <Activity className="h-4 w-4 text-violet-500" />
                Network
              </DropdownMenu.Item>

              <DropdownMenu.Separator className={separator} />
              <DropdownMenu.Label className={menuLabel}>Help</DropdownMenu.Label>
              <DropdownMenu.Item className={menuItem} onSelect={() => onOpenHelp('guide')}>
                <BookOpen className="h-4 w-4 text-cyan-500" />
                Documentation
              </DropdownMenu.Item>
              <DropdownMenu.Item className={menuItem} onSelect={() => onOpenHelp('faq')}>
                <CircleHelp className="h-4 w-4 text-violet-500" />
                FAQ
              </DropdownMenu.Item>
              <DropdownMenu.Item
                className={menuItem}
                onSelect={() => onOpenHelp('shortcuts')}
              >
                <Keyboard className="h-4 w-4 text-amber-500" />
                Keyboard shortcuts
              </DropdownMenu.Item>
              <DropdownMenu.Item className={menuItem} onSelect={() => onOpenHelp('about')}>
                <Info className="h-4 w-4 text-emerald-500" />
                About
              </DropdownMenu.Item>
              <DropdownMenu.Item className={menuItem} asChild>
                <a href={GITHUB_URL} target="_blank" rel="noreferrer">
                  <Github className="h-4 w-4 text-slate-500" />
                  GitHub
                </a>
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>

        <Button onClick={onRun} size="sm" className="ml-0.5">
          <Play className="h-4 w-4 fill-current" />
          Run
        </Button>
      </div>
    </header>
  )
}
