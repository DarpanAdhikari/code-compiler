import { beforeEach, describe, expect, it } from 'vitest'
import { getTemplate } from '../../content/templates'
import { useWorkspaceStore } from './store'

beforeEach(() => {
  useWorkspaceStore.getState().resetProject()
})

describe('workspace store', () => {
  it('loads a template and selects index.html', () => {
    const loaded = useWorkspaceStore.getState().loadTemplate('landing')
    const project = useWorkspaceStore.getState().project
    const active = project.files.find((file) => file.id === project.activeFileId)

    expect(loaded).toBe(true)
    expect(project.name).toBe(getTemplate('landing')?.name)
    expect(active?.path).toBe('index.html')
  })

  it('creates a unique path and selects the new file', () => {
    const created = useWorkspaceStore.getState().addFile('index.html')
    const project = useWorkspaceStore.getState().project

    expect(created?.path).toBe('index-2.html')
    expect(project.activeFileId).toBe(created?.id)
  })

  it('renames a file and updates its language', () => {
    const file = useWorkspaceStore.getState().project.files[0]
    const renamed = useWorkspaceStore.getState().renameFile(file.id, 'styles/main.css')
    const updated = useWorkspaceStore
      .getState()
      .project.files.find((item) => item.id === file.id)

    expect(renamed).toBe(true)
    expect(updated?.path).toBe('styles/main.css')
    expect(updated?.language).toBe('css')
  })

  it('rejects renaming to an existing path', () => {
    const [first, second] = useWorkspaceStore.getState().project.files
    const renamed = useWorkspaceStore.getState().renameFile(first.id, second.path)

    expect(renamed).toBe(false)
  })

  it('imports files and chooses index.html as active', () => {
    useWorkspaceStore.getState().importFiles(
      [
        { path: 'style.css', content: 'body {}' },
        { path: 'index.html', content: '<main>Hello</main>' },
      ],
      'Imported',
    )
    const project = useWorkspaceStore.getState().project
    const active = project.files.find((file) => file.id === project.activeFileId)

    expect(project.name).toBe('Imported')
    expect(project.files).toHaveLength(2)
    expect(active?.path).toBe('index.html')
  })

  it('adds multiple files with unique paths', () => {
    const created = useWorkspaceStore.getState().addFiles([
      { path: 'assets/logo.svg', content: '<svg></svg>' },
      { path: 'assets/logo.svg', content: '<svg></svg>' },
    ])
    const project = useWorkspaceStore.getState().project

    expect(created).toHaveLength(2)
    expect(created.map((file) => file.path)).toEqual([
      'assets/logo.svg',
      'assets/logo-2.svg',
    ])
    expect(project.activeFileId).toBe(created[1]?.id)
  })

  it('renames a folder and all files inside it', () => {
    useWorkspaceStore.getState().importFiles(
      [
        { path: 'assets/css/site.css', content: 'body {}' },
        { path: 'assets/logo.svg', content: '<svg></svg>' },
        { path: 'index.html', content: '<main />' },
      ],
      'Folder test',
    )

    const renamed = useWorkspaceStore.getState().renameFolder('assets', 'static')
    const paths = useWorkspaceStore.getState().project.files.map((file) => file.path)

    expect(renamed).toBe(true)
    expect(paths).toContain('static/css/site.css')
    expect(paths).toContain('static/logo.svg')
    expect(paths).toContain('index.html')
  })

  it('rejects a folder rename that collides with an existing file', () => {
    useWorkspaceStore.getState().importFiles(
      [
        { path: 'a/one.html', content: '<p>1</p>' },
        { path: 'b/one.html', content: '<p>2</p>' },
      ],
      'Collision test',
    )

    const renamed = useWorkspaceStore.getState().renameFolder('a', 'b')
    expect(renamed).toBe(false)
  })
})
