import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { getTemplate } from '../../content/templates'
import { normalizePath } from '../../lib/utils'
import {
  createDefaultProject,
  createFile,
  ensureUniquePath,
  languageFromPath,
  templateToProject,
} from './files'
import type { Project, ProjectFile, ProjectTemplate } from './types'

interface WorkspaceState {
  project: Project
  setProjectName: (name: string) => void
  setActiveFile: (id: string) => void
  updateFile: (id: string, content: string) => void
  addFile: (path: string, content?: string) => ProjectFile | null
  addFiles: (files: { path: string; content?: string }[]) => ProjectFile[]
  renameFile: (id: string, path: string) => boolean
  renameFolder: (path: string, newPath: string) => boolean
  deleteFile: (id: string) => void
  loadTemplate: (id: string) => boolean
  loadProjectTemplate: (template: ProjectTemplate) => void
  importFiles: (
    files: { path: string; content: string }[],
    name?: string,
  ) => void
  resetProject: () => void
}

const noopStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
}

function getStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage
    }
  } catch {
    return noopStorage
  }
  return noopStorage
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set, get) => ({
      project: createDefaultProject(),

      setProjectName: (name) => {
        const trimmed = name.trim() || 'Untitled project'
        set((state) => ({ project: { ...state.project, name: trimmed } }))
      },

      setActiveFile: (id) => {
        set((state) => ({
          project: { ...state.project, activeFileId: id },
        }))
      },

      updateFile: (id, content) => {
        set((state) => ({
          project: {
            ...state.project,
            files: state.project.files.map((file) =>
              file.id === id ? { ...file, content } : file,
            ),
          },
        }))
      },

      addFile: (path, content) => {
        const normalized = normalizePath(path)
        if (!normalized) return null
        const uniquePath = ensureUniquePath(get().project.files, normalized)
        const file = createFile(uniquePath, content)
        set((state) => ({
          project: {
            ...state.project,
            files: [...state.project.files, file],
            activeFileId: file.id,
          },
        }))
        return file
      },

      addFiles: (items) => {
        const existing = [...get().project.files]
        const created: ProjectFile[] = []

        for (const item of items) {
          const normalized = normalizePath(item.path)
          if (!normalized) continue
          const uniquePath = ensureUniquePath(existing, normalized)
          const file = createFile(uniquePath, item.content)
          existing.push(file)
          created.push(file)
        }

        if (!created.length) return created

        set((state) => ({
          project: {
            ...state.project,
            files: [...state.project.files, ...created],
            activeFileId: created[created.length - 1]?.id ?? state.project.activeFileId,
          },
        }))
        return created
      },

      renameFile: (id, path) => {
        const normalized = normalizePath(path)
        if (!normalized) return false
        const state = get()
        if (
          state.project.files.some(
            (file) => file.id !== id && file.path === normalized,
          )
        ) {
          return false
        }

        set((current) => ({
          project: {
            ...current.project,
            files: current.project.files.map((file) =>
              file.id === id
                ? {
                    ...file,
                    path: normalized,
                    language: languageFromPath(normalized),
                  }
                : file,
            ),
          },
        }))
        return true
      },

      renameFolder: (path, newPath) => {
        const from = normalizePath(path)
        const to = normalizePath(newPath)
        if (!from || !to) return false
        if (from === to) return true
        if (to.startsWith(`${from}/`)) return false

        const state = get()
        const affected = state.project.files.filter(
          (file) => file.path === from || file.path.startsWith(`${from}/`),
        )
        if (!affected.length) return false

        const affectedIds = new Set(affected.map((file) => file.id))
        const untouchedPaths = new Set(
          state.project.files
            .filter((file) => !affectedIds.has(file.id))
            .map((file) => file.path),
        )
        const movedPaths = new Set<string>()

        for (const file of affected) {
          const nextPath = `${to}${file.path.slice(from.length)}`
          if (!nextPath || untouchedPaths.has(nextPath) || movedPaths.has(nextPath)) {
            return false
          }
          movedPaths.add(nextPath)
        }

        set((current) => ({
          project: {
            ...current.project,
            files: current.project.files.map((file) =>
              affectedIds.has(file.id)
                ? {
                    ...file,
                    path: `${to}${file.path.slice(from.length)}`,
                  }
                : file,
            ),
          },
        }))
        return true
      },

      deleteFile: (id) => {
        set((state) => {
          const files = state.project.files.filter((file) => file.id !== id)
          const activeFileId =
            state.project.activeFileId === id
              ? (files[0]?.id ?? '')
              : state.project.activeFileId
          return { project: { ...state.project, files, activeFileId } }
        })
      },

      loadTemplate: (id) => {
        const template = getTemplate(id)
        if (!template) return false
        set({ project: templateToProject(template) })
        return true
      },

      loadProjectTemplate: (template) => {
        set({ project: templateToProject(template) })
      },

      importFiles: (files, name) => {
        if (!files.length) return
        const created = files.map((file) => createFile(file.path, file.content))
        const active =
          created.find((file) => file.path === 'index.html') ?? created[0]
        set({
          project: {
            name: name?.trim() || 'Imported project',
            files: created,
            activeFileId: active?.id ?? '',
          },
        })
      },

      resetProject: () => {
        set({ project: createDefaultProject() })
      },
    }),
    {
      name: 'drp-compiler-project',
      version: 1,
      storage: createJSONStorage(getStorage),
      partialize: (state) => ({ project: state.project }),
    },
  ),
)
