import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
assert.equal(manifest.name, 'dsh-directory-access')
assert.notEqual(manifest.private, true)
assert.equal(manifest.dsh?.bundle?.patch, './cordis.patch.yml')
assert.equal(manifest.repository?.url, 'git+https://github.com/SatsukiRin-AI/dsh-directory-access.git')
assert.equal(manifest.publishConfig?.registry, 'https://registry.npmjs.org/')
assert.ok(manifest.peerDependencies?.['@deepseek-ai/schemastery'])
assert.equal(manifest.dependencies?.['@deepseek-ai/schemastery'], undefined)
assert.ok(existsSync(new URL('../cordis.patch.yml', import.meta.url)))
assert.ok(existsSync(new URL('../LICENSE', import.meta.url)))

const client = readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8')
assert.match(client, /id: 'dsh-directory-access'/)
const patch = readFileSync(new URL('../cordis.patch.yml', import.meta.url), 'utf8')
assert.match(patch, /name: 'dsh-directory-access'/)
for (const locale of ['en', 'zh']) {
  const data = JSON.parse(readFileSync(new URL(`../locale/${locale}.json`, import.meta.url), 'utf8'))
  assert.ok(data.meta.title && data.meta.description)
  assert.ok(existsSync(new URL(`../${data.meta.detail}`, import.meta.url)))
}

const marketName = 'SatsukiRin-AI__dsh-directory-access.yml'
const market = readFileSync(new URL(`../market/${marketName}`, import.meta.url), 'utf8')
assert.match(market, /^url: https:\/\/github\.com\/SatsukiRin-AI\/dsh-directory-access$/m)
assert.match(market, /^name: SatsukiRin-AI\/dsh-directory-access$/m)
assert.match(market, /^category: security$/m)
assert.match(market, /^  en: .+\.$/m)
assert.match(market, /^  zh: .+。$/m)
console.log('Release and market metadata OK')
