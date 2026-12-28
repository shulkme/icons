import { watch, readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createServer } from 'node:http'
let revision = 0,
  timer
function build() {
  try {
    execFileSync(process.execPath, ['scripts/build.mjs'], { stdio: 'inherit' })
    revision++
  } catch {
    console.log('等待修正后重试')
  }
}
build()
for (const f of ['icons', 'site', 'package.json'])
  watch(f, () => {
    clearTimeout(timer)
    timer = setTimeout(build, 180)
  })
const port = Number(process.env.PORT || 4173)
createServer((req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  if (req.url === '/revision') return res.end(String(revision))
  res.setHeader('Content-Type', 'text/html;charset=utf-8')
  if (!revision) return res.end('请先修正终端中的错误，然后刷新')
  res.end(
    readFileSync('preview/index.html', 'utf8').replace(
      '</body>',
      `<script>setInterval(async()=>{if(await(await fetch('/revision')).text()!=='${revision}') location.reload()},800)</script></body>`,
    ),
  )
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port))
