import fs from 'node:fs'
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'))
if (pkg.name !== '@shulk/icons') throw Error('发布包名应为 @shulk/icons')
if (pkg.private)
  throw Error('请确认授权方式并移除 private 字段后再发布。')
