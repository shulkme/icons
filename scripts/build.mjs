import fs from 'node:fs'
import assert from 'node:assert/strict'
import { inspect } from './design.mjs'
import { geometry } from './fills.mjs'
import { Icon } from './runtime.js'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
const read = (f) => fs.readFileSync(f, 'utf8')
const write = (f, s) => fs.writeFileSync(f, s + '\n')

const list = fs
  .readdirSync('icons')
  .filter((f) => f.endsWith('.svg'))
  .map((f) => {
    try {
      const { body, shapes, ...meta } = inspect(
        f.slice(0, -4),
        read('icons/' + f),
      )
      return { ...meta, ...geometry(meta.name, shapes) }
    } catch (e) {
      throw Error(f + ' — ' + e.message)
    }
  })
  .sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }))
assert(list.length)
const names = new Set(list.map((i) => i.name))
for (const name of names) {
  const base = name.replace(/-\d+$/, '')
  assert(names.has(base), name + ' 缺少基础款，请先命名为 ' + base)
}
assert.equal(new Set(list.map((i) => i.component)).size, list.length)
console.log(list.length + ' icons OK')
if (process.argv.includes('--check')) process.exit(0)
fs.rmSync('dist', { recursive: true, force: true })
fs.mkdirSync('dist/svg/filled', { recursive: true })
fs.mkdirSync('dist/react')

const exports = [],
  types = [],
  catalog = []
fs.copyFileSync('scripts/runtime.js', 'dist/runtime.js')
const nodes = (items) => JSON.stringify(items)
for (const { name, component, outline, filled, ...meta } of list) {
  const render = (variant) =>
    renderToStaticMarkup(createElement(Icon, { outline, filled, variant }), {
      identifierPrefix: name + '-',
    }).replace(' aria-hidden="true"', '')
  const svg = render('outline')
  write('dist/svg/' + name + '.svg', svg)
  const filledSvg = filled ? render('filled') : svg
  const snapshot = 'icons/filled/' + name + '.svg'
  if (
    process.argv.includes('--sync') &&
    (!fs.existsSync(snapshot) || read(snapshot).trim() !== filledSvg)
  )
    write(snapshot, filledSvg)
  write('dist/svg/filled/' + name + '.svg', filledSvg)
  catalog.push({ name, component, ...meta, svg, filledSvg })
  write(
    'dist/react/' + name + '.js',
    `'use client'
import {createElement} from 'react'
import {Icon} from '../runtime.js'
const outline=${nodes(outline)}
const filled=${nodes(filled)}
export function ${component}(props){return createElement(Icon,{...props,outline,filled})}`,
  )
  exports.push(`export {${component}} from './react/${name}.js'`)
  types.push(
    `export declare function ${component}(props: IconProps): ReactElement`,
  )
}
write(
  'dist/index.js',
  "export {IconProvider} from './runtime.js'\n" + exports.join('\n'),
)
write(
  'dist/index.d.ts',
  `import type {ComponentPropsWithoutRef,ReactElement,ReactNode} from 'react'
export type IconVariant='outline'|'filled'
export type StrokeMode='adaptive'|'relative'|'absolute'
export type IconDefaults={size?: number|string;color?: string;strokeWidth?: number|string;strokeMode?:StrokeMode;minStrokeWidth?:number;absoluteStrokeWidth?:boolean;variant?:IconVariant}
export type IconProps=ComponentPropsWithoutRef<'svg'> & IconDefaults
export type IconProviderProps=IconDefaults & {children?:ReactNode}
export declare function IconProvider(props:IconProviderProps):ReactElement
${types.join('\n')}`,
)
write('dist/catalog.json', JSON.stringify(catalog))
