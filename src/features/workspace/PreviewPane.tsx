import { useEffect, useRef, useState, type RefObject } from 'react'
import {
  ExternalLink,
  Maximize2,
  Minimize2,
  Monitor,
  RefreshCw,
  RotateCw,
  ShieldCheck,
  Smartphone,
  Tablet,
  Zap,
} from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { cn } from '../../lib/utils'

type DeviceKey = 'responsive' | 'mobile' | 'tablet' | 'desktop'

const DEVICES: Record<
  DeviceKey,
  { label: string; width: number | null; height: number | null; icon: typeof Monitor }
> = {
  responsive: { label: 'Fluid', width: null, height: null, icon: Monitor },
  mobile: { label: 'Mobile', width: 390, height: 844, icon: Smartphone },
  tablet: { label: 'Tablet', width: 768, height: 1024, icon: Tablet },
  desktop: { label: 'Desktop', width: 1280, height: 800, icon: Monitor },
}

interface PreviewPaneProps {
  html: string
  previewKey: number
  onRefresh: () => void
  autoRun: boolean
  onToggleAutoRun: () => void
  iframeRef?: RefObject<HTMLIFrameElement>
}

export function PreviewPane({
  html,
  previewKey,
  onRefresh,
  autoRun,
  onToggleAutoRun,
  iframeRef,
}: PreviewPaneProps) {
  const [device, setDevice] = useState<DeviceKey>('responsive')
  const [rotated, setRotated] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [scale, setScale] = useState(1)
  const containerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current)
    }
    document.addEventListener('fullscreenchange', onFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange)
  }, [])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const config = DEVICES[device]
    const baseWidth = config.width
    const baseHeight = config.height
    if (baseWidth === null || baseHeight === null) {
      setScale(1)
      return
    }
    const update = () => {
      const width = rotated ? baseHeight : baseWidth
      const height = rotated ? baseWidth : baseHeight
      const availableWidth = stage.clientWidth - 32
      const availableHeight = stage.clientHeight - 32
      setScale(
        Math.min(
          1,
          availableWidth > 0 ? availableWidth / width : 1,
          availableHeight > 0 ? availableHeight / height : 1,
        ),
      )
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(stage)
    return () => observer.disconnect()
  }, [device, rotated])

  const config = DEVICES[device]
  const frameWidth = config.width
    ? rotated
      ? config.height
      : config.width
    : null
  const frameHeight = config.height
    ? rotated
      ? config.width
      : config.height
    : null

  const toggleFullscreen = () => {
    if (!containerRef.current) return
    if (document.fullscreenElement) {
      void document.exitFullscreen()
    } else {
      void containerRef.current.requestFullscreen()
    }
  }

  const openExternal = () => {
    if (!html) return
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank', 'noopener,noreferrer')
    window.setTimeout(() => URL.revokeObjectURL(url), 60000)
  }

  return (
    <div
      ref={containerRef}
      className="flex h-full min-h-0 flex-col bg-slate-100 dark:bg-[#0b1020]"
    >
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white/70 px-2 dark:border-white/10 dark:bg-white/[0.02]">
        <div className="flex items-center gap-1">
          {(Object.keys(DEVICES) as DeviceKey[]).map((key) => {
            const item = DEVICES[key]
            const Icon = item.icon
            return (
              <Button
                key={key}
                variant="ghost"
                size="icon"
                className={cn(
                  'h-7 w-7 rounded-lg',
                  device === key &&
                    'bg-cyan-400/10 text-cyan-600 dark:text-cyan-300',
                )}
                onClick={() => setDevice(key)}
                aria-label={`${item.label} preview`}
                title={item.label}
              >
                <Icon className="h-4 w-4" />
              </Button>
            )
          })}
          <span className="mx-1 h-4 w-px bg-slate-200 dark:bg-white/10" />
          <Button
            variant="ghost"
            size="icon"
            className={cn('h-7 w-7 rounded-lg', rotated && 'text-cyan-600 dark:text-cyan-300')}
            onClick={() => setRotated((value) => !value)}
            disabled={device === 'responsive'}
            aria-label="Rotate preview"
            title="Rotate"
          >
            <RotateCw className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 rounded-lg"
            onClick={onRefresh}
            aria-label="Refresh preview"
            title="Refresh preview"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              'h-7 gap-1.5 rounded-lg px-2 text-[10px] font-bold',
              autoRun && 'bg-cyan-400/10 text-cyan-600 dark:text-cyan-300',
            )}
            onClick={onToggleAutoRun}
            aria-pressed={autoRun}
            aria-label={autoRun ? 'Disable auto-run preview' : 'Enable auto-run preview'}
            title="Rebuild the preview automatically after edits"
          >
            <Zap className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Auto-run</span>
          </Button>
        </div>

        <div className="flex items-center gap-1">
          <span
            className={cn(
              'hidden items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold sm:flex',
              autoRun
                ? 'bg-emerald-400/10 text-emerald-600 dark:text-emerald-300'
                : 'bg-slate-200/70 text-slate-500 dark:bg-white/5 dark:text-slate-400',
            )}
          >
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                autoRun ? 'bg-emerald-400' : 'bg-slate-400',
              )}
            />
            {autoRun ? 'Live' : 'Manual'}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 rounded-lg"
            onClick={openExternal}
            disabled={!html}
            aria-label="Open preview in a new tab"
            title="Open in new tab"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 rounded-lg"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </Button>
        </div>
      </div>

      <div
        ref={stageRef}
        className="preview-grid scrollbar-thin flex min-h-0 flex-1 items-center justify-center overflow-auto p-4"
      >
        {!html ? (
          <div className="text-center">
            <Monitor className="mx-auto h-8 w-8 text-slate-400 dark:text-slate-600" />
            <p className="mt-3 text-sm font-semibold text-slate-600 dark:text-slate-300">
              No preview yet
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Press Run to build your project preview.
            </p>
          </div>
        ) : frameWidth && frameHeight ? (
          <div
            className="relative shrink-0 overflow-hidden rounded-[1.4rem] border-[6px] border-slate-800 bg-white shadow-2xl shadow-slate-950/20 dark:border-slate-700"
            style={{
              width: frameWidth * scale,
              height: frameHeight * scale,
            }}
          >
            <iframe
              key={`${previewKey}-${device}-${rotated}`}
              ref={iframeRef}
              title="Project preview"
              srcDoc={html}
              sandbox="allow-scripts allow-forms allow-modals allow-popups allow-downloads"
              referrerPolicy="no-referrer"
              className="border-0 bg-white"
              style={{
                width: frameWidth,
                height: frameHeight,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
              }}
            />
          </div>
        ) : (
          <div className="h-full w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-white/10">
            <iframe
              key={previewKey}
              ref={iframeRef}
              title="Project preview"
              srcDoc={html}
              sandbox="allow-scripts allow-forms allow-modals allow-popups allow-downloads"
              referrerPolicy="no-referrer"
              className="h-full w-full border-0 bg-white"
            />
          </div>
        )}
      </div>

      <div className="flex h-7 shrink-0 items-center justify-between border-t border-slate-200 bg-white/70 px-3 text-[10px] text-slate-400 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3 w-3 text-emerald-500" />
          Sandboxed iframe
        </span>
        <span>
          {frameWidth && frameHeight
            ? `${frameWidth} × ${frameHeight}`
            : 'Fluid width'}
        </span>
      </div>
    </div>
  )
}
