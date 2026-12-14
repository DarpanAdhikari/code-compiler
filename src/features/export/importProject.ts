import JSZip from 'jszip'
import { languageFromPath } from '../workspace/files'
import type { FileLanguage } from '../workspace/types'
import { mimeFromPath, normalizePath } from '../../lib/utils'
import { pasteToCode } from '../compiler/pasteToCode'

export const MAX_FILE_SIZE = 2 * 1024 * 1024
export const MAX_TOTAL_SIZE = 12 * 1024 * 1024

export interface ImportedFile {
  path: string
  content: string
}

export interface ImportResult {
  files: ImportedFile[]
  name: string
  warnings: string[]
}

export const TEXT_EXTENSIONS =
  /\.(html?|css|js|mjs|cjs|json|svg|txt|md|xml|csv|ts|tsx|jsx|yml|yaml)$/i

function uint8ToBase64(bytes: Uint8Array) {
  let binary = ''
  const chunk = 0x8000
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk))
  }
  return btoa(binary)
}

export function bytesToDataUrl(bytes: Uint8Array, mime: string) {
  return `data:${mime};base64,${uint8ToBase64(bytes)}`
}

function stripCommonRoot(paths: string[]) {
  if (paths.length === 0) return paths
  const firstSegments = paths.map((path) => path.split('/')[0])
  const common = firstSegments[0]
  const hasCommonRoot = firstSegments.every((segment) => segment === common)
  const hasNestedFiles = paths.some((path) => path.split('/').length > 1)
  if (!hasCommonRoot || !hasNestedFiles) return paths
  return paths.map((path) => path.split('/').slice(1).join('/')).filter(Boolean)
}

function shouldSkip(path: string) {
  return (
    path.startsWith('__MACOSX/') ||
    path.endsWith('.DS_Store') ||
    path.includes('/.git/') ||
    path.startsWith('.git/')
  )
}

async function fileToImportedFile(
  path: string,
  readText: () => Promise<string>,
  readBytes: () => Promise<Uint8Array>,
): Promise<ImportedFile | null> {
  const language: FileLanguage = languageFromPath(path)
  if (TEXT_EXTENSIONS.test(path) || language === 'svg') {
    return { path, content: await readText() }
  }
  if (language === 'image' || language === 'binary') {
    const bytes = await readBytes()
    const mime = mimeFromPath(path)
    return { path, content: bytesToDataUrl(bytes, mime) }
  }
  return null
}

export async function importZip(file: File): Promise<ImportResult> {
  const zip = await JSZip.loadAsync(file)
  const entries = Object.values(zip.files).filter(
    (entry) => !entry.dir && !shouldSkip(entry.name),
  )

  const rawPaths = entries.map((entry) => normalizePath(entry.name))
  const strippedPaths = stripCommonRoot(rawPaths)
  const pathMap = new Map(rawPaths.map((path, index) => [path, strippedPaths[index]]))

  const files: ImportedFile[] = []
  const warnings: string[] = []
  let totalSize = 0

  for (const entry of entries) {
    const rawPath = normalizePath(entry.name)
    const path = pathMap.get(rawPath) || rawPath
    if (!path) continue

    const size = (entry as unknown as { _data?: { uncompressedSize?: number } })._data
      ?.uncompressedSize
    if (size && size > MAX_FILE_SIZE) {
      warnings.push(`${path} is larger than 2 MB and was skipped.`)
      continue
    }

    const bytes = await entry.async('uint8array')
    totalSize += bytes.length
    if (totalSize > MAX_TOTAL_SIZE) {
      warnings.push('The zip is larger than 12 MB. Remaining files were skipped.')
      break
    }

    const imported = await fileToImportedFile(
      path,
      () => entry.async('string'),
      async () => bytes,
    )
    if (imported) files.push(imported)
    else warnings.push(`${path} is not a supported text or asset file.`)
  }

  return {
    files,
    name: file.name.replace(/\.zip$/i, '') || 'Imported project',
    warnings,
  }
}

export async function importFolder(fileList: FileList): Promise<ImportResult> {
  const allFiles = Array.from(fileList).filter((file) => !shouldSkip(file.name))
  const rawPaths = allFiles.map((file) =>
    normalizePath(file.webkitRelativePath || file.name),
  )
  const strippedPaths = stripCommonRoot(rawPaths)
  const pathMap = new Map(rawPaths.map((path, index) => [path, strippedPaths[index]]))

  const files: ImportedFile[] = []
  const warnings: string[] = []
  let totalSize = 0

  for (const file of allFiles) {
    const rawPath = normalizePath(file.webkitRelativePath || file.name)
    const path = pathMap.get(rawPath) || rawPath
    if (!path) continue

    if (file.size > MAX_FILE_SIZE) {
      warnings.push(`${path} is larger than 2 MB and was skipped.`)
      continue
    }

    totalSize += file.size
    if (totalSize > MAX_TOTAL_SIZE) {
      warnings.push('The folder is larger than 12 MB. Remaining files were skipped.')
      break
    }

    const imported = await fileToImportedFile(
      path,
      () => file.text(),
      async () => new Uint8Array(await file.arrayBuffer()),
    )
    if (imported) files.push(imported)
    else warnings.push(`${path} is not a supported text or asset file.`)
  }

  const rootName = rawPaths[0]?.split('/')[0] || 'Imported project'
  return { files, name: rootName, warnings }
}

export async function importCodeFile(file: File): Promise<ImportResult> {
  const path = normalizePath(file.name)

  if (/\.zip$/i.test(path)) {
    return importZip(file)
  }

  if (/\.html?$/i.test(path)) {
    const source = await file.text()
    const converted = await pasteToCode(source)
    return {
      files: [
        { path: 'index.html', content: converted.html },
        { path: 'style.css', content: converted.css },
        { path: 'script.js', content: converted.js },
      ],
      name: file.name.replace(/\.html?$/i, '') || 'Imported project',
      warnings: [],
    }
  }

  const imported = await fileToImportedFile(
    path,
    () => file.text(),
    async () => new Uint8Array(await file.arrayBuffer()),
  )

  return {
    files: imported ? [imported] : [],
    name: 'Imported project',
    warnings: imported ? [] : [`${path} is not a supported file.`],
  }
}
