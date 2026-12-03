import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, sep } from 'node:path'
import test from 'node:test'
import { apply, Config, inject } from '../lib/index.js'

function validated(value) {
  const result = Config['~standard'].validate(value)
  assert.equal('then' in result, false)
  return result
}

function makeAgent(id) {
  return { session: { id }, grants: new Set() }
}

function makeHarness(agents) {
  const listeners = new Map()
  const cleanups = []
  const ctx = {
    agents: { list: () => [...agents] },
    sandboxPolicy: {
      registerWritableRoot(session, directory) {
        const agent = agents.find(candidate => candidate.session === session)
        assert.ok(agent, 'session must belong to a live Agent')
        agent.grants.add(directory)
        return () => { agent.grants.delete(directory) }
      },
    },
    on(name, listener) {
      const entries = listeners.get(name) ?? []
      entries.push(listener)
      listeners.set(name, entries)
      return () => { listeners.set(name, entries.filter(item => item !== listener)) }
    },
    effect(setup) {
      const dispose = setup()
      cleanups.push(dispose)
      return dispose
    },
    inject() {},
  }
  return {
    ctx,
    emit(name, payload) {
      for (const listener of listeners.get(name) ?? []) listener(payload)
    },
    dispose() {
      for (const cleanup of cleanups.reverse()) cleanup()
    },
  }
}

test('Config accepts existing absolute directories and preserves a browser-safe schema', t => {
  const directory = mkdtempSync(join(tmpdir(), 'dsh-directory-access-config-'))
  t.after(() => { rmSync(directory, { recursive: true, force: true }) })
  const result = validated({ directories: [directory] })
  assert.equal(result.issues, undefined)
  assert.deepEqual(result.value.directories.get(), [directory])
  const serialized = JSON.stringify(Config.toJSON())
  assert.equal(serialized.includes('lstatSync'), false)
  assert.equal(serialized.includes('validateDirectory'), false)
})

test('Config rejects relative and duplicate paths without requiring roots to stay available', t => {
  const directory = mkdtempSync(join(tmpdir(), 'dsh-directory-access-invalid-'))
  const file = join(directory, 'file.txt')
  writeFileSync(file, 'test', 'utf8')
  t.after(() => { rmSync(directory, { recursive: true, force: true }) })
  assert.ok(validated({ directories: ['relative/path'] }).issues?.length)
  for (const candidate of [join(directory, 'missing'), file]) {
    assert.equal(validated({ directories: [candidate] }).issues, undefined)
  }
  const duplicate = validated({ directories: [directory, `${directory}${sep}.`] })
  assert.ok(duplicate.issues?.some(issue => issue.message.includes('duplicated')))
})

test('apply reconciles current, new, updated, and disposed Agents', () => {
  const first = makeAgent('first')
  const agents = [first]
  const harness = makeHarness(agents)
  let directories = ['D:\\first']
  const config = { directories: { get: () => directories } }
  apply(harness.ctx, config)
  assert.deepEqual([...first.grants], ['D:\\first'])

  const second = makeAgent('second')
  agents.push(second)
  harness.emit('agent/created', { agent: second })
  assert.deepEqual([...second.grants], ['D:\\first'])

  directories = ['D:\\second', 'D:\\third']
  harness.emit('loader/volatile-update', [['directories']])
  assert.deepEqual([...first.grants], directories)
  assert.deepEqual([...second.grants], directories)

  harness.emit('agent/disposed', { agent: second })
  assert.equal(second.grants.size, 0)
  harness.dispose()
  assert.equal(first.grants.size, 0)
  assert.deepEqual(inject, ['agents', 'sandboxPolicy'])
})
