export type FileLanguage =
  | 'html'
  | 'css'
  | 'js'
  | 'json'
  | 'svg'
  | 'image'
  | 'binary'
  | 'text'

export interface ProjectFile {
  id: string
  path: string
  content: string
  language: FileLanguage
}

export interface Project {
  name: string
  files: ProjectFile[]
  activeFileId: string
}

export type ConsoleLevel = 'log' | 'info' | 'warn' | 'error' | 'system'

export interface ConsoleEntry {
  id: string
  level: ConsoleLevel
  message: string
  timestamp: number
}

export type NetworkKind = 'fetch' | 'xhr'

export type NetworkState = 'pending' | 'success' | 'error'

export interface NetworkEntry {
  id: string
  kind: NetworkKind
  method: string
  url: string
  startedAt: number
  state: NetworkState
  status?: number
  statusText?: string
  duration?: number
  size?: number | null
  error?: string
  contentType?: string
  bodyPreview?: string
}

export interface NetworkEvent {
  action: 'start' | 'end' | 'body'
  id: string
  kind?: NetworkKind
  method?: string
  url?: string
  startedAt?: number
  status?: number
  statusText?: string
  duration?: number
  size?: number | null
  error?: string
  contentType?: string
  bodyPreview?: string
}

export interface TemplateFile {
  path: string
  content: string
}

export interface ProjectTemplate {
  id: string
  name: string
  description: string
  tags: string[]
  accent: string
  files: TemplateFile[]
}
