import {
  BookOpen,
  CircleHelp,
  ExternalLink,
  Github,
  Info,
  Keyboard,
} from 'lucide-react'
import { BrandMark } from '../../components/brand/BrandMark'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { FAQ_ITEMS } from '../../content/faq'
import { AUTHOR_URL, GITHUB_URL } from '../../content/seo'
import { cn } from '../../lib/utils'

export type HelpTab = 'guide' | 'faq' | 'shortcuts' | 'about'

const TABS: { key: HelpTab; label: string; icon: typeof BookOpen }[] = [
  { key: 'guide', label: 'Guide', icon: BookOpen },
  { key: 'faq', label: 'FAQ', icon: CircleHelp },
  { key: 'shortcuts', label: 'Shortcuts', icon: Keyboard },
  { key: 'about', label: 'About', icon: Info },
]

const SHORTCUTS: [string, string][] = [
  ['Run project', 'Ctrl/Cmd + Enter'],
  ['Save project locally', 'Ctrl/Cmd + S'],
  ['Open command palette', 'Ctrl/Cmd + K'],
  ['Format current file', 'Shift + Alt + F'],
  ['Search in current file', 'Ctrl/Cmd + F'],
  ['Find next / previous match', 'Enter / Shift + Enter'],
  ['Undo', 'Ctrl/Cmd + Z'],
  ['Redo', 'Ctrl/Cmd + Shift + Z'],
]

function Code({ children }: { children: React.ReactNode }) {
  return (
    <code className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[0.85em] text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
      {children}
    </code>
  )
}

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section>
      <h3 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
        {title}
      </h3>
      <div className="mt-1.5 space-y-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        {children}
      </div>
    </section>
  )
}

function GuideContent() {
  return (
    <div className="space-y-6">
      <Section title="Quick start">
        <p>
          The workspace opens straight into a starter project with{' '}
          <Code>index.html</Code>, <Code>style.css</Code> and{' '}
          <Code>script.js</Code>. Edit any file, then press <strong>Run</strong>{' '}
          or <Code>Ctrl/Cmd + Enter</Code> to rebuild the preview.
        </p>
        <p>
          The preview is intentionally rebuilt on Run rather than every
          keystroke so console output, network activity and preview state are
          not lost while typing. Enable the Auto-run toggle in the preview
          toolbar to rebuild it automatically after a short debounce.
        </p>
      </Section>

      <Section title="Files and workspace">
        <p>
          Use the explorer on the left to create, rename, delete and switch
          files. The entry file is <Code>index.html</Code>; when it is missing
          the preview falls back to the first HTML file.
        </p>
        <p>
          Referenced CSS and JavaScript files are inlined into the preview
          automatically. Images and SVG files imported with the project are
          stored as data URLs so they stay portable.
        </p>
        <p>
          Drag files onto the explorer or use the upload button to add images,
          fonts, audio, video and other assets. Folders can be renamed from
          their actions menu, and image, audio, video, PDF and font assets can
          be previewed directly in the editor.
        </p>
      </Section>

      <Section title="Preview, console and network">
        <p>
          The preview runs inside a sandboxed iframe. Use the device presets to
          test mobile, tablet and desktop widths, rotate the frame, enter
          fullscreen, refresh it, or open it in a new tab.
        </p>
        <p>
          The Console captures logs, warnings, errors and unhandled promise
          rejections. The Network tab records <Code>fetch</Code> and{' '}
          <Code>XMLHttpRequest</Code> calls with method, URL, status, duration
          and the first 4 KB of a text response. APIs must allow cross-origin
          requests; never put secrets in preview code.
        </p>
        <p>
          Use the console input at the bottom to evaluate expressions in the
          preview. Object logs expand, errors link back to the source line, and
          the pin button keeps console and network history across preview
          reloads. Network details include headers, replay, mock responses and
          copy as fetch or curl.
        </p>
      </Section>

      <Section title="Templates, Paste2Code and files">
        <p>
          Open templates from the Project menu. Loading one replaces the
          current project, so export anything you want to keep first.
        </p>
        <p>
          Paste2Code converts a pasted HTML component into HTML, CSS and
          JavaScript files. It extracts style and script blocks, turns inline
          styles into CSS classes and moves common inline event handlers into a
          script. Review the generated files, especially if the component
          depends on external libraries.
        </p>
        <p>
          Save the current project as a custom template from the Project menu;
          custom templates appear in the template picker and can be deleted
          there.
        </p>
      </Section>

      <Section title="Import, export and autosave">
        <p>
          Import a zip, a folder or a single HTML file from the Project menu.
          You can also import a public GitHub repository URL (including a
          branch or subfolder) directly in the browser. Export a zip with all
          project files, or a single standalone HTML file with CSS, JavaScript
          and assets inlined.
        </p>
        <p>
          The current project is saved to local storage in this browser only.
          Nothing is uploaded to a server, and clearing site data removes the
          saved project — export important work.
        </p>
        <p>
          Snapshots of the project are created when you Run or Save. Open
          Version history from the Project menu to compare a snapshot with the
          current files and restore it.
        </p>
      </Section>

      <Section title="Troubleshooting">
        <ul className="list-disc space-y-1.5 pl-4">
          <li>
            Blank preview: confirm <Code>index.html</Code> exists and check the
            Console for a runtime error, then Run again.
          </li>
          <li>
            A CSS or JavaScript file is not loading: reference it with a
            relative path such as <Code>style.css</Code>. External URLs are
            left as-is.
          </li>
          <li>
            Missing imported images: import assets as part of a folder or zip so
            they are stored with the project.
          </li>
          <li>
            Paste2Code missed something: external frameworks and complex inline
            markup may need manual adjustment.
          </li>
        </ul>
      </Section>

      <Section title="Roadmap">
        <p>
          Phase 1 is the HTML, CSS and JavaScript workspace. Phase 2 will add a
          multi-language runner through a Piston-compatible backend, keeping the
          same editor, preview and console experience.
        </p>
      </Section>
    </div>
  )
}

function FaqContent() {
  return (
    <div className="space-y-2">
      {FAQ_ITEMS.map((item, index) => (
        <details
          key={item.question}
          open={index === 0}
          className="group rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]"
        >
          <summary className="cursor-pointer list-none text-xs font-bold text-slate-800 outline-none marker:hidden dark:text-slate-100">
            <span className="flex items-center justify-between gap-3">
              {item.question}
              <CircleHelp className="h-3.5 w-3.5 shrink-0 text-slate-300 transition group-open:text-cyan-500" />
            </span>
          </summary>
          <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  )
}

function ShortcutsContent() {
  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-white/10">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-white/5">
            <tr>
              <th className="px-3 py-2 font-bold text-slate-700 dark:text-slate-200">
                Action
              </th>
              <th className="px-3 py-2 font-bold text-slate-700 dark:text-slate-200">
                Shortcut
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/5">
            {SHORTCUTS.map(([action, shortcut]) => (
              <tr key={action}>
                <td className="px-3 py-2 text-slate-600 dark:text-slate-300">
                  {action}
                </td>
                <td className="px-3 py-2">
                  <kbd className="rounded-md border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-600 shadow-sm dark:border-white/20 dark:bg-white/5 dark:text-slate-300">
                    {shortcut}
                  </kbd>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        Editor shortcuts from CodeMirror — including comment toggling, bracket
        matching and the search panel — work while the editor has focus. Use the
        Format button in the editor header to run Prettier on the current file.
      </p>
    </div>
  )
}

function AboutContent() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <BrandMark size={42} />
        <div>
          <p className="text-sm font-extrabold tracking-[-0.03em] text-slate-900 dark:text-white">
            Drp Compiler
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            A fast, free browser-based HTML, CSS and JavaScript workspace.
          </p>
        </div>
      </div>

      <Section title="What is included">
        <ul className="grid gap-1.5 sm:grid-cols-2">
          {[
            'CodeMirror editor with HTML, CSS, JS, JSON and SVG support',
            'Emmet abbreviations, syntax linting and snippets',
            'Multi-file project explorer',
            'Sandboxed preview with device presets',
            'Console and network inspector',
            'Console expression evaluation and source jump',
            'Network replay, mocks and copy as fetch/curl',
            'Paste2Code HTML component conversion',
            'Starter and custom templates',
            'Zip, folder, HTML and GitHub import',
            'Local version history with diffs',
            'Asset upload, drag-and-drop and media previews',
            'Zip and standalone HTML export',
            'Local autosave — no account required',
          ].map((feature) => (
            <li key={feature} className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
              {feature}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Links">
        <div className="flex flex-wrap gap-2">
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <Github className="h-3.5 w-3.5" />
            GitHub repository
            <ExternalLink className="h-3 w-3 opacity-60" />
          </a>
          <a
            href={AUTHOR_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
          >
            Darpan Adhikari
            <ExternalLink className="h-3 w-3 opacity-60" />
          </a>
        </div>
      </Section>

      <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        The platform code is released under the MIT License. The preserved files
        in <Code>legacy/</Code> retain their original attribution.
      </p>
    </div>
  )
}

export function HelpDialog({
  open,
  onOpenChange,
  tab,
  onTabChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  tab: HelpTab
  onTabChange: (tab: HelpTab) => void
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Workspace guide"
      description="Everything in Drp Compiler lives in this workspace. Pick a topic below."
      className="max-w-3xl"
      footer={
        <Button variant="secondary" size="md" onClick={() => onOpenChange(false)}>
          Close
        </Button>
      }
    >
      <div
        className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-white/10 dark:bg-white/[0.03]"
        role="tablist"
        aria-label="Help topics"
      >
        {TABS.map((item) => {
          const Icon = item.icon
          const active = tab === item.key
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onTabChange(item.key)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                active
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-white/10 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100',
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          )
        })}
      </div>

      <div className="mt-5">
        {tab === 'guide' ? <GuideContent /> : null}
        {tab === 'faq' ? <FaqContent /> : null}
        {tab === 'shortcuts' ? <ShortcutsContent /> : null}
        {tab === 'about' ? <AboutContent /> : null}
      </div>
    </Dialog>
  )
}
