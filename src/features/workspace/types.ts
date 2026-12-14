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

export type ConsoleArg =
  | {
      type: 'string' | 'number' | 'boolean' | 'bigint' | 'symbol' | 'function'
      preview: string
      value?: string
    }
  | {
      type: 'object'
      preview: string
      value?: Record<string, ConsoleArg>
      keys?: number
      truncated?: boolean
    }
  | {
      type: 'array'
      preview: string
      value?: ConsoleArg[]
      length?: number
      truncated?: boolean
    }
  | {
      type: 'error'
      preview: string
      value?: ConsoleArg
      stack?: string
    }
  | {
      type: 'null' | 'undefined' | 'date' | 'regexp' | 'dom' | 'circular' | 'map' | 'set' | 'unknown'
      preview: string
      value?: string
      length?: number
      truncated?: boolean
    }

export interface ConsoleSource {
  file?: string
  line?: number
  column?: number
}

export interface ConsoleEntry {
  id: string
  level: ConsoleLevel
  message: string
  timestamp: number
  args?: ConsoleArg[]
  source?: ConsoleSource
}

export interface NetworkHeaders {
  [name: string]: string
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
  requestHeaders?: NetworkHeaders
  responseHeaders?: NetworkHeaders
  requestBody?: string
  mocked?: boolean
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
  requestHeaders?: NetworkHeaders
  responseHeaders?: NetworkHeaders
  requestBody?: string
  mocked?: boolean
}

export interface MockRule {
  id: string
  method: string
  url: string
  status: number
  contentType: string
  body: string
  delayMs: number
  enabled: boolean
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
