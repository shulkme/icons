import fs from 'node:fs'
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'))
if (pkg.private || pkg.name === 'fold-icons-starter')
  throw Error('请先设置自己的 npm 包名，确认授权方式并移除 private 字段。')
