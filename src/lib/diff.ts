export type DiffLineType = 'same' | 'added' | 'removed'

export interface DiffLine {
  type: DiffLineType
  text: string
}

/**
 * Simple line-based LCS diff. Large inputs fall back to remove-all/add-all
 * to keep the UI responsive.
 */
export function diffLines(before: string, after: string): DiffLine[] {
  const oldLines = before.split('\n')
  const newLines = after.split('\n')

  if (oldLines.length * newLines.length > 400_000) {
    return [
      ...oldLines.map((text) => ({ type: 'removed' as const, text })),
      ...newLines.map((text) => ({ type: 'added' as const, text })),
    ]
  }

  const rows = oldLines.length + 1
  const cols = newLines.length + 1
  const table: Uint32Array[] = Array.from({ length: rows }, () => new Uint32Array(cols))

  for (let i = oldLines.length - 1; i >= 0; i -= 1) {
    for (let j = newLines.length - 1; j >= 0; j -= 1) {
      table[i][j] =
        oldLines[i] === newLines[j]
          ? table[i + 1][j + 1] + 1
          : Math.max(table[i + 1][j], table[i][j + 1])
    }
  }

  const result: DiffLine[] = []
  let i = 0
  let j = 0

  while (i < oldLines.length && j < newLines.length) {
    if (oldLines[i] === newLines[j]) {
      result.push({ type: 'same', text: oldLines[i] })
      i += 1
      j += 1
    } else if (table[i + 1][j] >= table[i][j + 1]) {
      result.push({ type: 'removed', text: oldLines[i] })
      i += 1
    } else {
      result.push({ type: 'added', text: newLines[j] })
      j += 1
    }
  }

  while (i < oldLines.length) {
    result.push({ type: 'removed', text: oldLines[i] })
    i += 1
  }
  while (j < newLines.length) {
    result.push({ type: 'added', text: newLines[j] })
    j += 1
  }

  return result
}
