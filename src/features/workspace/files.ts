import { DEFAULT_TEMPLATE_ID, getTemplate } from '../../content/templates'
import { normalizePath, uid } from '../../lib/utils'
import type {
  FileLanguage,
  Project,
  ProjectFile,
  ProjectTemplate,
} from './types'

export interface FileTreeNode {
  name: string
  path: string
  type: 'file' | 'folder'
  children?: FileTreeNode[]
  file?: ProjectFile
}

export function languageFromPath(path: string): FileLanguage {
  const lower = path.toLowerCase()
  if (lower.endsWith('.html') || lower.endsWith('.htm')) return 'html'
  if (lower.endsWith('.css')) return 'css'
  if (lower.endsWith('.js') || lower.endsWith('.mjs') || lower.endsWith('.cjs')) {
    return 'js'
  }
  if (lower.endsWith('.json')) return 'json'
  if (lower.endsWith('.svg')) return 'svg'
  if (/\.(png|jpe?g|gif|webp|avif|ico)$/i.test(lower)) return 'image'
  if (
    /\.(woff2?|ttf|otf|eot|mp3|wav|ogg|mp4|webm|pdf)$/i.test(lower)
  ) {
    return 'binary'
  }
  return 'text'
}

export function defaultContentForLanguage(language: FileLanguage, path: string) {
  switch (language) {
    case 'html':
      return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${path === 'index.html' ? 'Drp Compiler project' : 'New page'}</title>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <main>
      <h1>Hello from Drp Compiler</h1>
      <p>Start editing to see your changes.</p>
    </main>
    <script src="script.js"></script>
  </body>
</html>`
    case 'css':
      return `:root {
  color-scheme: dark;
}

body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  font-family: system-ui, sans-serif;
  background: #070b16;
  color: #f8fafc;
}

main {
  padding: 32px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.05);
}
`
    case 'js':
      return `console.log('Hello from Drp Compiler');\n`
    case 'json':
      return '{\n  "name": "drp-project",\n  "version": "1.0.0"\n}\n'
    case 'svg':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <rect width="120" height="120" rx="28" fill="#070b16" />
  <path d="M28 38h18c18 0 28 9 28 22s-10 22-28 22H28V38zm18 32c8 0 12-3 12-10s-4-10-12-10H42v20h4z" fill="#22d3ee" />
  <circle cx="88" cy="60" r="8" fill="#8b5cf6" />
</svg>
`
    case 'image':
    case 'binary':
      return ''
    default:
      return ''
  }
}

export function createFile(path: string, content?: string): ProjectFile {
  const normalized = normalizePath(path)
  const language = languageFromPath(normalized)
  return {
    id: uid('file'),
    path: normalized,
    language,
    content: content ?? defaultContentForLanguage(language, normalized),
  }
}

export function templateToProject(template: ProjectTemplate): Project {
  const files = template.files.map((file) => createFile(file.path, file.content))
  const active =
    files.find((file) => file.path === 'index.html') ?? files[0] ?? null

  return {
    name: template.name,
    files,
    activeFileId: active?.id ?? '',
  }
}

export function createDefaultProject() {
  const template = getTemplate(DEFAULT_TEMPLATE_ID) ?? getTemplate('starter')
  if (!template) {
    return {
      name: 'Untitled project',
      files: [createFile('index.html')],
      activeFileId: '',
    } satisfies Project
  }
  return templateToProject(template)
}

export function ensureUniquePath(files: ProjectFile[], path: string) {
  const normalized = normalizePath(path)
  if (!files.some((file) => file.path === normalized)) return normalized

  const dotIndex = normalized.lastIndexOf('.')
  const slashIndex = normalized.lastIndexOf('/')
  const hasExtension = dotIndex > slashIndex
  const base = hasExtension ? normalized.slice(0, dotIndex) : normalized
  const extension = hasExtension ? normalized.slice(dotIndex) : ''

  let index = 2
  let candidate = `${base}-${index}${extension}`
  while (files.some((file) => file.path === candidate)) {
    index += 1
    candidate = `${base}-${index}${extension}`
  }
  return candidate
}

function sortNodes(nodes: FileTreeNode[]) {
  return nodes.sort((a, b) => {
    if (a.type !== b.type) return a.type === 'folder' ? -1 : 1
    return a.name.localeCompare(b.name)
  })
}

export function buildFileTree(files: ProjectFile[]): FileTreeNode[] {
  const root: FileTreeNode = {
    name: '',
    path: '',
    type: 'folder',
    children: [],
  }

  for (const file of files) {
    const parts = file.path.split('/').filter(Boolean)
    let current = root

    parts.forEach((part, index) => {
      const isFile = index === parts.length - 1
      const nodePath = parts.slice(0, index + 1).join('/')

      if (isFile) {
        current.children?.push({
          name: part,
          path: nodePath,
          type: 'file',
          file,
        })
        return
      }

      let folder = current.children?.find(
        (child) => child.type === 'folder' && child.name === part,
      )
      if (!folder) {
        folder = {
          name: part,
          path: nodePath,
          type: 'folder',
          children: [],
        }
        current.children?.push(folder)
      }
      current = folder
    })
  }

  const sortRecursive = (nodes: FileTreeNode[]): FileTreeNode[] => {
    sortNodes(nodes)
    nodes.forEach((node) => {
      if (node.children) sortRecursive(node.children)
    })
    return nodes
  }

  return sortRecursive(root.children ?? [])
}
