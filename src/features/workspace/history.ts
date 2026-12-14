import { uid } from '../../lib/utils'
import type { Project } from './types'

export interface SnapshotFile {
  path: string
  content: string
}

export interface ProjectSnapshot {
  id: string
  timestamp: number
  reason: string
  name: string
  files: SnapshotFile[]
}

const DB_NAME = 'drp-compiler-history'
const STORE_NAME = 'snapshots'
const RECORD_KEY = 'project-history'
const LOCAL_KEY = 'drp-compiler-history'
const MAX_SNAPSHOTS = 20

export function createSnapshot(project: Project, reason: string): ProjectSnapshot {
  return {
    id: uid('snapshot'),
    timestamp: Date.now(),
    reason,
    name: project.name,
    files: project.files.map((file) => ({
      path: file.path,
      content: file.content,
    })),
  }
}

export function snapshotFilesEqual(a: ProjectSnapshot, b: ProjectSnapshot) {
  if (a.name !== b.name || a.files.length !== b.files.length) return false
  return a.files.every((file, index) => {
    const other = b.files[index]
    return other?.path === file.path && other.content === file.content
  })
}

export function limitSnapshots(snapshots: ProjectSnapshot[]) {
  return snapshots.slice(0, MAX_SNAPSHOTS)
}

function hasIndexedDb() {
  return typeof indexedDB !== 'undefined'
}

function openDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME)
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function readIndexedDb(): Promise<ProjectSnapshot[] | null> {
  if (!hasIndexedDb()) return null
  const database = await openDatabase()
  try {
    return await new Promise<ProjectSnapshot[] | null>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readonly')
      const request = transaction.objectStore(STORE_NAME).get(RECORD_KEY)
      request.onsuccess = () => {
        const value = request.result
        resolve(Array.isArray(value) ? (value as ProjectSnapshot[]) : null)
      }
      request.onerror = () => reject(request.error)
    })
  } finally {
    database.close()
  }
}

async function writeIndexedDb(snapshots: ProjectSnapshot[]) {
  if (!hasIndexedDb()) throw new Error('IndexedDB is not available')
  const database = await openDatabase()
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite')
      transaction.objectStore(STORE_NAME).put(snapshots, RECORD_KEY)
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error)
      transaction.onabort = () => reject(transaction.error)
    })
  } finally {
    database.close()
  }
}

function parseSnapshots(raw: string | null): ProjectSnapshot[] | null {
  if (!raw) return null
  try {
    const value = JSON.parse(raw)
    return Array.isArray(value) ? (value as ProjectSnapshot[]) : null
  } catch {
    return null
  }
}

function readLocalStorage() {
  try {
    return parseSnapshots(window.localStorage.getItem(LOCAL_KEY))
  } catch {
    return null
  }
}

function writeLocalStorage(snapshots: ProjectSnapshot[]) {
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(snapshots))
    return true
  } catch {
    return false
  }
}

export async function loadSnapshots(): Promise<ProjectSnapshot[]> {
  try {
    const snapshots = await readIndexedDb()
    if (snapshots) return limitSnapshots(snapshots)
  } catch {
    // Fall through to localStorage.
  }
  return limitSnapshots(readLocalStorage() ?? [])
}

export async function persistSnapshots(snapshots: ProjectSnapshot[]) {
  const limited = limitSnapshots(snapshots)
  try {
    await writeIndexedDb(limited)
    return true
  } catch {
    return writeLocalStorage(limited)
  }
}
