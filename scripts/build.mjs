import fs from 'node:fs'
import assert from 'node:assert/strict'
import { inspect, base, attrs } from './design.mjs'
const read = (f) => fs.readFileSync(f, 'utf8')
const write = (f, s) => fs.writeFileSync(f, s + '\n')
const pkg = JSON.parse(read('package.json'))
const order = ['通用', '操作', '导航', '文件', '媒体', '沟通']
const rank = (c) => (order.includes(c) ? order.indexOf(c) : order.length)
const list = fs
  .readdirSync('icons')
  .filter((f) => f.endsWith('.svg'))
  .sort()
  .map((f) => {
    try {
      return inspect(f.slice(0, -4), read('icons/' + f))
    } catch (e) {
      throw Error(f + ' — ' + e.message)
    }
  })
  .sort((a, b) => rank(a.category) - rank(b.category))
assert(list.length)
assert.equal(new Set(list.map((i) => i.component)).size, list.length)
console.log(list.length + ' icons OK')
if (process.argv.includes('--check')) process.exit(0)
fs.rmSync('dist', { recursive: true, force: true })
fs.mkdirSync('dist/svg', { recursive: true })
fs.mkdirSync('dist/react')
fs.mkdirSync('preview', { recursive: true })
const exports = [],
  types = [],
  catalog = []
for (const { name, component, body, shapes, ...meta } of list) {
  const svg = `<svg ${attrs(base)} width="24" height="24">${body}</svg>`
  write('dist/svg/' + name + '.svg', svg)
  catalog.push({ name, component, ...meta, svg })
  write(
    'dist/react/' + name + '.js',
    `import {createElement as h} from 'react'
export function ${component}({size=24, color='currentColor', strokeWidth=1.75, ...props}={}){
  return h('svg',{xmlns:'http://www.w3.org/2000/svg',viewBox:'0 0 24 24',width:size,height:size,fill:'none',stroke:color,strokeWidth,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':props['aria-label']||props['aria-labelledby']?undefined:true,...props},
    ${shapes.map(([t, p]) => `h('${t}',${JSON.stringify(p)})`).join(',\n    ')})
}`,
  )
  exports.push(`export {${component}} from './react/${name}.js'`)
  types.push(
    `export declare function ${component}(props: IconProps): ReactElement`,
  )
}
write('dist/index.js', exports.join('\n'))
write(
  'dist/index.d.ts',
  `import type {ComponentPropsWithoutRef,ReactElement} from 'react'
export type IconProps=ComponentPropsWithoutRef<'svg'> & {size?: number|string}
${types.join('\n')}`,
)
write('dist/catalog.json', JSON.stringify(catalog))
const data = JSON.stringify({
  catalog,
  version: pkg.version,
  pkg: pkg.name,
  private: pkg.private,
}).replaceAll('<', '\\u003c')
write(
  'preview/index.html',
  read('site/index.html').replace('__ICON_DATA__', () => data),
)
fs.mkdirSync('docs', { recursive: true })
fs.copyFileSync('preview/index.html', 'docs/index.html')
