import fs from 'node:fs'
import { base, attrs, validName, metadata } from './design.mjs'
const [name, category = '通用', ...tags] = process.argv.slice(2)
if (!name || !validName(name))
  throw Error('用法 npm run add -- smart-album 媒体 智能 相册')
const keywords = tags.join(' ') || name
metadata(category, keywords)
fs.writeFileSync(
  'icons/' + name + '.svg',
  `<svg ${attrs(base)} data-category="${category}" data-keywords="${keywords}">
  <!-- 替换本行，填入原创几何路径 -->
</svg>
`,
  { flag: 'wx' },
)
console.log('请替换 icons/' + name + '.svg 中的注释后执行 npm run build')
