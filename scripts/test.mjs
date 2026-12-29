import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as icons from '../dist/index.js'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { inspect } from './design.mjs'
import { build } from 'esbuild'
const read = (f) => fs.readFileSync(f, 'utf8')
const items = JSON.parse(read('dist/catalog.json'))
test('全库按英文名称 A–Z 排列，基础名排在扩展名之前', () => {
  const names = items.map((i) => i.name)
  assert.deepEqual(
    names,
    [...names].sort(new Intl.Collator('en', { numeric: true }).compare),
  )
  assert(names.indexOf('archive') < names.indexOf('archive-restore'))
})
test('所有 React 导出和声明均使用 PascalCase + Icon，不保留旧别名', () => {
  const expected = items
    .map(
      ({ name }) =>
        name.replace(/(^|-)([a-z0-9])/g, (_, prefix, letter) =>
          letter.toUpperCase(),
        ) + 'Icon',
    )
    .sort()
  expected.push('IconProvider')
  expected.sort()
  assert.deepEqual(Object.keys(icons).sort(), expected)
  const declarations = read('dist/index.d.ts')
  const names = [...declarations.matchAll(/export declare function (\w+)\(/g)]
  assert.deepEqual(names.map((m) => m[1]).sort(), expected)
  assert.equal(
    items.find((i) => i.name === 'arrow-left').component,
    'ArrowLeftIcon',
  )
  assert.equal(
    items.find((i) => i.name === 'file-code').component,
    'FileCodeIcon',
  )
  assert.equal(items.find((i) => i.name === 'columns').component, 'ColumnsIcon')
})
test('编号款必须存在同名基础款，生成目录不保留孤立的旧文件', () => {
  const names = new Set(items.map(({ name }) => name))
  for (const name of names) {
    assert(names.has(name.replace(/-\d+$/, '')), name)
  }
  assert.deepEqual(
    fs
      .readdirSync('icons/filled')
      .filter((file) => file.endsWith('.svg'))
      .sort(),
    [...names].map((name) => name + '.svg').sort(),
  )
})
test('Tree shaking 仅保留使用的 React 图标', async () => {
  const pkg = JSON.parse(read('package.json'))
  assert.equal(pkg.sideEffects, false)
  for (const [used, files] of [
    [[], []],
    [['SearchIcon'], ['search.js']],
    [
      ['SearchIcon', 'ArrowLeftIcon'],
      ['arrow-left.js', 'search.js'],
    ],
  ]) {
    const result = await build({
      stdin: {
        contents: `import { SearchIcon, ArrowLeftIcon, BloomIcon } from '@shulk/icons'
          export default [${used.join(',')}] `,
        resolveDir: process.cwd(),
      },
      bundle: true,
      format: 'esm',
      minify: true,
      external: ['react'],
      metafile: true,
      write: false,
    })
    const output = Object.values(result.metafile.outputs)[0]
    const retained = Object.entries(output.inputs)
      .filter(([, input]) => input.bytesInOutput > 0)
      .map(([file]) => file.replaceAll('\\', '/'))
      .filter((file) => file.includes('dist/react/'))
      .map((file) => file.split('/').pop())
    assert.deepEqual(retained.sort(), files)
    console.log(
      `保留 ${retained.length} 个图标，构建结果 ${output.bytes} 字节（不含 React）`,
    )
  }
})
test('SVG、目录与 React 组件一致', () => {
  assert.equal(Object.keys(icons).length, items.length + 1)
  for (const i of items) {
    assert.equal(read('dist/svg/' + i.name + '.svg').trim(), i.svg)
    assert.equal(read('dist/svg/filled/' + i.name + '.svg').trim(), i.filledSvg)
    const filled = renderToStaticMarkup(
      createElement(icons[i.component], { variant: 'filled', color: '#345' }),
    )
    assert.match(filled, /stroke="#345"/)
    assert.match(filled, /stroke-width="2"/)
    assert.equal(read('icons/filled/' + i.name + '.svg').trim(), i.filledSvg)
    const html = renderToStaticMarkup(
      createElement(icons[i.component], { size: 20, 'aria-label': 'test' }),
    )
    assert.match(html, /width="20"/)
    assert.match(html, /stroke-width="2"/)
    assert(!html.includes('aria-hidden'))
    assert.match(
      renderToStaticMarkup(createElement(icons[i.component])),
      /aria-hidden="true"/,
    )
  }
})
test('嵌套 IconProvider 继承未指定的属性，组件属性优先', () => {
  const h = createElement
  const render = (props) =>
    renderToStaticMarkup(
      h(
        icons.IconProvider,
        { size: 40, variant: 'filled', strokeWidth: 2.5, color: 'red' },
        h(icons.IconProvider, { color: 'blue' }, h(icons.HomeIcon, props)),
      ),
    )
  const solid = render({})
  assert.match(solid, /width="40"/)
  assert.match(solid, /fill="blue"/)
  assert.match(solid, /stroke-width="2.5"/)
  assert.match(render({ variant: 'outline' }), /stroke-width="2.5"/)
  const local = render({
    size: '1em',
    color: 'green',
    strokeWidth: 1,
    variant: 'outline',
  })
  assert.match(local, /height="1em"/)
  assert.match(local, /stroke="green"/)
  assert.match(local, /stroke-width="1"/)
  assert(!local.includes('variant='))
  assert.match(renderToStaticMarkup(h(icons.SearchIcon)), /width="24"/)
})
test('固定描边逐个图形生效，可继承、关闭，切换变体保留描边', () => {
  const h = createElement
  const render = (props) =>
    renderToStaticMarkup(
      h(
        icons.IconProvider,
        { absoluteStrokeWidth: true, strokeWidth: 1.5 },
        h(icons.IconProvider, { size: '1em' }, h(icons.SearchIcon, props)),
      ),
    )
  assert.equal(
    render({}).match(/vector-effect="non-scaling-stroke"/g).length,
    2,
  )
  assert.match(render({}), /stroke-width="1.5"/)
  assert(!render({ absoluteStrokeWidth: false }).includes('vector-effect'))
  assert.equal(render({ variant: 'filled' }), render({}))
  assert(!renderToStaticMarkup(h(icons.SearchIcon)).includes('vector-effect'))
})
test('自适应描边使用最小线宽，并可通过 Provider 或单个图标切换模式', () => {
  const h = createElement
  const render = (size, props = {}, provider = {}) =>
    renderToStaticMarkup(
      h(icons.IconProvider, provider, h(icons.SearchIcon, { size, ...props })),
    )
  for (const [size, expected] of [
    [12, 3],
    [16, 2.25],
    ['16px', 2.25],
    [18, 2],
    [24, 2],
    [48, 2],
  ]) {
    assert(render(size).includes('stroke-width="' + expected + '"'))
  }
  assert.match(render(16, {}, { minStrokeWidth: 2 }), /stroke-width="3"/)
  assert.match(
    render(16, { strokeMode: 'relative' }, { minStrokeWidth: 2 }),
    /stroke-width="2"/,
  )
  assert.match(
    render(16, { strokeMode: 'adaptive' }, { absoluteStrokeWidth: true }),
    /stroke-width="2.25"/,
  )
  assert.match(render(48, {}, { strokeMode: 'absolute' }), /non-scaling-stroke/)
  assert.match(render('1em'), /stroke-width="2"/)
})
test('拒绝不符合标准的图标', () => {
  const source = read('icons/' + items[0].name + '.svg')
  for (const bad of [
    '<rect x="4" y="4" width="16" height="16" rx="1"/>',
    '<circle cx="3" cy="3" r="3"/>',
    '<path d="M4 4 L30 18"/>',
    '<script/>',
    '<path stroke="red" d="M3 3 L6 6"/>',
  ]) {
    assert.throws(() =>
      inspect('bad', source.replace('</svg>', bad + '</svg>')),
    )
  }
  assert.throws(() =>
    inspect('bad', source.replace('stroke-width="2"', 'stroke-width="1.75"')),
  )
})

test('货币图标可按符号检索，同一符号只对应一个图标', () => {
  const currencies = items.filter((i) => i.category === '货币')
  const symbols = new Set()
  for (const { name, keywords } of currencies) {
    const signs = keywords.match(/\p{Sc}/gu)
    assert(signs, name)
    for (const sign of signs) {
      assert(!symbols.has(sign), sign)
      symbols.add(sign)
    }
  }
  for (const key of ['¥', '￥', 'CNY', 'RMB', 'JPY']) {
    const match = currencies.find((i) => i.keywords.split(' ').includes(key))
    assert.equal(match?.name, 'currency-yen', key)
  }
})

test('纯线条的两种变体完全一致', () => {
  for (const i of items) {
    const source = read('icons/' + i.name + '.svg')
    if (
      /<circle|<rect|Z/.test(source) ||
      ['brain', 'plug', 'trash', 'eye-off', 'pin-off'].includes(i.name)
    )
      continue
    assert.equal(i.filledSvg, i.svg, i.name)
    for (const size of [16, 24, 48]) {
      const render = (variant) =>
        renderToStaticMarkup(
          createElement(icons[i.component], { variant, size }),
        )
      assert.equal(render('filled'), render('outline'), i.name)
    }
  }
})
test('Home 的短横由原路径镂空，多实例不共享蒙版', () => {
  const render = () =>
    createElement(icons.HomeIcon, { variant: 'filled', size: 16 })
  const markup = renderToStaticMarkup(
    createElement('div', null, render(), render()),
  )
  const ids = Array.from(markup.matchAll(/<mask id="([^"]+)"/g), (m) => m[1])
  assert.equal(new Set(ids).size, 2)
  for (const id of ids) assert(markup.includes('mask="url(#' + id + ')"'))
  assert(
    markup.includes(
      '<path d="M10 16 H14" stroke="black" fill="none"></path></mask>',
    ),
  )
  assert.match(markup, /stroke-width="2.25"/)
})

test('分割线贯穿描边，内部镂空只作用于填色区域', () => {
  const get = (name) => items.find((i) => i.name === name).filledSvg
  for (const name of [
    'edit',
    'pencil',
    'wand',
    'send',
    'hand',
    'brain',
    'globe',
    'credit-card',
    'cube',
    'help',
  ]) {
    assert(
      get(name).includes('<g mask="') && get(name).endsWith('</g></svg>'),
      name,
    )
  }
  for (const name of [
    'home',
    'camera',
    'eye',
    'file',
    'file-code',
    'file-text',
    'qr-code',
  ]) {
    assert(
      get(name).includes('</mask>') && !get(name).endsWith('</g></svg>'),
      name,
    )
  }
})

test('宝石和地球的内部切割线与线框重合', () => {
  for (const name of ['gem', 'globe']) {
    const { svg, filledSvg } = items.find((item) => item.name === name)
    const paths = [...svg.matchAll(/<path d="([^"]+)"/g)].slice(-2)
    assert.equal(paths.length, 2)
    const mask = filledSvg.split('</mask>')[0]
    for (const [, d] of paths) {
      assert(mask.includes(`<path d="${d}" stroke="black"`), name)
    }
  }
})

test('扫描框沿用全屏图标的拐角，鼠标指针只省略右下角', () => {
  const paths = (name) =>
    inspect(name, read('icons/' + name + '.svg')).shapes.flatMap(
      ([, { d }]) => d?.split(/\s+(?=M)/) ?? [],
    )
  const corners = paths('fullscreen')
  assert.equal(corners.length, 4)
  for (const name of ['scan', 'scan-face', 'fit-screen', 'pasted-text']) {
    assert.deepEqual(paths(name).slice(0, 4), corners, name)
  }
  assert.deepEqual(paths('scan-mouse-pointer').slice(1), [
    corners[0],
    corners[1],
    corners[3],
  ])
})

test('橡皮擦的分割不影响底线', () => {
  const get = (name) => items.find((i) => i.name === name)
  assert.match(get('clear').filledSvg, /<\/g><path d="M11 20 H21"/)
})

test('所有 off 图标的切口贯穿描边，斜杠独立绘制', () => {
  const offIcons = items.filter(({ name }) => /-off(?:-\d+)?$/.test(name))
  assert(offIcons.some(({ name }) => name === 'eye-off'))
  assert(offIcons.some(({ name }) => name === 'pin-off-2'))
  for (const { name, svg, filledSvg } of offIcons) {
    assert.match(
      filledSvg,
      /<path d="M0 0 H4.5 L24 19.5 V24 Z" fill="black"/,
      name,
    )
    const outside = filledSvg.slice(filledSvg.lastIndexOf('</g>'))
    assert.match(outside, /<path d="M3 3 L21 21"><\/path><\/svg>$/, name)
    const edge = [...svg.matchAll(/<path d="([^"]+)"/g)][1][1]
    assert(filledSvg.includes('d="' + edge + ' Z"'), name)
  }
})

test('关闭震动时两侧波纹保留原始形状，且不受斜杠蒙版影响', () => {
  const { svg } = items.find((i) => i.name === 'vibrate')
  const off = items.find((i) => i.name === 'vibrate-off')
  const waves = [...svg.matchAll(/<path d="[^"]+"><\/path>/g)].slice(-2)
  assert.equal(waves.length, 2)
  const outside = off.filledSvg.slice(off.filledSvg.lastIndexOf('</g>'))
  for (const [wave] of waves) {
    assert(off.svg.includes(wave))
    assert(outside.includes(wave))
  }
})

test('Appearance 仅在线框版绘制内圈和分隔线，两版共用右半圆填充', () => {
  const { svg, filledSvg } = items.find((item) => item.name === 'appearance')
  const half = svg.match(/<path d="(M12 8 C[^"]+ Z)" fill="currentColor"/)?.[1]
  assert(half && filledSvg.includes(half))
  assert.match(svg, /r="4"/)
  assert.match(svg, /M12 3 V8/)
  assert.match(svg, /M12 16 V21/)
  assert.doesNotMatch(filledSvg, /r="4"|M12 3 V8|M12 16 V21/)
  assert.match(filledSvg, /M12 3 C/)
})

test('Wi-Fi 三段弧线等距，底部扇形在两种变体中均为实心', () => {
  const { svg, filledSvg } = items.find((item) => item.name === 'wifi')
  assert.equal(svg, filledSvg)
  const arcs = [...read('icons/wifi.svg').matchAll(/M([\d.]+) ([\d.]+) C/g)]
    .map(([, x, y]) => Math.hypot(x - 12, y - 18.5))
  assert.equal(arcs.length, 3)
  assert(Math.abs(arcs[0] - 2 * arcs[1] + arcs[2]) < 0.002)
  for (const variant of ['outline', 'filled']) {
    const html = renderToStaticMarkup(
      createElement(icons.WifiIcon, { variant, color: '#345', strokeWidth: 1 }),
    )
    assert.match(html, /<path d="[^"]+ Z" fill="#345" stroke="none"/)
  }
})

test('Spin 保留八档明暗，拒绝无效的路径透明度', () => {
  const source = read('icons/spin.svg')
  const { svg } = items.find((i) => i.name === 'spin')
  assert.equal((svg.match(/<path /g) ?? []).length, 8)
  assert.equal(new Set(svg.match(/opacity="[^"]+"/g)).size, 7)
  for (const value of ['0', '-1', '1.1', 'inherit']) {
    assert.throws(() => inspect('spin', source.replace('0.16', value)))
  }
})

test('加载弧线保持半径 9，端点与圆相切', () => {
  const { svg, filledSvg } = items.find((i) => i.name === 'loader')
  assert.equal(svg, filledSvg)
  const values = svg
    .match(/<path d="([^"]+)"/)[1]
    .match(/[\d.]+/g)
    .map(Number)
  assert.equal(values.length, 20)
  assert.deepEqual(values.slice(0, 3), [21, 12, 21])
  assert.deepEqual(values.slice(-3), [3, 12, 3])
  for (let i = 0; i < 18; i += 6) {
    for (let k = 0; k <= 100; k++) {
      const t = k / 100,
        u = 1 - t
      const [x, y] = [i, i + 1].map(
        (j) =>
          u ** 3 * values[j] +
          3 * u * u * t * values[j + 2] +
          3 * u * t * t * values[j + 4] +
          t ** 3 * values[j + 6],
      )
      assert(Math.abs(Math.hypot(x - 12, y - 12) - 9) < 0.003)
    }
  }
})

test('自动发布跳过重复构建和占用版本，允许指定更高版本', async () => {
  const { chooseVersion } = await import('./version.mjs')
  const registry = {
    'dist-tags': { latest: '0.1.9' },
    versions: { '0.1.9': { shulkBuild: 'a' }, '0.1.10': {} },
  }
  assert.equal(chooseVersion('0.1.0', null, 'a'), '0.1.0')
  assert.equal(chooseVersion('0.1.0', registry, 'a'), null)
  assert.equal(chooseVersion('0.1.0', registry, 'b'), '0.1.11')
  assert.equal(chooseVersion('0.2.0', registry, 'a'), '0.2.0')
  assert.throws(() => chooseVersion('0.1.10', registry, 'b'))
})
