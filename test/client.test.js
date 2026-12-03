import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

function loadClient() {
  let declaration
  const context = {
    window: {
      __ModuleLoader__: {
        load(value) { declaration = value },
      },
    },
  }
  vm.runInNewContext(readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8'), context)
  assert.equal(declaration.id, 'dsh-directory-access')
  return declaration.factory(name => {
    if (name === 'react') return {}
    if (name === 'react-dom') return {}
    throw new Error(`unexpected module request: ${name}`)
  })
}

test('directory input normalization and validation cover Windows and POSIX paths', () => {
  const client = loadClient()
  assert.equal(client.normalizeDirectoryInput('  "D:\\work\\project"  '), 'D:\\work\\project')
  assert.equal(client.normalizeDirectoryInput(" '/work/project' "), '/work/project')
  for (const path of ['D:\\work\\project', 'D:/work/project', '\\\\server\\share', '/work/project']) {
    assert.equal(client.isAbsoluteDirectoryInput(path), true, path)
  }
  for (const path of ['', 'relative/path', 'C:relative', '\\relative', 'D:\\bad\npath']) {
    assert.equal(client.isAbsoluteDirectoryInput(path), false, path)
  }
  assert.equal(client.directoryKey('D:/Work/'), client.directoryKey('d:\\work'))
  assert.equal(client.directoryKey('D:\\work\\child\\..'), client.directoryKey('d:/work'))
  assert.equal(client.directoryKey('/work/./child/..'), '/work')
  assert.equal(client.directoryKey('\\\\Server\\Share\\child\\..'), '\\\\server\\share\\')
})

test('locale dictionaries have matching keys', () => {
  const { dictionaries } = loadClient()
  assert.deepEqual(Object.keys(dictionaries.zh).sort(), Object.keys(dictionaries.en).sort())
})

test('apply registers composer and General settings surfaces over one form', async () => {
  const client = loadClient()
  const registrations = []
  const writes = []
  const form = {
    async mutate(ops, revision) { writes.push({ ops, revision }); return true },
  }
  const ctx = {
    configForms: {
      get(id) { assert.equal(id, 'directory-access'); return form },
    },
    locale: {
      register(name, dictionaries) {
        assert.equal(name, 'directoryAccess')
        assert.equal(dictionaries.zh.trigger, '目录授权')
        return () => {}
      },
    },
    effect(setup) { return setup() },
    slots: {
      inject(owner, register) {
        assert.ok(['conversation.input.left', 'settings.general.item'].includes(owner))
        return register()
      },
      register(options, component) {
        registrations.push({ options, component })
        return () => {}
      },
    },
  }
  client.apply(ctx)
  assert.equal(registrations.length, 2)
  assert.deepEqual(registrations.map(row => row.options.id), ['directory-access', 'directory-access'])
  const injected = registrations[0].options.inject()
  assert.equal(injected.hooks.directoryAccess, form)
  assert.equal(await injected.save(['D:\\work'], 7), true)
  assert.equal(writes.length, 1)
  assert.equal(writes[0].revision, 7)
  assert.equal(JSON.stringify(writes[0].ops), JSON.stringify([
    { op: 'set', path: ['directories'], value: ['D:\\work'] },
  ]))
})
