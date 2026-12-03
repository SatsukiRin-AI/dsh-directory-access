import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import test from 'node:test'

test('package resources and icon satisfy local bundle requirements', () => {
  for (const path of [
    'lib/index.js', 'lib/client.js', 'cordis.patch.yml', 'locale/zh.json', 'locale/en.json',
    'docs/DETAIL.md', 'docs/DETAIL.en.md', 'icon.svg', 'README.md',
  ]) {
    assert.equal(statSync(new URL(`../${path}`, import.meta.url)).isFile(), true, path)
  }
  const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  assert.equal(manifest.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(manifest.exports['./client'], './lib/client.js')
  const zh = JSON.parse(readFileSync(new URL('../locale/zh.json', import.meta.url), 'utf8'))
  const en = JSON.parse(readFileSync(new URL('../locale/en.json', import.meta.url), 'utf8'))
  for (const locale of [zh, en]) {
    assert.ok(locale.meta.title)
    assert.ok(locale.meta.description)
  }
  assert.equal(zh.meta.detail, 'docs/DETAIL.md')
  assert.equal(en.meta.detail, 'docs/DETAIL.en.md')
  const svg = readFileSync(new URL('../icon.svg', import.meta.url), 'utf8')
  assert.match(svg, /<svg[^>]+viewBox="0 0 36 36"/)
  assert.ok(Buffer.byteLength(svg) <= 256 * 1024)
  assert.doesNotMatch(svg, /<(?:script|image|foreignObject)\b|on[a-z]+\s*=/i)
})
