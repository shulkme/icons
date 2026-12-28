import assert from 'node:assert/strict'
function parts(version) {
  assert(
    /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version),
    'Expected stable version: ' + version,
  )
  return version.split('.').map(Number)
}
export function chooseVersion(base, registry, hash) {
  const desired = parts(base)
  if (!registry) return base
  const latest = registry['dist-tags'].latest
  const current = parts(latest)
  const diff = desired.map((v, i) => v - current[i]).find((v) => v !== 0)
  if (diff > 0) {
    assert(!registry.versions[base], 'Requested version already exists')
    return base
  }
  if (registry.versions[latest].shulkBuild === hash) return null
  do {
    current[2]++
  } while (registry.versions[current.join('.')])
  return current.join('.')
}
