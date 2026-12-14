import { describe, expect, it } from 'vitest'
import {
  buildFileTree,
  createFile,
  ensureUniquePath,
  languageFromPath,
  templateToProject,
} from './files'
import { TEMPLATES } from '../../content/templates'
import { normalizePath } from '../../lib/utils'

describe('languageFromPath', () => {
  it('detects frontend languages and assets', () => {
    expect(languageFromPath('index.html')).toBe('html')
    expect(languageFromPath('styles/site.css')).toBe('css')
    expect(languageFromPath('app.js')).toBe('js')
    expect(languageFromPath('data.json')).toBe('json')
    expect(languageFromPath('logo.svg')).toBe('svg')
    expect(languageFromPath('photo.webp')).toBe('image')
    expect(languageFromPath('font.woff2')).toBe('binary')
    expect(languageFromPath('notes.txt')).toBe('text')
  })
})

describe('normalizePath', () => {
  it('normalizes separators and resolves relative segments', () => {
    expect(normalizePath('assets\\css//site.css')).toBe('assets/css/site.css')
    expect(normalizePath('./components/../index.html')).toBe('index.html')
    expect(normalizePath('../../outside.html')).toBe('outside.html')
    expect(normalizePath('/leading/path/')).toBe('leading/path')
  })
})

describe('ensureUniquePath', () => {
  it('adds a numeric suffix when a path already exists', () => {
    const files = [createFile('index.html'), createFile('style.css')]
    expect(ensureUniquePath(files, 'index.html')).toBe('index-2.html')
    expect(ensureUniquePath(files, 'style.css')).toBe('style-2.css')
    expect(ensureUniquePath(files, 'new.js')).toBe('new.js')
  })
})

describe('buildFileTree', () => {
  it('groups files into folders and sorts folders before files', () => {
    const tree = buildFileTree([
      createFile('index.html'),
      createFile('assets/logo.svg'),
      createFile('assets/css/site.css'),
    ])

    expect(tree[0]?.type).toBe('folder')
    expect(tree[0]?.name).toBe('assets')
    expect(tree[1]?.name).toBe('index.html')
    expect(tree[0]?.children?.[0]?.name).toBe('css')
    expect(tree[0]?.children?.[1]?.name).toBe('logo.svg')
  })
})

describe('templateToProject', () => {
  it('creates a project and selects index.html', () => {
    const template = TEMPLATES[0]
    const project = templateToProject(template)
    const active = project.files.find((file) => file.id === project.activeFileId)

    expect(project.name).toBe(template.name)
    expect(project.files).toHaveLength(template.files.length)
    expect(active?.path).toBe('index.html')
  })
})
