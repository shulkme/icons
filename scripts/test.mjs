import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as icons from '../dist/index.js'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { inspect } from './design.mjs'
const read = (f) => fs.readFileSync(f, 'utf8')
const items = JSON.parse(read('dist/catalog.json'))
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
