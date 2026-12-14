import JSZip from 'jszip'
import { buildStandaloneHtml } from '../compiler/buildPreview'
import { downloadBlob, slugify } from '../../lib/utils'
import type { Project, ProjectFile } from '../workspace/types'

function dataUrlToBase64(content: string) {
  const comma = content.indexOf(',')
  return comma >= 0 ? content.slice(comma + 1) : content
}

function addFileToZip(zip: JSZip, file: ProjectFile) {
  if (file.content.startsWith('data:')) {
    zip.file(file.path, dataUrlToBase64(file.content), { base64: true })
    return
  }
  zip.file(file.path, file.content)
}

export async function exportProjectZip(project: Project) {
  const zip = new JSZip()

  project.files.forEach((file) => addFileToZip(zip, file))

  zip.file(
    'README.txt',
    [
      `Drp Compiler project: ${project.name}`,
      `Exported: ${new Date().toISOString()}`,
      '',
      'Built with Drp Compiler',
      'https://compiler.darpanadhikari.com.np',
      '',
      'Created by Darpan Adhikari.',
      'Review the project license before redistributing the platform itself.',
      '',
    ].join('\n'),
  )

  const blob = await zip.generateAsync({ type: 'blob' })
  downloadBlob(blob, `${slugify(project.name)}.zip`)
}

export function exportStandaloneHtml(project: Project) {
  const html = buildStandaloneHtml(project.files)
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  downloadBlob(blob, `${slugify(project.name)}.html`)
}
