import { useId, useLayoutEffect, useRef, useState } from 'react'
import {
  CopyIcon,
  DownloadIcon,
  ChevronDownIcon,
  type GridIcon,
  PlusIcon,
  type IconVariant,
  type StrokeMode,
} from '../../dist'
import { strokeUnits } from '../../dist/runtime.js'
import catalog from '../../dist/catalog.json'
import { name as pkg } from '../../package.json'
import { useStored, usePixelGrid } from './ui'
import { categoryNames, iconTitle } from './language'
type Props = {
  t: (english: string, chinese: string) => string
  item: (typeof catalog)[number]
  Glyph: typeof GridIcon
  variant: IconVariant
  weight: number
  strokeMode: StrokeMode
  minimum: number
  copy: (text: string, label?: string) => Promise<void>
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
  copy,
}: Props) {
  const sizeLabel = useId()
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
  const code = useRef<HTMLPreElement>(null)
  const [columns, setColumns] = useState(0)
  useLayoutEffect(() => {
    const pre = code.current!
    const context = document.createElement('canvas').getContext('2d')!
    context.font = getComputedStyle(pre).font
    const charWidth = context.measureText('0').width
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0)
        setColumns(Math.floor(entry.contentRect.width / charWidth))
    })
    observer.observe(pre)
    return () => observer.disconnect()
  }, [])
  const wrapImport = `import { ${item.component} } from '${pkg}'`.length > columns
  const props = [
    `variant="${variant}"`,
    `size={${size}}`,
    `strokeWidth={${weight}}`,
    `strokeMode="${strokeMode}"`,
  ]
  if (strokeMode === 'adaptive') props.push(`minStrokeWidth={${minimum}}`)
  props.push(`color="${color}"`)
  function copyCode() {
    return copy(code.current!.textContent!, item.component)
  }
  const category = t(categoryNames[item.category] ?? item.category, item.category)
  function copyField(action: string, value: string) {
    const hint = action + ' ' + value
    return (
      <button
        className="copy-field"
        title={hint}
        aria-label={hint}
        onClick={() => copy(value)}
      >
        <span className="wrap-anywhere">{value}</span>
        <CopyIcon size={13} className="shrink-0" />
      </button>
    )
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
      <div className="stage border-b relative grid place-items-center">
        <span className="absolute left-4 top-4 text-xs text-muted font-mono">
          24 × 24
        </span>
        <button
          type="button"
          className="absolute left-3 bottom-3 z-10 text-xs px-2 py-1 text-muted aria-pressed:text-emphasis"
          aria-pressed={overlay}
          title={t('Cyan outline and orange fill', '青色为线框，橙色为填充')}
          onClick={() => setOverlay(!overlay)}
        >
          {t('Overlay', '叠加')}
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
      <div className="icon-info border-b">
        <div className="identity">
          <h3 lang="en">{iconTitle(item.name)}</h3>
          <span className="icon-tag">{category}</span>
        </div>
        <div className="icon-names">
          {copyField(t('Copy short name', '复制缩写'), item.name)}
          {copyField(t('Copy component', '复制组件名'), item.component)}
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
              className={`font-mono text-xs ${size === n ? 'text-emphasis' : 'text-muted'}`}
            >
              {n}px
            </span>
          </button>
        ))}
      </div>
      <section className="colors border-b">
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
      <details className="code-panel border-b">
        <summary>
          {t('View code', '查看代码')}
          <small>{format}</small>
          <ChevronDownIcon size={15} />
        </summary>
        <div className="code-tabs">
          {['React', 'SVG'].map((f) => (
            <button
              key={f}
              aria-pressed={format === f}
              onClick={() => setFormat(f)}
            >
              {f}
            </button>
          ))}
          <button
            className="ml-auto"
            title={t('Copy code', '复制代码')}
            onClick={copyCode}
          >
            <CopyIcon size={15} />
            {t('Copy', '复制')}
          </button>
        </div>
        <pre ref={code} className={format === 'React' ? 'react-code' : undefined}>
          {format === 'React' ? (
            <>
              <b>import</b>
              {wrapImport ? ' {\n  ' : ' { '}
              <i>{item.component}</i>
              {wrapImport ? '\n} ' : ' } '}
              <b>from</b> <em>'{pkg}'</em>
              {'\n\n<'}
              <i>{item.component}</i>
              {'\n  ' + props.join('\n  ') + '\n/>'}
            </>
          ) : (
            svg
          )}
        </pre>
      </details>
      <div className="export-actions">
        <button
          className="action bg-accent text-on-accent hover:brightness-110"
          onClick={copyCode}
        >
          <CopyIcon size={16} />
          {format === 'React'
            ? t('Copy React code', '复制 React 代码')
            : t('Copy SVG', '复制 SVG')}
        </button>
        <button
          className="action px-3 border border-control hover:bg-hover"
          onClick={save}
        >
          <DownloadIcon size={16} />
          {t('Download SVG', '下载 SVG')}
        </button>
      </div>
    </div>
  )
}
