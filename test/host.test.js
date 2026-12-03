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
  return { session: { id, events: [], inheritedEventCount: 0 }, grants: new Set() }
}

function makeHarness(agents) {
  const listeners = new Map()
  const cleanups = []
  let projectionDefinition
  let commandDefinition
  let commandSequence = 0
  let eventSequence = 0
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
    sessionProjections: {
      async register(definition) {
        projectionDefinition = definition
        return {
          stateOf(session) {
            return session.events.reduce(
              (state, event) => projectionDefinition.apply(state, event),
              projectionDefinition.init(session, session.inheritedEventCount),
            )
          },
        }
      },
    },
    commands: {
      register(definition) { commandDefinition = definition; return () => {} },
    },
    settings: { configure() { return () => {} } },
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
    inject(names, setup) { return setup(ctx) },
  }
  return {
    ctx,
    emit(name, payload) {
      for (const listener of listeners.get(name) ?? []) listener(payload)
    },
    append(session, event) {
      const committed = { seq: event.seq ?? eventSequence++, ...event }
      session.events.push(committed)
      for (const listener of listeners.get('session/event') ?? []) listener(session, committed)
      return committed
    },
    start(agent, args) {
      const commandId = `command-${++commandSequence}`
      this.append(agent.session, {
        type: 'command/run',
        data: { commandId, name: 'directory-access', args },
      })
      const result = commandDefinition.handler({ agent, rawInput: args })
      return { commandId, result }
    },
    finish(agent, commandId, kind = 'success') {
      this.append(agent.session, { type: 'command/done', data: { commandId, kind } })
    },
    command(agent, args, complete = true) {
      const started = this.start(agent, args)
      if (complete) this.finish(agent, started.commandId, started.result.kind)
      return started.result
    },
    projection(session) {
      return session.events.reduce(
        (state, event) => projectionDefinition.apply(state, event),
        projectionDefinition.init(session, session.inheritedEventCount),
      )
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

test('apply reconciles current, new, updated, and disposed Agents', async () => {
  const first = makeAgent('first')
  const agents = [first]
  const harness = makeHarness(agents)
  let directories = ['D:\\first']
  const config = { directories: { get: () => directories } }
  await apply(harness.ctx, config)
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
  assert.deepEqual(inject, ['agents', 'sandboxPolicy', 'sessionProjections'])
})

test('temporary grants stay session-local, reject failures, and replay only on the same Session', async () => {
  const first = makeAgent('first')
  const other = makeAgent('other')
  const agents = [first, other]
  const harness = makeHarness(agents)
  await apply(harness.ctx, { directories: { get: () => ['D:\\shared'] } })

  assert.equal(harness.command(first, 'temp add "D:\\temporary folder"').kind, 'success')
  assert.deepEqual([...first.grants].sort(), ['D:\\shared', 'D:\\temporary folder'].sort())
  assert.deepEqual([...other.grants], ['D:\\shared'])
  assert.equal(harness.command(first, 'temp add relative\\path').kind, 'error')
  assert.equal(first.grants.size, 2)

  const forked = makeAgent('forked')
  forked.session.inheritedEventCount = first.session.events.length
  forked.session.events = [
    ...first.session.events,
    { type: 'session/end-seed', data: { inherited: true } },
  ]
  agents.push(forked)
  harness.emit('agent/created', { agent: forked })
  assert.deepEqual([...forked.grants], ['D:\\shared'])

  agents.splice(agents.indexOf(first), 1)
  harness.emit('agent/disposed', { agent: first })
  assert.equal(first.grants.size, 0)
  const resumed = makeAgent('resumed')
  resumed.session = first.session
  agents.push(resumed)
  harness.emit('agent/created', { agent: resumed })
  assert.deepEqual([...resumed.grants].sort(), ['D:\\shared', 'D:\\temporary folder'].sort())
  assert.deepEqual([...other.grants], ['D:\\shared'])

  assert.equal(harness.command(resumed, 'temp remove D:\\temporary folder').kind, 'success')
  assert.deepEqual([...resumed.grants], ['D:\\shared'])
  harness.dispose()
  assert.equal(other.grants.size, 0)
  assert.equal(resumed.grants.size, 0)
})

test('uncommitted commands never grant access and recovery clears only pending state', async () => {
  const agent = makeAgent('recovery')
  const agents = [agent]
  const harness = makeHarness(agents)
  await apply(harness.ctx, { directories: { get: () => [] } })

  assert.equal(harness.command(agent, 'temp add D:\\committed').kind, 'success')
  assert.deepEqual([...agent.grants], ['D:\\committed'])
  assert.equal(harness.command(agent, 'temp add D:\\uncommitted', false).kind, 'success')
  assert.deepEqual([...agent.grants], ['D:\\committed'])
  assert.deepEqual(Object.keys(harness.projection(agent.session).pending), ['command-2'])

  harness.append(agent.session, { type: 'session/end-seed', data: {} })
  assert.deepEqual(harness.projection(agent.session).directories, ['D:\\committed'])
  assert.deepEqual(harness.projection(agent.session).pending, {})
  assert.deepEqual([...agent.grants], ['D:\\committed'])
  harness.dispose()
})

test('interleaved commands settle by commandId without losing updates', async () => {
  const agent = makeAgent('concurrent')
  const agents = [agent]
  const harness = makeHarness(agents)
  await apply(harness.ctx, { directories: { get: () => [] } })
  harness.command(agent, 'temp add D:\\existing')

  const add = harness.start(agent, 'temp add D:\\added')
  const remove = harness.start(agent, 'temp remove D:\\existing')
  assert.deepEqual([...agent.grants], ['D:\\existing'])
  harness.finish(agent, remove.commandId)
  assert.deepEqual([...agent.grants], [])
  harness.finish(agent, add.commandId)
  assert.deepEqual([...agent.grants], ['D:\\added'])
  const projection = harness.projection(agent.session)
  assert.deepEqual(projection.directories, ['D:\\added'])
  assert.deepEqual(projection.pending, {})
  assert.deepEqual(projection.outcomes[remove.commandId].directories, [])
  assert.deepEqual(projection.outcomes[add.commandId].directories, ['D:\\added'])
  harness.dispose()
})
