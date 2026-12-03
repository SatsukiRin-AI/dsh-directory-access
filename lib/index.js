import { isAbsolute, resolve } from 'node:path'
import z from '@deepseek-ai/schemastery'

export const name = 'directory-access'
export const inject = ['agents', 'sandboxPolicy']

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

/** Reconcile the persisted directory set with every live Agent. */
export function apply(ctx, config) {
  const registrations = new Map()

  function clearAgent(agent) {
    for (const dispose of registrations.get(agent) ?? []) dispose()
    registrations.delete(agent)
  }

  function syncAgent(agent) {
    clearAgent(agent)
    const disposers = config.directories.get().map(directory => (
      ctx.sandboxPolicy.registerWritableRoot(agent.session, directory)
    ))
    registrations.set(agent, disposers)
  }

  function syncAll() {
    const agents = ctx.agents.list()
    const live = new Set(agents)
    for (const agent of registrations.keys()) {
      if (!live.has(agent)) clearAgent(agent)
    }
    for (const agent of agents) syncAgent(agent)
  }

  ctx.on('agent/created', ({ agent }) => { syncAgent(agent) })
  ctx.on('agent/disposed', ({ agent }) => { clearAgent(agent) })
  ctx.on('loader/volatile-update', paths => {
    if (paths.some(path => path[0] === 'directories')) syncAll()
  })
  ctx.effect(() => () => {
    for (const agent of [...registrations.keys()]) clearAgent(agent)
  }, 'directory-access grants')
  ctx.inject(['settings'], child => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber))
  })
  syncAll()
}
