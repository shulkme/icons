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
    items.find((i) => i.name === 'file-code-2').component,
    'FileCode2Icon',
  )
  assert.equal(
    items.find((i) => i.name === 'columns-3').component,
    'Columns3Icon',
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
    assert.match(filled, /fill="#345"/)
    assert.match(filled, /fill-rule="evenodd"/)
    assert(!filled.includes('stroke-width'))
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
        h(icons.IconProvider, { color: 'blue' }, h(icons.SearchIcon, props)),
      ),
    )
  const solid = render({})
  assert.match(solid, /width="40"/)
  assert.match(solid, /fill="blue"/)
  assert(!solid.includes('stroke-width'))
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
test('固定描边逐个图形生效，可继承、关闭，实心图标不受影响', () => {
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
  assert(!render({ variant: 'filled' }).includes('vector-effect'))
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
