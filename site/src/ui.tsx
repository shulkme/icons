import { Slider } from '@base-ui/react/slider'
import { ScrollArea } from '@base-ui/react/scroll-area'
import { Switch } from '@base-ui/react/switch'
import { ChevronDownIcon, ExternalIcon, MoonIcon, SunIcon } from '../../dist'
import { homepage, version } from '../../package.json'
import { translator, type Language } from './language'
import {
  useEffect,
  useState,
  useLayoutEffect,
  useRef,
  type ReactNode,
  type Ref,
} from 'react'

export function ScrollRegion({
  children,
  label,
  className,
  viewportRef,
}: {
  children: ReactNode
  label: string
  className: string
  viewportRef?: Ref<HTMLDivElement>
}) {
  return (
    <ScrollArea.Root className={className}>
      <ScrollArea.Viewport
        ref={viewportRef}
        className="scroll-viewport"
        role="group"
        aria-label={label}
      >
        <ScrollArea.Content className="scroll-content" style={{ minWidth: 0 }}>
          {children}
        </ScrollArea.Content>
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar className="z-10 flex w-2.5 p-0.5">
        <ScrollArea.Thumb className="w-full rounded-none bg-ink/20 hover:bg-ink/40" />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>
  )
}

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

function SiteMenu({ language }: { language: Language }) {
  const menu = useRef<HTMLDetailsElement>(null)
  const trigger = useRef<HTMLElement>(null)
  const t = translator(language)
  useEffect(() => {
    function dismiss(event: Event) {
      if (menu.current?.open && !menu.current.contains(event.target as Node))
        menu.current.open = false
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [])
  function close() {
    if (menu.current) menu.current.open = false
    trigger.current?.focus()
  }
  return (
    <details
      ref={menu}
      className="sites"
      onKeyDown={(event) => {
        if (event.key === 'Escape') close()
      }}
    >
      <summary
        ref={trigger}
        aria-label={t('icons, switch library', 'icons，切换示例站')}
      >
        icons
        <ChevronDownIcon size={16} />
      </summary>
      <div className="site-links">
        <a href={homepage} aria-current="page">
          icons
        </a>
        <a href="https://shulkme.github.io/logos/">logos</a>
      </div>
    </details>
  )
}

export function Header({
  language,
  setLanguage,
}: {
  language: Language
  setLanguage: (language: Language) => void
}) {
  const [release, setRelease] = useState(version)
  const [theme, setTheme] = useStored<'light' | 'dark'>('theme', 'dark')
  const light = theme === 'light'
  const t = translator(language)
  const themeLabel = light
    ? t('Switch to dark theme', '切换到暗色主题')
    : t('Switch to light theme', '切换到亮色主题')
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])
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
    <header className="flex items-center justify-between border-b">
      <div className="brand">
        <svg
          width="34"
          height="30"
          viewBox="0 0 34 30"
          aria-hidden
          className="brand-mark"
        >
          <path
            fill="currentColor"
            d="M0 23 9 3h6L6 23zm9 4L20 3h6L15 27zm10 0 9-20h6l-9 20Z"
          />
        </svg>
        <h1 className="brand-name max-[361px]:sr-only" aria-label="shulk/icons">
          shulk<span>/</span>
        </h1>
        <SiteMenu language={language} />
        <code className="max-[641px]:hidden ml-3.5 text-xs text-muted">
          v{release}
        </code>
      </div>
      <nav className="flex items-center gap-2.5 sm:gap-6 text-[13px] whitespace-nowrap max-[461px]:[&_a_svg]:hidden max-[461px]:text-xs max-[361px]:gap-2">
        <a
          className="flex items-center gap-2 text-secondary hover:text-emphasis"
          href="https://www.npmjs.com/package/@shulk/icons"
          target="_blank"
          rel="noreferrer"
        >
          NPM <ExternalIcon size={13} className="opacity-60" />
        </a>
        <a
          className="flex items-center gap-2 text-secondary hover:text-emphasis"
          href="https://github.com/shulkme/icons"
          target="_blank"
          rel="noreferrer"
        >
          GitHub <ExternalIcon size={13} className="opacity-60" />
        </a>
        <div
          role="group"
          aria-label={language === 'en' ? 'Language' : '语言'}
          className="lang"
        >
          <button
            type="button"
            lang="en"
            aria-pressed={language === 'en'}
            onClick={() => setLanguage('en')}
          >
            EN
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            lang="zh-CN"
            aria-pressed={language === 'zh-CN'}
            onClick={() => setLanguage('zh-CN')}
          >
            中文
          </button>
        </div>
        <button
          type="button"
          className="grid size-8 shrink-0 place-items-center text-secondary hover:text-emphasis hover:bg-hover"
          aria-label={themeLabel}
          title={themeLabel}
          onClick={() => setTheme(light ? 'dark' : 'light')}
        >
          {light ? <MoonIcon size={18} /> : <SunIcon size={18} />}
        </button>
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
        <Slider.Track className="h-[2px] w-full bg-control">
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
        className="flex w-8 bg-muted p-[3px] data-checked:bg-accent"
      >
        <Switch.Thumb className="bg-on-accent size-3 data-checked:translate-x-[14px] transition-transform" />
      </Switch.Root>
    </label>
  )
}
