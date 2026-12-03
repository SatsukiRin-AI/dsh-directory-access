import { isAbsolute, resolve } from 'node:path'

export const TEMPORARY_COMMAND = 'directory-access'
export const TEMPORARY_PROJECTION = 'directoryAccessTemporary'

export function directoryKey(directory) {
  const normalized = resolve(directory)
  return process.platform === 'win32' ? normalized.toLowerCase() : normalized
}

export function normalizeDirectoryInput(input) {
  const trimmed = input.trim()
  if (trimmed.length >= 2 && ((trimmed.startsWith('"') && trimmed.endsWith('"'))
    || (trimmed.startsWith("'") && trimmed.endsWith("'")))) {
    return trimmed.slice(1, -1).trim()
  }
  return trimmed
}

export function parseTemporaryCommand(input) {
  const raw = (input ?? '').trim()
  if (raw === '') return { action: 'usage' }
  if (raw === 'temp' || raw === 'temp list') return { action: 'list' }
  if (raw === 'temp clear') return { action: 'clear' }
  const match = /^temp\s+(add|remove)\s+([\s\S]+)$/.exec(raw)
  if (match === null) return { action: 'usage' }
  const directory = normalizeDirectoryInput(match[2])
  if (!isAbsolute(directory) || /[\0\r\n]/.test(directory) || directory.length > 4096) {
    return { action: 'invalid' }
  }
  return { action: match[1], directory }
}

function validDirectoryList(value) {
  return Array.isArray(value) && value.length <= 32
    && value.every(directory => typeof directory === 'string' && isAbsolute(directory))
}

function validPending(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    && Object.values(value).every(command => typeof command === 'object' && command !== null
      && ['add', 'remove', 'clear'].includes(command.action)
      && (command.action === 'clear' || isAbsolute(command.directory)))
}

function validOutcomes(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    && Object.values(value).every(outcome => typeof outcome === 'object' && outcome !== null
      && ['success', 'error'].includes(outcome.kind) && validDirectoryList(outcome.directories))
}

function parseState(value) {
  if (typeof value !== 'object' || value === null || !validDirectoryList(value.directories)
    || !validPending(value.pending)
    || !Number.isSafeInteger(value.revision) || value.revision < 0
    || !Number.isSafeInteger(value.skipBefore) || value.skipBefore < 0
    || !validOutcomes(value.outcomes)) {
    throw new TypeError('invalid temporary directory projection state')
  }
  return value
}

function parseView(value) {
  if (typeof value !== 'object' || value === null || !validDirectoryList(value.directories)
    || typeof value.pending !== 'boolean'
    || !Number.isSafeInteger(value.revision) || value.revision < 0
    || !validOutcomes(value.outcomes)) {
    throw new TypeError('invalid temporary directory projection view')
  }
  return value
}

function applyCommand(directories, command) {
  if (command.action === 'add') {
    return directories.some(item => directoryKey(item) === directoryKey(command.directory))
      ? directories
      : [...directories, command.directory]
  }
  if (command.action === 'remove') {
    return directories.filter(item => directoryKey(item) !== directoryKey(command.directory))
  }
  return []
}

export const temporaryProjection = {
  key: TEMPORARY_PROJECTION,
  stateVersion: 3,
  stateSchema: { parse: parseState },
  init: (_header, inheritedEventCount = 0) => ({
    directories: [],
    pending: {},
    revision: 0,
    skipBefore: inheritedEventCount,
    outcomes: {},
  }),
  apply(state, event) {
    if (event.seq !== undefined && event.seq < state.skipBefore) return state
    if (event.type === 'session/end-seed') {
      return {
        ...state,
        directories: event.data.inherited === true ? [] : state.directories,
        pending: {},
        revision: state.revision + 1,
        outcomes: {},
      }
    }
    if (event.type === 'command/run' && event.data.name === TEMPORARY_COMMAND) {
      const command = parseTemporaryCommand(event.data.args)
      if (!['add', 'remove', 'clear'].includes(command.action)) return state
      return {
        ...state,
        pending: { ...state.pending, [event.data.commandId]: command },
      }
    }
    if (event.type !== 'command/done') return state
    const command = state.pending[event.data.commandId]
    if (command === undefined) return state
    const pending = { ...state.pending }
    delete pending[event.data.commandId]
    return {
      ...state,
      directories: event.data.kind === 'success'
        ? applyCommand(state.directories, command)
        : state.directories,
      pending,
      revision: state.revision + 1,
      outcomes: {
        ...state.outcomes,
        [event.data.commandId]: { kind: event.data.kind, directories: event.data.kind === 'success'
          ? applyCommand(state.directories, command)
          : state.directories },
      },
    }
  },
  wire: {
    summary: false,
    viewSchema: { parse: parseView },
    view: state => ({
      directories: state.directories,
      pending: Object.keys(state.pending).length > 0,
      revision: state.revision,
      outcomes: state.outcomes,
    }),
  },
}

export function executeTemporaryCommand(agent, rawInput, projectionHandle) {
  const command = parseTemporaryCommand(rawInput)
  const current = projectionHandle.stateOf(agent.session).directories
  if (command.action === 'usage') {
    return {
      kind: 'error',
      text: 'Usage: /directory-access temp add <directory> | temp remove <directory> | temp clear | temp list',
    }
  }
  if (command.action === 'invalid') {
    return { kind: 'error', text: 'Temporary directory must be an absolute path without NUL bytes or newlines.' }
  }
  if (command.action === 'list') {
    return { kind: 'success', text: current.length > 0 ? current.join('\n') : 'No temporary directories.' }
  }
  if (command.action === 'add'
    && current.some(item => directoryKey(item) === directoryKey(command.directory))) {
    return { kind: 'success', text: `Temporary directory already present: ${command.directory}` }
  }
  if (command.action === 'add' && current.length >= 32) {
    return { kind: 'error', text: 'At most 32 temporary directories are allowed.' }
  }
  if (command.action === 'remove'
    && !current.some(item => directoryKey(item) === directoryKey(command.directory))) {
    return { kind: 'error', text: `Temporary directory not present: ${command.directory}` }
  }
  return {
    kind: 'success',
    text: command.action === 'clear'
      ? 'Temporary directories cleared.'
      : `Temporary directory ${command.action === 'add' ? 'added' : 'removed'}: ${command.directory}`,
  }
}
