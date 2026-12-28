import fs from 'node:fs'
import assert from 'node:assert/strict'
import { inspect, base, filledBase, attrs } from './design.mjs'
const read = (f) => fs.readFileSync(f, 'utf8')
const write = (f, s) => fs.writeFileSync(f, s + '\n')

const order = [
  '通用',
  '操作',
  '导航',
  '布局',
  '文件',
  '媒体',
  '沟通',
  '设备',
  '开发',
  '安全',
]
const rank = (c) => (order.includes(c) ? order.indexOf(c) : order.length)
const list = fs
  .readdirSync('icons')
  .filter((f) => f.endsWith('.svg'))
  .sort()
  .map((f) => {
    try {
      return {
        ...inspect(f.slice(0, -4), read('icons/' + f)),
        filled: inspect(f.slice(0, -4), read('icons/filled/' + f), true),
      }
    } catch (e) {
      throw Error(f + ' — ' + e.message)
    }
  })
  .sort((a, b) => rank(a.category) - rank(b.category))
assert(list.length)
assert.equal(
  list.length,
  fs.readdirSync('icons/filled').filter((f) => f.endsWith('.svg')).length,
  '存在多余实心图标',
)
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
for (const { name, component, body, shapes, filled, ...meta } of list) {
  const svg = `<svg ${attrs(base)} width="24" height="24">${body}</svg>`
  write('dist/svg/' + name + '.svg', svg)
  const filledSvg = `<svg ${attrs(filledBase)} width="24" height="24">${filled.body}</svg>`
  write('dist/svg/filled/' + name + '.svg', filledSvg)
  catalog.push({ name, component, ...meta, svg, filledSvg })
  write(
    'dist/react/' + name + '.js',
    `'use client'
import {createElement} from 'react'
import {Icon} from '../runtime.js'
const outline=${nodes(shapes)}
const filled=${nodes(filled.shapes)}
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
