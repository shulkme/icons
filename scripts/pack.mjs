import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { chooseVersion } from './version.mjs'

const root = JSON.parse(fs.readFileSync('package.json', 'utf8'))
assert.equal(root.name, '@shulk/icons')
const catalog = JSON.parse(fs.readFileSync('dist/catalog.json', 'utf8'))
const files = [
  'README.md',
  'README.zh-CN.md',
  'LICENSE',
  'dist/index.js',
  'dist/index.d.ts',
  'dist/runtime.js',
  ...catalog.map(({ name }) => {
    assert(/^[a-z0-9-]+$/.test(name))
    return 'dist/react/' + name + '.js'
  }),
].sort()
const manifest = Object.fromEntries(
  [
    'name',
    'description',
    'type',
    'sideEffects',
    'main',
    'types',
    'exports',
    'peerDependencies',
    'repository',
    'homepage',
    'license',
  ]
    .filter((key) => key in root)
    .map((key) => [key, root[key]]),
)
const hash = createHash('sha256').update(JSON.stringify(manifest))
for (const file of files)
  hash.update(file).update('\0').update(fs.readFileSync(file)).update('\0')
manifest.shulkBuild = hash.digest('hex')
const ci = process.argv.includes('--ci')
let registry
if (ci) {
  const res = await fetch('https://registry.npmjs.org/@shulk%2ficons', {
    signal: AbortSignal.timeout(30000),
  })
  if (res.status === 404) {
    console.log(
      'No public package yet. Complete the first publication before enabling automated releases.',
    )
    process.exit(0)
  }
  assert(res.ok, 'npm registry error ' + res.status)
  registry = await res.json()
  assert.equal(registry.name, root.name)
}
manifest.version = chooseVersion(root.version, registry, manifest.shulkBuild)
if (!manifest.version) {
  console.log('The current build is already published.')
  process.exit(0)
}

// Stage only the public package files, including the README and license.
const stage = fs.mkdtempSync('dist/npm-')
try {
  for (const file of files) {
    const dest = path.join(stage, file)
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.copyFileSync(file, dest)
  }
  fs.writeFileSync(
    path.join(stage, 'package.json'),
    JSON.stringify(manifest, null, 2) + '\n',
  )
  const [pack] = JSON.parse(
    execFileSync(
      process.execPath,
      [process.env.npm_execpath, 'pack', '--json', '--ignore-scripts'],
      { cwd: stage, encoding: 'utf8' },
    ),
  )
  assert.deepEqual(
    pack.files.map((f) => f.path).sort(),
    [...files, 'package.json'].sort(),
  )
  assert.equal(pack.name, manifest.name)
  assert.equal(pack.version, manifest.version)
  fs.renameSync(path.join(stage, pack.filename), 'dist/shulk-icons.tgz')
  console.log(
    pack.id,
    pack.files.length + ' files',
    pack.size + ' bytes',
    'dist/shulk-icons.tgz',
  )
  if (ci)
    fs.appendFileSync(
      process.env.GITHUB_OUTPUT,
      'version=' + pack.version + '\n',
    )
} finally {
  fs.rmSync(stage, { recursive: true, force: true })
}
