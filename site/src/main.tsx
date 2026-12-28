import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Dialog } from '@base-ui/react/dialog'
import { ScrollArea } from '@base-ui/react/scroll-area'
import { Header, Range, Toggle, useStored, usePixelGrid } from './ui'
import * as library from '../../dist'
import {
  IconProvider,
  GridIcon,
  HeartIcon,
  CompassIcon,
  SlidersIcon,
  LayersIcon,
  FolderIcon,
  ImageIcon,
  MessageIcon,
  SearchIcon,
  CloseIcon,
  StarIcon,
  PanelLeftIcon,
  MonitorIcon,
  FileCodeIcon,
  ShieldIcon,
} from '../../dist'
import type { IconVariant, StrokeMode } from '../../dist'
import catalog from '../../dist/catalog.json'
import { Inspector } from './Inspector'
import './style.css'

const icons = library as unknown as Record<string, typeof GridIcon>
const symbols: Record<string, typeof GridIcon> = {
  通用: LayersIcon,
  操作: SlidersIcon,
  导航: CompassIcon,
  布局: PanelLeftIcon,
  文件: FolderIcon,
  媒体: ImageIcon,
  沟通: MessageIcon,
  设备: MonitorIcon,
  开发: FileCodeIcon,
  安全: ShieldIcon,
}
const present = new Set(catalog.map((i) => i.category))
const categories = [...new Set([...Object.keys(symbols), ...present])].filter(
  (c) => present.has(c),
)

function App() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('全部图标')
  const [variant, setVariant] = useStored<IconVariant>('variant', 'outline')
  const [scale, setScale] = useStored('scale', 32)
  const [strokeMode, setMode] = useStored<StrokeMode>('strokeMode', 'adaptive')
  const [baseWeight, setBaseWeight] = useStored('baseWeight', 2)
  const [fixedWeight, setFixedWeight] = useStored('fixedWeight', 1.5)
  const [minimum, setMinimum] = useStored('minStrokeWidth', 1.5)
  const absolute = strokeMode === 'absolute'
  const weight = absolute ? fixedWeight : baseWeight
  const [labels, setLabels] = useStored('labels', true)
  const [savedFavorites, setFavorites] = useStored<string[]>('favorites', [])
  const favorites = savedFavorites.filter((name) =>
    catalog.some((icon) => icon.name === name),
  )
  const [selected, setSelected] = useState(catalog[0].name)
  const [panel, setPanel] = useState('')
  const search = useRef<HTMLInputElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const pixels = usePixelGrid()
  const [message, setMessage] = useState('')
  const timer = useRef(0)
  function notify(text: string) {
    setMessage(text)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMessage(''), 1800)
  }
  useEffect(() => {
    const media = matchMedia('(min-width: 960px)')
    function close() {
      setPanel('')
    }
    function shortcut(e: KeyboardEvent) {
      if (
        e.key === '/' &&
        !document.querySelector('[role=dialog]') &&
        document.activeElement !== search.current
      ) {
        e.preventDefault()
        search.current?.focus()
      }
    }
    media.addEventListener('change', close)
    document.addEventListener('keydown', shortcut)
    return () => {
      media.removeEventListener('change', close)
      document.removeEventListener('keydown', shortcut)
    }
  }, [])
  useEffect(() => {
    grid.current?.scrollTo(0, 0)
  }, [category, query])
  const list = catalog.filter(
    (i) =>
      (category === '全部图标' ||
        (category === '我的收藏'
          ? favorites.includes(i.name)
          : i.category === category)) &&
      query
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .every((q) =>
          [i.component, i.name, i.category, i.keywords]
            .join(' ')
            .toLowerCase()
            .includes(q),
        ),
  )
  const current = list.find((i) => i.name === selected) ?? list[0]
  const fav = current && favorites.includes(current.name)
  function toggleFavorite() {
    setFavorites(
      fav
        ? favorites.filter((n) => n !== current.name)
        : [...favorites, current.name],
    )
    notify(fav ? '已取消收藏' : '已加入收藏')
    if (fav && category === '我的收藏' && list.length === 1) setPanel('')
  }
  function reset() {
    setQuery('')
    setCategory('全部图标')
  }
  const group = (c: string, Symbol: typeof GridIcon, count: number) => (
    <button
      key={c}
      className="category"
      aria-pressed={category === c}
      onClick={() => {
        setCategory(c)
        setPanel('')
      }}
    >
      <Symbol size={17} />
      {c}
      <span className="ml-auto font-mono text-xs">{count}</span>
    </button>
  )
  const filters = (
    <div className="filters">
      <div className="border-b">
        {group('全部图标', GridIcon, catalog.length)}
        {group('我的收藏', HeartIcon, favorites.length)}
      </div>
      <div className="side-section">
        <h3>图标分类</h3>
        <ScrollArea.Root className="category-scroll">
          <ScrollArea.Viewport className="category-list" role="group" aria-label="图标分类">
            <ScrollArea.Content>
              {categories.map((c) =>
                group(
                  c,
                  symbols[c] ?? FolderIcon,
                  catalog.filter((i) => i.category === c).length,
                ),
              )}
            </ScrollArea.Content>
          </ScrollArea.Viewport>
          <ScrollArea.Scrollbar className="flex w-2.5 p-0.5">
            <ScrollArea.Thumb className="w-full bg-white/20 hover:bg-white/40" />
          </ScrollArea.Scrollbar>
        </ScrollArea.Root>
      </div>
      <div className="side-section">
        <h3>图标变体</h3>
        <div className="flex">
          {(['outline', 'filled'] as const).map((v) => (
            <button
              key={v}
              className="segment flex-1"
              aria-pressed={v === variant}
              onClick={() => setVariant(v)}
            >
              <StarIcon size={16} variant={v} />
              {v === 'outline' ? 'Outline' : 'Filled'}
            </button>
          ))}
        </div>
      </div>
      <div className="side-section grid gap-4">
        <div className="flex justify-between items-baseline">
          <h3 className="mb-0!">显示设置</h3>
          <button
            className="text-xs text-muted hover:text-accent"
            onClick={() => {
              setScale(32)
              setLabels(true)
              setBaseWeight(2)
              setFixedWeight(1.5)
              setMode('adaptive')
              setMinimum(1.5)
            }}
          >
            重置
          </button>
        </div>
        <Range
          label="图标大小"
          value={scale}
          set={setScale}
          min={16}
          max={56}
          step={2}
          unit=" px"
        />
        <div className="flex" role="group" aria-label="描边模式">
          {(
            [
              ['adaptive', '自适应'],
              ['relative', '比例'],
              ['absolute', '固定'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              className="segment flex-1"
              aria-pressed={strokeMode === key}
              onClick={() => setMode(key)}
            >
              {label}
            </button>
          ))}
        </div>
        <Range
          label={absolute ? '描边粗细 (px)' : '描边粗细'}
          value={weight}
          set={absolute ? setFixedWeight : setBaseWeight}
          min={1}
          max={3}
          step={0.25}
        />
        {strokeMode === 'adaptive' && (
          <Range
            label="最小线宽"
            value={minimum}
            set={setMinimum}
            min={0.75}
            max={2.5}
            step={0.25}
            unit=" px"
          />
        )}
        <Toggle label="显示名称" value={labels} set={setLabels} />
      </div>
    </div>
  )
  const inspector = current ? (
    <Inspector
      item={current}
      Glyph={icons[current.component]}
      variant={variant}
      weight={weight}
      strokeMode={strokeMode}
      minimum={minimum}
      fav={fav}
      toggleFavorite={toggleFavorite}
      notify={notify}
    />
  ) : (
    <div className="empty">暂无可预览的图标</div>
  )
  return (
    <>
      <Header />
      <main>
        <aside className="desktop border-r">{filters}</aside>
        <section className="flex min-w-0 flex-col min-h-0">
          <div className="toolbar flex items-center gap-3 border-b px-4 md:px-6">
            <button
              className="mobile"
              aria-label="打开筛选"
              onClick={() => setPanel('filter')}
            >
              <SlidersIcon size={20} />
            </button>
            <SearchIcon size={20} className="text-muted shrink-0" />
            <input
              id="q"
              ref={search}
              placeholder="搜索图标名称或关键词"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="搜索图标"
              className="grow min-w-0 text-sm outline-none!"
            />
            {query ? (
              <button onClick={() => setQuery('')} aria-label="清除搜索">
                <CloseIcon size={16} />
              </button>
            ) : (
              <kbd className="border text-muted px-2 py-0.5 hidden sm:block">
                /
              </kbd>
            )}
            <span className="text-muted whitespace-nowrap border-l pl-4 text-xs">
              {list.length} 个图标
            </span>
          </div>
          <div ref={grid} className="overflow-y-auto grow">
            {list.length ? (
              <div className="catalog" ref={pixels}>
                <IconProvider
                  size={scale}
                  strokeWidth={weight}
                  strokeMode={strokeMode}
                  minStrokeWidth={minimum}
                  variant={variant}
                >
                  {list.map((i) => {
                    const Glyph = icons[i.component]
                    return (
                      <div
                        className="cell"
                        key={i.name}
                        onMouseEnter={({ currentTarget: cell }) => {
                          const viewport = grid.current
                          if (!viewport) return
                          const box = cell.getBoundingClientRect()
                          const bounds = viewport.getBoundingClientRect()
                          const room = (n: number, max: number) =>
                            -Math.min(max, Math.max(0, Math.floor(n))) + 'px'
                          cell.style.setProperty(
                            '--lift',
                            [
                              room(box.top - bounds.top, 8),
                              room(
                                bounds.left + viewport.clientWidth - box.right,
                                5,
                              ),
                              room(bounds.bottom - box.bottom, 2),
                              room(box.left - bounds.left, 5),
                            ].join(' '),
                          )
                        }}
                      >
                        <button
                          className="tile"
                          aria-label={i.name}
                          aria-pressed={current.name === i.name}
                          onClick={() => {
                            setSelected(i.name)
                            if (innerWidth < 960) setPanel('preview')
                          }}
                        >
                          <span className="icon-frame">
                            <Glyph className="snap-icon" />
                          </span>
                          {labels && (
                            <span className="text-[12px] truncate max-w-full">
                              {i.name}
                            </span>
                          )}
                          {favorites.includes(i.name) && (
                            <HeartIcon
                              size={12}
                              variant="filled"
                              className="absolute top-2 left-2 text-accent"
                            />
                          )}
                        </button>
                      </div>
                    )
                  })}
                </IconProvider>
              </div>
            ) : (
              <div className="empty">
                {category === '我的收藏' && !favorites.length
                  ? '还没有收藏的图标'
                  : '没有匹配的图标'}
                <button className="text-accent" onClick={reset}>
                  查看全部图标
                </button>
              </div>
            )}
          </div>
        </section>
        <aside className="desktop border-l">{inspector}</aside>
      </main>
      <Dialog.Root
        open={!!panel}
        onOpenChange={(open) => {
          if (!open) setPanel('')
        }}
      >
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 bg-black/75 z-20" />
          <Dialog.Popup
            className={`fixed inset-y-0 z-30 w-[min(100%,360px)] overflow-auto bg-panel border-x ${panel === 'filter' ? 'left-0' : 'right-0'}`}
          >
            <div className="px-5 h-13 border-b flex items-center justify-between">
              <Dialog.Title>
                {panel === 'filter' ? '筛选与显示' : '图标预览'}
              </Dialog.Title>
              <Dialog.Close aria-label="关闭">
                <CloseIcon size={20} />
              </Dialog.Close>
            </div>
            {panel === 'filter' ? filters : inspector}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
      {message && (
        <div
          role="status"
          className="fixed z-60 bottom-6 bg-accent px-4 py-2 text-black left-1/2 -translate-x-1/2"
        >
          {message}
        </div>
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
