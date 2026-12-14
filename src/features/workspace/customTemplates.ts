import { uid } from '../../lib/utils'
import type { Project, ProjectTemplate } from './types'

const STORAGE_KEY = 'drp-custom-templates'
const MAX_TEMPLATES = 30

export function loadCustomTemplates(): ProjectTemplate[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter(
        (item): item is ProjectTemplate =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.name === 'string' &&
          Array.isArray(item.files) &&
          item.files.every(
            (file: unknown) =>
              Boolean(file) &&
              typeof (file as { path?: unknown }).path === 'string' &&
              typeof (file as { content?: unknown }).content === 'string',
          ),
      )
      .map((item) => {
        const template = item as ProjectTemplate
        return {
          ...template,
          description:
            typeof template.description === 'string' ? template.description : '',
          tags: Array.isArray(template.tags)
            ? template.tags.filter((tag): tag is string => typeof tag === 'string')
            : ['custom'],
          accent:
            typeof template.accent === 'string'
              ? template.accent
              : 'from-cyan-400 via-sky-500 to-violet-500',
        }
      })
      .slice(0, MAX_TEMPLATES)
  } catch {
    return []
  }
}

export function createCustomTemplate(
  project: Project,
  name: string,
  description: string,
): ProjectTemplate {
  return {
    id: `custom-${uid()}`,
    name: name.trim() || 'Untitled template',
    description:
      description.trim() ||
      `Saved from ${project.name} with ${project.files.length} file${
        project.files.length === 1 ? '' : 's'
      }.`,
    tags: ['custom'],
    accent: 'from-cyan-400 via-sky-500 to-violet-500',
    files: project.files.map((file) => ({
      path: file.path,
      content: file.content,
    })),
  }
}

export function persistCustomTemplates(templates: ProjectTemplate[]) {
  if (typeof window === 'undefined') return false
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(templates.slice(0, MAX_TEMPLATES)),
    )
    return true
  } catch {
    return false
  }
}
