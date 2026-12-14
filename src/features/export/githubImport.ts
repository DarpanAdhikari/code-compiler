import { languageFromPath } from '../workspace/files'
import {
  MAX_FILE_SIZE,
  MAX_TOTAL_SIZE,
  TEXT_EXTENSIONS,
  bytesToDataUrl,
  type ImportResult,
} from './importProject'
import { mimeFromPath } from '../../lib/utils'

interface ParsedGitHubUrl {
  owner: string
  repo: string
  ref?: string
  subpath?: string
}

interface TreeEntry {
  path: string
  type: string
  size?: number
  sha?: string
}

const MAX_FILES = 300
const API_HEADERS = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
}

export function parseGitHubUrl(input: string): ParsedGitHubUrl | null {
  const trimmed = input.trim()
  if (!trimmed) return null

  let url: URL
  try {
    url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`)
  } catch {
    return null
  }

  if (url.hostname !== 'github.com' && url.hostname !== 'www.github.com') {
    return null
  }

  const segments = url.pathname.split('/').filter(Boolean)
  if (segments.length < 2) return null

  const owner = segments[0]
  const repo = segments[1].replace(/\.git$/i, '')
  if (!owner || !repo) return null

  if ((segments[2] === 'tree' || segments[2] === 'blob') && segments[3]) {
    const subpath = segments.slice(4).join('/')
    return {
      owner,
      repo,
      ref: decodeURIComponent(segments[3]),
      subpath: subpath ? decodeURIComponent(subpath) : undefined,
    }
  }

  return { owner, repo }
}

function shouldSkip(path: string) {
  return (
    path.startsWith('__MACOSX/') ||
    path.endsWith('.DS_Store') ||
    path.includes('/.git/') ||
    path.startsWith('.git/') ||
    path.includes('/node_modules/') ||
    path.startsWith('node_modules/')
  )
}

async function mapLimit<T, R>(
  items: T[],
  limit: number,
  worker: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length)
  let cursor = 0

  const run = async () => {
    while (cursor < items.length) {
      const index = cursor
      cursor += 1
      results[index] = await worker(items[index], index)
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, () => run()),
  )
  return results
}

function githubError(status: number, message: string) {
  if (status === 404) {
    return new Error('Repository not found. Only public GitHub repositories are supported.')
  }
  if (status === 403) {
    return new Error(
      message.includes('rate limit')
        ? 'GitHub API rate limit reached. Try again in a few minutes.'
        : 'GitHub refused the request. The repository may be private or too large.',
    )
  }
  return new Error(message || `GitHub request failed with status ${status}.`)
}

async function fetchJson(url: string) {
  const response = await fetch(url, { headers: API_HEADERS })
  if (!response.ok) {
    let message = ''
    try {
      message = String(((await response.json()) as { message?: string }).message ?? '')
    } catch {
      // Ignore malformed error bodies.
    }
    throw githubError(response.status, message)
  }
  return response.json()
}

export async function importGitHubRepo(input: string): Promise<ImportResult> {
  const parsed = parseGitHubUrl(input)
  if (!parsed) {
    throw new Error(
      'Enter a GitHub repository URL, for example https://github.com/owner/repo.',
    )
  }

  const { owner, repo } = parsed
  let ref = parsed.ref

  if (!ref) {
    const metadata = (await fetchJson(`https://api.github.com/repos/${owner}/${repo}`)) as {
      default_branch?: string
    }
    ref = metadata.default_branch || 'main'
  }

  const treeData = (await fetchJson(
    `https://api.github.com/repos/${owner}/${repo}/git/trees/${encodeURIComponent(ref)}?recursive=1`,
  )) as { tree?: TreeEntry[]; truncated?: boolean }

  const allEntries = Array.isArray(treeData.tree) ? treeData.tree : []
  const warnings: string[] = []
  if (treeData.truncated) {
    warnings.push('The repository tree was truncated by GitHub; only part of it was imported.')
  }

  const subpath = parsed.subpath?.replace(/^\/+|\/+$/g, '')
  let totalSize = 0
  let imported = 0

  const candidates = allEntries.filter((entry) => {
    if (entry.type !== 'blob') return false
    if (shouldSkip(entry.path)) return false
    if (subpath && entry.path !== subpath && !entry.path.startsWith(`${subpath}/`)) {
      return false
    }
    return true
  })

  if (candidates.length > MAX_FILES) {
    warnings.push(`Only the first ${MAX_FILES} files of the repository were considered.`)
  }

  const selected = candidates.slice(0, MAX_FILES)
  const files: ImportResult['files'] = []

  await mapLimit(selected, 6, async (entry) => {
    const path = subpath ? entry.path.slice(subpath.length + 1) : entry.path
    if (!path) return
    if (shouldSkip(path)) return

    const language = languageFromPath(path)
    const isText = TEXT_EXTENSIONS.test(path) || language === 'svg'
    const isBinary = language === 'image' || language === 'binary'
    if (!isText && !isBinary) {
      if (warnings.length < 6) warnings.push(`${path} is not a supported text or asset file.`)
      return
    }

    if (typeof entry.size === 'number' && entry.size > MAX_FILE_SIZE) {
      if (warnings.length < 6) warnings.push(`${path} is larger than 2 MB and was skipped.`)
      return
    }

    totalSize += entry.size ?? 0
    if (totalSize > MAX_TOTAL_SIZE) {
      if (warnings.length < 6) {
        warnings.push('The repository is larger than 12 MB. Remaining files were skipped.')
      }
      return
    }

    const encodedPath = entry.path
      .split('/')
      .map((segment) => encodeURIComponent(segment))
      .join('/')
    const rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${ref}/${encodedPath}`

    try {
      const response = await fetch(rawUrl)
      if (!response.ok) {
        throw new Error(`status ${response.status}`)
      }

      if (isText) {
        files.push({ path, content: await response.text() })
      } else {
        const bytes = new Uint8Array(await response.arrayBuffer())
        files.push({ path, content: bytesToDataUrl(bytes, mimeFromPath(path)) })
      }
      imported += 1
    } catch {
      if (warnings.length < 6) warnings.push(`Could not download ${path}.`)
    }
  })

  if (!imported) {
    warnings.unshift('No supported files were found in that repository.')
  }

  files.sort((a, b) => a.path.localeCompare(b.path))

  return {
    files,
    name: subpath ? `${repo}/${subpath.split('/').pop()}` : repo,
    warnings,
  }
}
