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
        name.replace(/(^|-)([a-z])/g, (_, prefix, letter) =>
          letter.toUpperCase(),
        ) + 'Icon',
    )
    .sort()
  assert.deepEqual(Object.keys(icons).sort(), expected)
  const declarations = read('dist/index.d.ts')
  const names = [...declarations.matchAll(/export declare function (\w+)\(/g)]
  assert.deepEqual(names.map((m) => m[1]).sort(), expected)
  assert.equal(
    items.find((i) => i.name === 'arrow-left').component,
    'ArrowLeftIcon',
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
  assert.equal(Object.keys(icons).length, items.length)
  for (const i of items) {
    assert.equal(read('dist/svg/' + i.name + '.svg').trim(), i.svg)
    const html = renderToStaticMarkup(
      createElement(icons[i.component], { size: 20, 'aria-label': 'test' }),
    )
    assert.match(html, /width="20"/)
    assert.match(html, /stroke-width="1.75"/)
    assert(!html.includes('aria-hidden'))
    assert.match(
      renderToStaticMarkup(createElement(icons[i.component])),
      /aria-hidden="true"/,
    )
  }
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
  assert.throws(() => inspect('bad', source.replace('1.75', '2')))
})
