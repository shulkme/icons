import { Dialog } from '@base-ui/react/dialog'
import { Slider } from '@base-ui/react/slider'
import { Switch } from '@base-ui/react/switch'
import { CloseIcon, ExternalIcon, FileIcon } from '../../dist'
import { version } from '../../package.json'
import { useEffect, useState, useLayoutEffect, useRef } from 'react'

// Measure the unshifted wrapper so repeated resizes never accumulate offsets.
export function usePixelGrid() {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    function align() {
      const ratio = window.devicePixelRatio || 1
      const delta = (v: number) => Math.round(v * ratio) / ratio - v
      const updates = Array.from(
        root!.querySelectorAll<SVGSVGElement>('.snap-icon'),
        (svg) => {
          const { x, y } = svg.parentElement!.getBoundingClientRect()
          return { svg, left: delta(x), top: delta(y) }
        },
      )
      for (const { svg, left, top } of updates) {
        svg.style.left = left + 'px'
        svg.style.top = top + 'px'
      }
    }
    align()
    const observer = new ResizeObserver(align)
    observer.observe(root)
    window.addEventListener('resize', align)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', align)
    }
  })
  return ref
}

export function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      return (
        JSON.parse(localStorage.getItem('shulk:' + key) ?? 'null') ?? initial
      )
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem('shulk:' + key, JSON.stringify(value))
    } catch {}
  }, [key, value])
  return [value, setValue] as const
}

export function Header() {
  const [release, setRelease] = useState(version)
  useEffect(() => {
    // Pages can deploy before npm finishes publishing the same commit.
    if (location.protocol !== 'https:') return
    const controller = new AbortController()
    fetch('https://registry.npmjs.org/@shulk%2ficons/latest', {
      signal: controller.signal,
      cache: 'no-cache',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((pkg) => {
        if (
          pkg?.name === '@shulk/icons' &&
          typeof pkg.version === 'string' &&
          /^\d+\.\d+\.\d+$/.test(pkg.version) &&
          pkg.version.localeCompare(version, 'en', { numeric: true }) > 0
        )
          setRelease(pkg.version)
      })
      .catch(() => {
        // Keep the bundled version when the registry is unavailable.
      })
    return () => controller.abort()
  }, [])
  return (
    <header className="flex items-center justify-between border-b px-4 md:px-6">
      <div className="flex items-center gap-3">
        <svg
          width="34"
          height="30"
          viewBox="0 0 34 30"
          aria-hidden
          className="text-accent"
        >
          <path
            fill="currentColor"
            d="M0 23 9 3h6L6 23zm9 4L20 3h6L15 27zm10 0 9-20h6l-9 20Z"
          />
        </svg>
        <h1 className="text-xl font-semibold tracking-[-.045em]">
          shulk<span className="text-accent">/</span>icons
        </h1>
        <span className="hidden sm:inline-block border px-1.5 py-0.5 font-mono text-xs text-muted">
          v{release}
        </span>
      </div>
      <nav className="flex items-center gap-5 md:gap-8 text-[13px]">
        <Dialog.Root>
          <Dialog.Trigger className="flex items-center gap-2 hover:text-accent">
            <FileIcon size={16} />
            使用指南
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Backdrop className="fixed inset-0 bg-black/75 z-40" />
            <Dialog.Popup className="fixed left-1/2 top-1/2 -translate-1/2 w-[min(92vw,480px)] max-h-[90dvh] overflow-auto border bg-panel p-6 z-50">
              <div className="flex justify-between">
                <Dialog.Title className="text-lg font-semibold">
                  使用指南
                </Dialog.Title>
                <Dialog.Close aria-label="关闭">
                  <CloseIcon size={19} />
                </Dialog.Close>
              </div>
              <Dialog.Description className="mt-5 text-muted leading-6">
                按 / 搜索名称或关键词。Outline 为线框版，Filled
                只填充封闭区域，内部标记镂空。两版共享描边，纯线条图标完全相同。点击「叠加」可对照检查。
              </Dialog.Description>
              <h3 className="mt-6 mb-2 font-semibold">React 18+</h3>
              <p className="text-muted">
                本地开发时安装打包生成的 .tgz 文件。正式发布后使用 npm install
                @shulk/icons。
              </p>
              <pre className="bg-black p-3 my-3 text-accent text-xs overflow-auto">{`import { IconProvider, SearchIcon } from '@shulk/icons'\n\n<IconProvider size={24} color="currentColor"\n  variant="outline" strokeWidth={2}>\n  <SearchIcon />\n  <SearchIcon variant="filled" />\n</IconProvider>`}</pre>
              <p className="text-muted">
                IconProvider
                设置默认值。子级继承未指定的属性，单个组件可按需覆盖。
              </p>
              <h3 className="my-2 font-semibold">设计规范</h3>
              <p className="leading-6 text-muted">
                24 × 24 画布，中心线位于 2 至 22 之间。默认描边
                2，默认自适应模式下线宽不低于
                1.5px。比例模式按尺寸缩放，固定模式保持指定线宽。端点和连接均为圆形。矩形短边达到
                10 时使用半径 3，其余矩形使用半径 2。
              </p>
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
        <a
          className="flex items-center gap-2 hover:text-accent"
          href="https://github.com/shulkme/icons"
          target="_blank"
          rel="noreferrer"
        >
          GitHub <ExternalIcon size={15} />
        </a>
      </nav>
    </header>
  )
}

export function Range({
  label,
  value,
  set,
  min,
  max,
  step = 1,
  unit = '',
}: {
  label: string
  value: number
  set: (v: number) => void
  min: number
  max: number
  step?: number
  unit?: string
}) {
  return (
    <Slider.Root
      className="grid gap-2"
      value={value}
      onValueChange={(v) => set(Number(v))}
      min={min}
      max={max}
      step={step}
    >
      <div className="flex items-center justify-between">
        <Slider.Label>{label}</Slider.Label>
        <span className="font-mono text-[12px]">
          {value}
          {unit}
        </span>
      </div>
      <Slider.Control className="flex h-5 items-center touch-none cursor-pointer">
        <Slider.Track className="h-[2px] w-full bg-[#393939]">
          <Slider.Indicator className="bg-accent" />
          <Slider.Thumb className="size-3 bg-accent" />
        </Slider.Track>
      </Slider.Control>
    </Slider.Root>
  )
}
export function Toggle({
  label,
  value,
  set,
}: {
  label: string
  value: boolean
  set: (v: boolean) => void
}) {
  return (
    <label className="flex items-center justify-between cursor-pointer">
      {label}
      <Switch.Root
        checked={value}
        onCheckedChange={set}
        className="flex w-8 bg-[#444] p-[3px] data-checked:bg-accent"
      >
        <Switch.Thumb className="bg-black size-3 data-checked:translate-x-[14px] transition-transform" />
      </Switch.Root>
    </label>
  )
}
