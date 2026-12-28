import { DOMParser } from '@xmldom/xmldom'
import parse from 'svg-path-parser'
import assert from 'node:assert/strict'

export const base = {
  xmlns: 'http://www.w3.org/2000/svg',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '1.75',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
}
export const attrs = (o) =>
  Object.entries(o)
    .map(([k, v]) => k + '="' + v + '"')
    .join(' ')
export const validName = (n) => /^[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*$/.test(n)
export function metadata(category, keywords) {
  assert(
    /^[\p{L}\d-]+$/u.test(category) &&
      /^[\p{L}\d -]+$/u.test(keywords) &&
      keywords.trim(),
    '分类或关键词不规范',
  )
}
function inside(...values) {
  assert(
    values.every((v) => v >= 2 && v <= 22),
    '图形中心线超出 2–22 安全区',
  )
}
function checkPath(d) {
  assert(/^[MLHVQCZ\d., \n-]+$/.test(d), '仅支持绝对路径 M L H V Q C Z')
  const commands = parse.makeAbsolute(parse(d))
  assert(
    commands.some((p) => !['M', 'Z'].includes(p.code)),
    '空路径',
  )
  for (const p of commands) {
    inside(p.x, p.y)
    if (!['C', 'Q'].includes(p.code)) continue
    for (let i = 1; i < 100; i++) {
      const t = i / 100,
        u = 1 - t
      for (const a of ['x', 'y']) {
        const start = p[a + '0'],
          end = p[a],
          b = p[a + '1'],
          c = p[a + '2']
        inside(
          p.code === 'Q'
            ? u * u * start + 2 * u * t * b + t * t * end
            : u ** 3 * start +
                3 * u * u * t * b +
                3 * u * t * t * c +
                t ** 3 * end,
        )
      }
    }
  }
}
export const filledBase = {
  xmlns: base.xmlns,
  viewBox: base.viewBox,
  fill: 'currentColor',
  'fill-rule': 'evenodd',
}
export function inspect(name, source, filled = false) {
  assert(validName(name), '文件名应为 kebab-case')
  assert(!/<!|<\?|&/.test(source), '仅接受纯 SVG 图形')
  const root = new DOMParser({
    onError: (_, msg) => {
      throw Error(msg)
    },
  }).parseFromString(source, 'image/svg+xml').documentElement
  assert.equal(root.tagName, 'svg')
  const schema = filled ? filledBase : base
  for (const [key, v] of Object.entries(schema))
    assert.equal(root.getAttribute(key), v, key + ' 应为 ' + v)
  const category = root.getAttribute('data-category') || '',
    keywords = root.getAttribute('data-keywords') || ''
  if (!filled) metadata(category, keywords)
  assert.equal(
    root.attributes.length,
    Object.keys(schema).length + (filled ? 0 : 2),
    '根元素有额外属性',
  )
  const shapes = []
  for (const el of Array.from(root.childNodes)) {
    if (el.nodeType === 3 && !el.data.trim()) continue
    const tag = el.tagName,
      keys = new Map([
        ['path', ['d']],
        ['circle', ['cx', 'cy', 'r']],
        ['rect', ['x', 'y', 'width', 'height', 'rx']],
      ]).get(tag)
    assert(
      keys && !el.hasChildNodes() && el.attributes.length === keys.length,
      '仅允许 path、circle、rect 和指定的几何属性',
    )
    const props = {}
    for (const k of keys) {
      const value = el.getAttribute(k)
      assert(value, '缺少 ' + k)
      if (k === 'd') {
        checkPath(value)
        if (filled)
          assert(
            value
              .split('M')
              .slice(1)
              .every((p) => p.trim().endsWith('Z')),
            '实心轮廓必须闭合',
          )
      } else assert(/^\d+(\.\d+)?$/.test(value), '几何属性必须为非负数')
      props[k] = value
    }
    if (tag === 'rect') {
      const [x, y, w, h, r] = keys.map((k) => +props[k])
      inside(x, y, x + w, y + h)
      assert.equal(
        r,
        Math.min(w, h) >= 10 ? 3 : 2,
        '矩形短边 ≥10 用 rx=3，否则用 rx=2',
      )
      assert(Math.min(w, h) >= 2 * r)
    }
    if (tag === 'circle') {
      const [x, y, r] = keys.map((k) => +props[k])
      assert(r >= 1)
      inside(x - r, x + r, y - r, y + r)
    }
    shapes.push([tag, props])
  }
  assert(shapes.length, '缺少图形')
  const pascalName = name
    .split('-')
    .map((s) => s[0].toUpperCase() + s.slice(1))
    .join('')
  const component = pascalName + 'Icon'
  const body = shapes.map(([tag, o]) => `<${tag} ${attrs(o)}/>`).join('')
  return { name, component, category, keywords, body, shapes }
}
