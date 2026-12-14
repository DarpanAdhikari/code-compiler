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
import type { Project, ProjectFile } from './types'

interface WorkspaceState {
  project: Project
  setProjectName: (name: string) => void
  setActiveFile: (id: string) => void
  updateFile: (id: string, content: string) => void
  addFile: (path: string, content?: string) => ProjectFile | null
  renameFile: (id: string, path: string) => boolean
  deleteFile: (id: string) => void
  loadTemplate: (id: string) => boolean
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
