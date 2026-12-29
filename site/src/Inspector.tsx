import { useId, useState } from 'react'
import {
  CopyIcon,
  DownloadIcon,
  BorderAllIcon,
  HeartIcon,
  PlusIcon,
  type IconVariant,
  type StrokeMode,
} from '../../dist'
import { strokeUnits } from '../../dist/runtime.js'
import catalog from '../../dist/catalog.json'
import { name as pkg } from '../../package.json'
import { useStored, usePixelGrid } from './ui'
type Props = {
  t: (english: string, chinese: string) => string
  item: (typeof catalog)[number]
  Glyph: typeof BorderAllIcon
  variant: IconVariant
  weight: number
  strokeMode: StrokeMode
  minimum: number
  fav: boolean
  toggleFavorite: () => void
  notify: (message: string) => void
}
const palette = [
  'currentColor',
  '#c3fa53',
  '#ff9851',
  '#ff6378',
  '#b697ff',
  '#629aff',
  '#40d7b1',
]
export function Inspector({
  t,
  item,
  Glyph,
  variant,
  weight,
  strokeMode,
  minimum,
  fav,
  toggleFavorite,
  notify,
}: Props) {
  const sizeLabel = useId()
  const [guides, setGuides] = useStored('guides', true)
  const [overlay, setOverlay] = useState(false)
  const [size, setSize] = useStored('exportSize', 24)
  const [color, setColor] = useStored('color', 'currentColor')
  const [format, setFormat] = useState('React')
  const filled = variant === 'filled'
  const pixels = usePixelGrid()
  const fixed = strokeMode === 'absolute'
  const units = (n: number) => strokeUnits(n, weight, strokeMode, minimum)
  const actual = (n: number) => (fixed ? weight : (units(n) * n) / 24)
  const svg = (filled ? item.filledSvg : item.svg)
    .replaceAll('currentColor', color)
    .replace('stroke-width="2"', `stroke-width="${units(size)}"`)
    .replace(
      /<(path|rect|circle) /g,
      fixed ? '<$1 vector-effect="non-scaling-stroke" ' : '$&',
    )
    .replace('width="24" height="24"', `width="${size}" height="${size}"`)
  const strokeProps =
    ` strokeWidth={${weight}} strokeMode="${strokeMode}"` +
    (strokeMode === 'adaptive' ? ` minStrokeWidth={${minimum}}` : '')
  const code = `import { ${item.component} } from '${pkg}'\n\n<${item.component} variant="${variant}" size={${size}}${strokeProps} color="${color}" />`
  async function copy(s: string) {
    try {
      await navigator.clipboard.writeText(s)
    } catch {
      const el = document.createElement('textarea')
      el.value = s
      ;(document.querySelector('[role=dialog]') ?? document.body).append(el)
      el.select()
      const ok = document.execCommand('copy')
      el.remove()
      if (!ok) {
        prompt(t('Copy manually', '请手动复制'), s)
        return
      }
    }
    notify(t('Copied ', '已复制 ') + item.component)
  }
  function save() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
    a.download = item.name + (filled ? '-filled' : '') + '.svg'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  }
  return (
    <div className="inspector">
      <div className="toolbar flex justify-between items-center px-5 border-b">
        <div className="flex gap-2 items-center min-w-0">
          <h2 className="font-medium text-base truncate">{item.component}</h2>
          <button
            title={t('Copy component name', '复制组件名')}
            onClick={() => copy(item.component)}
            className="text-muted hover:text-accent"
          >
            <CopyIcon size={15} />
          </button>
        </div>
        <button
          aria-label={t('Favorite', '收藏')}
          aria-pressed={fav}
          className="hover:text-accent aria-pressed:text-accent"
          onClick={toggleFavorite}
        >
          <HeartIcon size={19} variant={fav ? 'filled' : 'outline'} />
        </button>
      </div>
      <div
        className={`stage border-b relative grid place-items-center ${guides ? 'guides' : ''}`}
      >
        {guides && (
          <span className="absolute left-4 top-4 text-xs text-muted font-mono">
            24 × 24
          </span>
        )}
        <button
          type="button"
          className="absolute left-3 bottom-3 z-10 text-xs px-2 py-1 text-muted aria-pressed:text-accent"
          aria-pressed={overlay}
          title={t('Cyan outline and orange fill', '青色为线框，橙色为填充')}
          onClick={() => setOverlay(!overlay)}
        >
          {t('Overlay', '叠加')}
        </button>
        <button
          title={t('Show guides', '辅助网格')}
          className="absolute right-4 top-4 text-muted aria-pressed:text-accent"
          aria-pressed={guides}
          onClick={() => setGuides(!guides)}
        >
          <BorderAllIcon size={17} />
        </button>
        <div className="drawing">
          <Glyph
            size="100%"
            variant={overlay ? 'filled' : variant}
            strokeMode="relative"
            strokeWidth={fixed ? (weight * 24) / size : units(size)}
            color={overlay ? '#ff9b48' : color}
          />
          {overlay && (
            <Glyph
              className="absolute inset-0 opacity-80"
              size="100%"
              variant="outline"
              color="#49e9ff"
              strokeMode="relative"
              strokeWidth={fixed ? (weight * 24) / size : units(size)}
            />
          )}
        </div>
      </div>
      <div className="sizes-title">
        <span id={sizeLabel}>{t('Export size', '导出尺寸')}</span>
        <small>
          {overlay
            ? t('Cyan outline · Orange fill', '青色线框 · 橙色填充')
            : actual(size).toFixed(2) + ' px ' + t('stroke', '描边')}
        </small>
      </div>
      <div
        ref={pixels}
        className="samples border-b"
        role="group"
        aria-labelledby={sizeLabel}
      >
        {[16, 20, 24, 32, 48].map((n) => (
          <button
            key={n}
            className="flex items-center flex-col"
            aria-pressed={size === n}
            title={
              t('Stroke width ', '实际描边 ') + actual(n).toFixed(2) + ' px'
            }
            onClick={() => setSize(n)}
          >
            <span className="icon-frame">
              <Glyph
                size={n}
                color={color}
                variant={variant}
                strokeWidth={weight}
                className="snap-icon"
                strokeMode={strokeMode}
                minStrokeWidth={minimum}
              />
            </span>
            <span
              className={`font-mono text-xs ${size === n ? 'text-accent' : 'text-muted'}`}
            >
              {n}px
            </span>
          </button>
        ))}
      </div>
      <div className="export-panel">
        <section className="colors">
          <h3>
            {t('Color', '颜色')}
            <small>{color}</small>
          </h3>
          <div className="palette flex justify-between">
            {palette.map((c) => (
              <button
                key={c}
                className="swatch"
                onClick={() => setColor(c)}
                title={c}
                aria-pressed={color === c}
                style={{ background: c }}
              />
            ))}
            <label
              className="swatch relative grid place-items-center border border-dashed border-muted!"
              style={{ background: palette.includes(color) ? '' : color }}
            >
              <PlusIcon size={15} />
              <input
                type="color"
                className="absolute inset-0 size-full opacity-0 cursor-pointer"
                aria-label={t('Custom color', '自定义颜色')}
                value={color === 'currentColor' ? '#ffffff' : color}
                onChange={(e) => setColor(e.target.value)}
              />
            </label>
          </div>
        </section>
        <details>
          <summary>
            {t('View code', '查看代码')}
            <small>{format}</small>
          </summary>
          <div className="code">
            <div className="flex gap-5 border-b">
              {['React', 'SVG'].map((f) => (
                <button
                  key={f}
                  aria-pressed={format === f}
                  className="py-2 text-muted aria-pressed:text-accent border-b-2 border-transparent! aria-pressed:border-accent!"
                  onClick={() => setFormat(f)}
                >
                  {f}
                </button>
              ))}
            </div>
            <pre className="text-xs text-[#c4c4c4] bg-black/50 leading-5 p-3 border border-t-0 whitespace-pre-wrap wrap-anywhere h-28 overflow-auto">
              {format === 'React' ? code : svg}
            </pre>
          </div>
        </details>
        <div className="export-actions">
          <button
            className="action bg-accent text-black hover:brightness-110"
            onClick={() => copy(format === 'React' ? code : svg)}
          >
            <CopyIcon size={16} />
            {format === 'React'
              ? t('Copy React code', '复制 React 代码')
              : t('Copy SVG', '复制 SVG')}
          </button>
          <button
            className="action px-3 border hover:bg-white/10"
            onClick={save}
          >
            <DownloadIcon size={16} />
            {t('Download SVG', '下载 SVG')}
          </button>
        </div>
      </div>
    </div>
  )
}
