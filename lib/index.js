import { isAbsolute, resolve } from 'node:path'
import z from '@deepseek-ai/schemastery'
import {
  executeTemporaryCommand, TEMPORARY_COMMAND, temporaryProjection,
} from './temporary.js'

export const name = 'directory-access'
export const inject = ['agents', 'sandboxPolicy', 'sessionProjections']

const DIRECTORY_PATTERN = /^(?:\/|[A-Za-z]:[\\/]|\\\\)[^\0\r\n]*$/
const BaseConfig = z.object({
  directories: z.array(
    z.string().min(1).max(4096).pattern(DIRECTORY_PATTERN),
  ).max(32).default([]).volatile(),
})

function directoryKey(directory) {
  const normalized = resolve(directory)
  return process.platform === 'win32' ? normalized.toLowerCase() : normalized
}

function validateDirectory(directory, index) {
  const path = ['directories', index]
  if (directory !== directory.trim() || !isAbsolute(directory) || directory.includes('\0')) {
    return { path, message: `directory "${directory}" must be an absolute path without surrounding whitespace` }
  }
  return undefined
}

function validateDirectories(directories) {
  const issues = []
  const seen = new Set()
  directories.forEach((directory, index) => {
    const issue = validateDirectory(directory, index)
    if (issue !== undefined) issues.push(issue)
    const key = directoryKey(directory)
    if (seen.has(key)) issues.push({ path: ['directories', index], message: `directory "${directory}" is duplicated` })
    seen.add(key)
  })
  return issues
}

// Keep deterministic validation in Config without making activation depend on
// mutable filesystem state. The sandbox backend validates physical roots per call.
const baseStandard = BaseConfig['~standard']
export const Config = function Config(value) { return BaseConfig(value) }
Object.setPrototypeOf(Config, BaseConfig)
Object.defineProperty(Config, '~standard', {
  value: {
    version: 1,
    vendor: 'schemastery',
    validate(value) {
      const result = baseStandard.validate(value)
      if ('then' in result || result.issues) return result
      const issues = validateDirectories(result.value.directories.get())
      return issues.length > 0 ? { issues } : result
    },
  },
})

/** Reconcile shared Profile grants and Session-logged temporary grants. */
export async function apply(ctx, config) {
  const temporaryHandle = await ctx.sessionProjections.register(temporaryProjection)
  const shared = new Map()
  const temporary = new Map()

  function clearAgent(agent) {
    for (const dispose of shared.get(agent) ?? []) dispose()
    for (const grant of temporary.get(agent)?.values() ?? []) grant.dispose()
    shared.delete(agent)
    temporary.delete(agent)
  }

  function syncShared(agent) {
    for (const dispose of shared.get(agent) ?? []) dispose()
    const disposers = config.directories.get().map(directory => (
      ctx.sandboxPolicy.registerWritableRoot(agent.session, directory)
    ))
    shared.set(agent, disposers)
  }

  function syncTemporary(agent, directories) {
    const grants = temporary.get(agent) ?? new Map()
    const wanted = new Set(directories.map(directoryKey))
    for (const [key, grant] of grants) {
      if (wanted.has(key)) continue
      grant.dispose()
      grants.delete(key)
    }
    for (const directory of directories) {
      const key = directoryKey(directory)
      if (grants.has(key)) continue
      const dispose = ctx.sandboxPolicy.registerWritableRoot(agent.session, directory)
      grants.set(key, { directory, dispose })
    }
    temporary.set(agent, grants)
  }

  function syncAgent(agent) {
    syncShared(agent)
    syncTemporary(agent, temporaryHandle.stateOf(agent.session).directories)
  }

  function syncAll() {
    const agents = ctx.agents.list()
    const live = new Set(agents)
    for (const agent of new Set([...shared.keys(), ...temporary.keys()])) {
      if (!live.has(agent)) clearAgent(agent)
    }
    for (const agent of agents) syncAgent(agent)
  }

  ctx.on('agent/created', ({ agent }) => { syncAgent(agent) })
  ctx.on('agent/disposed', ({ agent }) => { clearAgent(agent) })
  ctx.on('session/event', (session, event) => {
    if (event.type !== 'command/done') return
    const agent = ctx.agents.list().find(candidate => candidate.session === session)
    if (agent) syncTemporary(agent, temporaryHandle.stateOf(session).directories)
  })
  ctx.on('loader/volatile-update', paths => {
    if (!paths.some(path => path[0] === 'directories')) return
    for (const agent of ctx.agents.list()) syncShared(agent)
  })
  ctx.effect(() => () => {
    for (const agent of new Set([...shared.keys(), ...temporary.keys()])) clearAgent(agent)
  }, 'directory-access grants')
  ctx.inject(['settings'], child => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber))
  })
  ctx.inject(['commands'], child => {
    child.commands.register({
      name: TEMPORARY_COMMAND,
      description: 'Manage temporary writable directories for this session',
      input: { hint: 'temp add|remove|clear|list [<directory>]' },
      handler: ({ agent, rawInput }) => executeTemporaryCommand(agent, rawInput, temporaryHandle),
    })
  })
  syncAll()
}
