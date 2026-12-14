import { normalizePath } from '../../lib/utils'
import {
  MAX_FILE_SIZE,
  MAX_TOTAL_SIZE,
  TEXT_EXTENSIONS,
  bytesToDataUrl,
} from '../export/importProject'
import { mimeFromPath } from '../../lib/utils'
import { languageFromPath } from './files'

export interface AssetReadResult {
  files: { path: string; content: string }[]
  warnings: string[]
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

/**
 * Reads user-selected or dropped files into project files. Text-ish files are
 * stored as text; images, fonts, audio, video and PDFs are stored as data URLs.
 */
export async function readAssetFiles(files: File[]): Promise<AssetReadResult> {
  const result: AssetReadResult = { files: [], warnings: [] }
  let totalSize = 0

  for (const file of files) {
    const relativePath =
      (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name
    const path = normalizePath(relativePath)
    if (!path || shouldSkip(path)) continue

    if (file.size > MAX_FILE_SIZE) {
      result.warnings.push(`${path} is larger than 2 MB and was skipped.`)
      continue
    }

    totalSize += file.size
    if (totalSize > MAX_TOTAL_SIZE) {
      result.warnings.push('The selection is larger than 12 MB. Remaining files were skipped.')
      break
    }

    const language = languageFromPath(path)
    try {
      if (TEXT_EXTENSIONS.test(path) || language === 'svg') {
        result.files.push({ path, content: await file.text() })
      } else if (language === 'image' || language === 'binary') {
        const bytes = new Uint8Array(await file.arrayBuffer())
        result.files.push({
          path,
          content: bytesToDataUrl(bytes, mimeFromPath(path)),
        })
      } else {
        result.warnings.push(`${path} is not a supported asset type.`)
      }
    } catch {
      result.warnings.push(`${path} could not be read.`)
    }
  }

  return result
}
