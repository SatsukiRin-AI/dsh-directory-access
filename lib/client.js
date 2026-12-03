window.__ModuleLoader__.load({
  id: 'dsh-directory-access',
  factory(require) {
    const module = { exports: {} }
    const React = require('react')
    const { createPortal } = require('react-dom')
    const h = React.createElement
    const NS = 'directoryAccess'
    const ENTRY_ID = 'directory-access'
    const TEMPORARY_PROJECTION = 'directoryAccessTemporary'

    const dictionaries = {
      zh: {
        trigger: '目录授权',
        triggerWithCount: '目录授权，{count} 个已授权目录',
        triggerDescription: '管理持久共享目录和仅当前会话生效的临时目录。',
        settingsTitle: '指定目录授权',
        settingsDescription: '让文件工具修改工作区外的指定目录，并继承到当前 Profile 的其他会话。',
        manage: '管理目录',
        count: '{count} 个已授权目录',
        dialogTitle: '指定目录修改权限',
        dialogDescription: '分类管理共享持久目录和当前会话临时目录；持久化与继承范围见各分区说明。',
        pathLabel: '目录绝对路径',
        placeholder: '例如 D:\\work\\project',
        add: '授权目录',
        adding: '正在保存…',
        close: '关闭',
        done: '完成',
        empty: '尚未添加目录。',
        remove: '移除',
        removeLabel: '移除目录 {path}',
        invalid: '请输入绝对目录路径，例如 D:\\work\\project 或 /work/project。',
        duplicate: '该目录已在授权列表中。',
        saveFailed: '保存失败。配置可能已在其他页面修改，或连接当前不可用；请根据最新列表重试。',
        limit: '最多保存 32 个目录。请先移除不再需要的目录。',
        readOnlyNote: '在“工作区内修改”模式下生效；“仅可查看”模式仍然只读。',
        windowsNote: 'Windows：授权覆盖 Harness 文件工具的完整增删改；沙箱中的 PowerShell、终端及其他进程不继承。',
        validationNote: '目录的存在性、类型及物理路径由 DSH 在每次文件调用时检查；失效配置会保留在列表中，便于移除。',
        added: '已保存目录配置：{path}',
        removed: '已移除并保存：{path}',
        readOnlyConfig: '当前配置不可写。',
        loading: '正在读取目录配置…',
        sharedTitle: '共享授权目录（持久保存）',
        sharedDescription: '写入当前 Profile，现有、新建、恢复及子代理会话都会继承。',
        temporaryTitle: '临时授权目录（仅当前会话）',
        temporaryDescription: '不写入 Profile，不继承到其他会话；恢复当前会话时会根据会话日志重建。',
        temporaryAdd: '添加临时授权',
        temporaryEmpty: '当前会话没有临时授权目录。',
        temporaryAdded: '当前会话已添加临时目录：{path}',
        temporaryRemoved: '当前会话已移除临时目录：{path}',
        temporaryFailed: '临时授权操作失败或超时，请查看命令结果并重试。',
        temporaryLoading: '正在读取当前会话的临时目录…',
        retry: '重试',
        temporaryComposerOnly: '临时目录请在会话输入区的目录授权弹窗中管理。',
      },
      en: {
        trigger: 'Directory access',
        triggerWithCount: 'Directory access, {count} authorized directories',
        triggerDescription: 'Manage persistent shared directories and temporary directories for this session.',
        settingsTitle: 'Directory access',
        settingsDescription: 'Let file tools modify selected directories outside the workspace and inherit the grants across this Profile.',
        manage: 'Manage directories',
        count: '{count} authorized directories',
        dialogTitle: 'Directory modification access',
        dialogDescription: 'Manage persistent shared directories and session-only temporary directories. Each section states its persistence and inheritance scope.',
        pathLabel: 'Absolute directory path',
        placeholder: 'For example D:\\work\\project or /work/project',
        add: 'Grant access',
        adding: 'Saving…',
        close: 'Close',
        done: 'Done',
        empty: 'No directories have been added.',
        remove: 'Remove',
        removeLabel: 'Remove directory {path}',
        invalid: 'Enter an absolute directory path, such as D:\\work\\project or /work/project.',
        duplicate: 'This directory is already in the list.',
        saveFailed: 'Could not save. The configuration may have changed elsewhere or the connection may be unavailable. Review the latest list and retry.',
        limit: 'At most 32 directories can be saved. Remove an unused directory first.',
        readOnlyNote: 'Grants apply in Workspace write mode. Read-only sessions remain read-only.',
        windowsNote: 'Windows: Harness file tools receive full file mutation access. Sandboxed PowerShell, terminals, and other processes do not inherit extra directories.',
        validationNote: 'DSH checks directory existence, type, and physical path on every file operation. Invalid saved entries remain visible so you can remove them.',
        added: 'Saved directory configuration: {path}',
        removed: 'Removed and saved: {path}',
        readOnlyConfig: 'The current configuration is not writable.',
        loading: 'Loading directory configuration…',
        sharedTitle: 'Shared directories (persistent)',
        sharedDescription: 'Saved in this Profile and inherited by current, new, restored, and child sessions.',
        temporaryTitle: 'Temporary directories (this session only)',
        temporaryDescription: 'Never written to the Profile or inherited by other sessions. Restoring this session rebuilds its grants from the session log.',
        temporaryAdd: 'Add temporary access',
        temporaryEmpty: 'This session has no temporary directories.',
        temporaryAdded: 'Added for this session: {path}',
        temporaryRemoved: 'Removed from this session: {path}',
        temporaryFailed: 'The temporary-access command failed or timed out. Review its result and retry.',
        temporaryLoading: 'Loading this session’s temporary directories…',
        retry: 'Retry',
        temporaryComposerOnly: 'Manage temporary directories from the Directory access dialog in the session composer.',
      },
    }

    const CSS = `
.dsh-directory-access-trigger {
  box-sizing: border-box; display: inline-flex; align-items: center; gap: 5px;
  min-width: 0; height: 28px; padding: 0 8px; border: 0;
  border-radius: var(--dsw-radius-sm); background: transparent;
  color: var(--dsw-alias-label-secondary); font: inherit; font-size: 13px;
  line-height: 20px; font-weight: 500; cursor: pointer;
}
.dsh-directory-access-trigger:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
.dsh-directory-access-trigger:focus-visible,
.dsh-directory-access-button:focus-visible,
.dsh-directory-access-icon-button:focus-visible,
.dsh-directory-access-input:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}
.dsh-directory-access-trigger:disabled,
.dsh-directory-access-button:disabled,
.dsh-directory-access-icon-button:disabled { opacity: .45; cursor: default; }
.dsh-directory-access-trigger svg { width: 15px; height: 15px; flex: none; }
.dsh-directory-access-trigger-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-directory-access-count {
  min-width: 17px; padding: 0 4px; border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-card-tile-fill); color: var(--dsw-alias-label-tertiary);
  font-size: 11px; line-height: 17px; text-align: center;
}
.dsh-directory-access-settings-row {
  box-sizing: border-box; display: flex; align-items: center; gap: 20px; width: 100%;
  padding: 16px 0; border-bottom: .5px solid var(--dsw-alias-border-l2);
}
.dsh-directory-access-settings-text { flex: 1; min-width: 0; }
.dsh-directory-access-settings-title { color: var(--dsw-alias-label-primary); font-size: 14px; line-height: 22px; }
.dsh-directory-access-settings-description {
  margin-top: 4px; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px;
}
.dsh-directory-access-overlay {
  box-sizing: border-box; position: fixed; inset: 0; z-index: 10000;
  display: grid; place-items: center; padding: 24px;
  background: var(--dsw-alias-bg-mask-1); backdrop-filter: var(--dsw-mask-blur);
}
.dsh-directory-access-dialog {
  box-sizing: border-box; display: flex; flex-direction: column; gap: 16px;
  width: min(620px, 100%); max-height: min(720px, calc(100vh - 48px));
  padding: 22px; overflow: auto; border: .5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-lg); background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary); box-shadow: var(--dsw-elevation-prominent);
  font-family: var(--dsw-font-family);
}
.dsh-directory-access-header { display: flex; align-items: flex-start; gap: 16px; }
.dsh-directory-access-heading { flex: 1; min-width: 0; }
.dsh-directory-access-title { margin: 0; font-size: 18px; line-height: 26px; font-weight: 600; }
.dsh-directory-access-description { margin: 5px 0 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; }
.dsh-directory-access-icon-button {
  display: inline-flex; align-items: center; justify-content: center; flex: none;
  width: 30px; height: 30px; padding: 0; border: 0; border-radius: var(--dsw-radius-sm);
  background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer;
}
.dsh-directory-access-icon-button:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
.dsh-directory-access-icon-button svg { width: 16px; height: 16px; }
.dsh-directory-access-form { display: flex; align-items: flex-end; gap: 10px; }
.dsh-directory-access-field { display: flex; flex: 1; flex-direction: column; gap: 6px; min-width: 0; }
.dsh-directory-access-label { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.dsh-directory-access-input {
  box-sizing: border-box; width: 100%; height: 36px; padding: 7px 10px;
  border: .5px solid var(--dsw-alias-border-l4); border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary);
  font: inherit; font-size: 13px; line-height: 20px;
}
.dsh-directory-access-input::placeholder { color: var(--dsw-alias-label-dimmed); }
.dsh-directory-access-button {
  box-sizing: border-box; min-height: 34px; padding: 6px 13px;
  border: .5px solid var(--dsw-alias-border-l3); border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary);
  font: inherit; font-size: 13px; line-height: 20px; white-space: nowrap; cursor: pointer;
}
.dsh-directory-access-button:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
.dsh-directory-access-button-primary {
  border-color: var(--dsw-alias-button-info-fill); background: var(--dsw-alias-button-info-fill);
  color: var(--dsw-alias-label-on-color);
}
.dsh-directory-access-button-primary:hover:not(:disabled) { background: var(--dsw-alias-button-info-hover); }
.dsh-directory-access-notes {
  display: grid; gap: 5px; margin: 0; padding: 10px 12px;
  border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px;
}
.dsh-directory-access-notes p { margin: 0; }
.dsh-directory-access-list { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; }
.dsh-directory-access-item {
  display: flex; align-items: center; gap: 10px; min-width: 0; padding: 7px 8px 7px 11px;
  border: .5px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
}
.dsh-directory-access-path {
  flex: 1; min-width: 0; color: var(--dsw-alias-label-primary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px; line-height: 19px; overflow-wrap: anywhere;
}
.dsh-directory-access-remove { min-height: 28px; padding: 3px 9px; color: var(--dsw-alias-label-secondary); }
.dsh-directory-access-empty { margin: 0; padding: 12px 0; color: var(--dsw-alias-label-tertiary); font-size: 13px; text-align: center; }
.dsh-directory-access-error { margin: 0; color: var(--dsw-alias-state-error-primary); font-size: 12px; line-height: 18px; }
.dsh-directory-access-notice { margin: 0; color: var(--dsw-alias-state-success-primary); font-size: 12px; line-height: 18px; overflow-wrap: anywhere; }
.dsh-directory-access-section { display: grid; gap: 10px; }
.dsh-directory-access-section + .dsh-directory-access-section {
  padding-top: 16px; border-top: .5px solid var(--dsw-alias-border-l2);
}
.dsh-directory-access-section-title { margin: 0; font-size: 14px; line-height: 22px; font-weight: 600; }
.dsh-directory-access-section-description { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; }
.dsh-directory-access-footer { display: flex; justify-content: flex-end; }
@media (max-width: 520px) {
  .dsh-directory-access-overlay { padding: 12px; }
  .dsh-directory-access-dialog { padding: 16px; max-height: calc(100vh - 24px); }
  .dsh-directory-access-form { align-items: stretch; flex-direction: column; }
  .dsh-directory-access-settings-row { align-items: flex-start; flex-direction: column; gap: 10px; }
}
@media (max-width: 460px) { .dsh-directory-access-trigger-label { display: none; } }
`

    function normalizeDirectoryInput(input) {
      const trimmed = input.trim()
      if (trimmed.length >= 2 && ((trimmed.startsWith('"') && trimmed.endsWith('"'))
        || (trimmed.startsWith("'") && trimmed.endsWith("'")))) {
        return trimmed.slice(1, -1).trim()
      }
      return trimmed
    }

    function isAbsoluteDirectoryInput(input) {
      return /^(?:\/|[A-Za-z]:[\\/]|\\\\)[^\0\r\n]*$/.test(input) && input.length <= 4096
    }

    function directoryKey(directory) {
      const windowsLike = /^[A-Za-z]:[\\/]|^\\\\/.test(directory)
      const normalized = windowsLike ? directory.replace(/\//g, '\\') : directory
      let root = '/'
      let rest = normalized
      if (/^[A-Za-z]:/.test(normalized)) {
        root = normalized.slice(0, 2)
        rest = normalized.slice(2)
      } else if (normalized.startsWith('\\\\')) {
        const parts = normalized.slice(2).split('\\').filter(Boolean)
        if (parts.length < 2) return normalized.toLowerCase()
        root = `\\\\${parts[0]}\\${parts[1]}`
        rest = parts.slice(2).join('\\')
      }
      const segments = []
      for (const part of rest.split(windowsLike ? '\\' : '/')) {
        if (part === '' || part === '.') continue
        if (part === '..') segments.pop()
        else segments.push(part)
      }
      const separator = windowsLike ? '\\' : '/'
      const result = root === '/'
        ? `/${segments.join('/')}`
        : `${root}${separator}${segments.join(separator)}`
      return windowsLike ? result.toLowerCase() : result
    }

    function FolderIcon() {
      return h('svg', { viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': true },
        h('path', {
          d: 'M2.5 5.5c0-1.1.9-2 2-2h3.2c.7 0 1.4.3 1.8.9l1 1.4h5c1.1 0 2 .9 2 2v6.7c0 1.1-.9 2-2 2h-11c-1.1 0-2-.9-2-2V5.5Z',
          stroke: 'currentColor', strokeWidth: 1.5, strokeLinejoin: 'round',
        }))
    }

    function CloseIcon() {
      return h('svg', { viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': true },
        h('path', { d: 'm5 5 10 10M15 5 5 15', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }))
    }

    function DirectoryDialog(props) {
      const id = React.useId()
      const titleId = `${id}-title`
      const descriptionId = `${id}-description`
      const inputId = `${id}-input`
      const errorId = `${id}-error`
      const dialogRef = React.useRef(null)
      const closeRef = React.useRef(props.onClose)
      const busyRef = React.useRef(props.busy)
      closeRef.current = props.onClose
      busyRef.current = props.busy

      React.useEffect(() => {
        const previous = document.activeElement
        const dialog = dialogRef.current
        dialog?.querySelector('input')?.focus()
        function onKeyDown(event) {
          if (!dialog) return
          if (event.key === 'Escape') {
            event.preventDefault()
            event.stopImmediatePropagation()
            if (!busyRef.current) closeRef.current()
            return
          }
          if (event.key !== 'Tab') return
          event.stopImmediatePropagation()
          const controls = [...dialog.querySelectorAll('button:not(:disabled), input:not(:disabled)')]
          if (controls.length === 0) {
            event.preventDefault()
            dialog.focus()
            return
          }
          const first = controls[0]
          const last = controls[controls.length - 1]
          const active = document.activeElement
          if (!dialog.contains(active)) {
            event.preventDefault()
            ;(event.shiftKey ? last : first).focus()
          } else if (event.shiftKey && active === first) {
            event.preventDefault()
            last.focus()
          } else if (!event.shiftKey && active === last) {
            event.preventDefault()
            first.focus()
          }
        }
        document.addEventListener('keydown', onKeyDown, true)
        return () => {
          document.removeEventListener('keydown', onKeyDown, true)
          previous?.focus?.()
        }
      }, [])

      const t = props.t
      return createPortal(h('div', {
        className: 'dsh-directory-access-overlay',
        onMouseDown: event => {
          if (event.target === event.currentTarget && !props.busy) props.onClose()
        },
      }, h('section', {
        ref: dialogRef, className: 'dsh-directory-access-dialog', role: 'dialog', 'aria-modal': true, tabIndex: -1,
        'aria-labelledby': titleId, 'aria-describedby': descriptionId,
      }, [
        h('div', { className: 'dsh-directory-access-header', key: 'header' }, [
          h('div', { className: 'dsh-directory-access-heading', key: 'heading' }, [
            h('h2', { className: 'dsh-directory-access-title', id: titleId, key: 'title' }, t('dialogTitle')),
            h('p', { className: 'dsh-directory-access-description', id: descriptionId, key: 'description' }, t('dialogDescription')),
          ]),
          h('button', {
            type: 'button', className: 'dsh-directory-access-icon-button', 'aria-label': t('close'),
            title: t('close'), disabled: props.busy, onClick: props.onClose, key: 'close',
          }, h(CloseIcon)),
        ]),
        h('div', { className: 'dsh-directory-access-section', key: 'shared-heading' }, [
          h('h3', { className: 'dsh-directory-access-section-title', key: 'title' }, t('sharedTitle')),
          h('p', { className: 'dsh-directory-access-section-description', key: 'description' }, t('sharedDescription')),
        ]),
        h('form', { className: 'dsh-directory-access-form', onSubmit: props.onAdd, key: 'form' }, [
          h('div', { className: 'dsh-directory-access-field', key: 'field' }, [
            h('label', { className: 'dsh-directory-access-label', htmlFor: inputId, key: 'label' }, t('pathLabel')),
            h('input', {
              id: inputId, className: 'dsh-directory-access-input', value: props.input,
              placeholder: t('placeholder'), autoComplete: 'off', spellCheck: false,
              disabled: props.busy || props.sharedDisabled,
              'aria-invalid': props.error ? true : undefined,
              'aria-describedby': props.error ? errorId : undefined,
              onChange: event => props.onInput(event.target.value), key: 'input',
            }),
          ]),
          h('button', {
            type: 'submit', className: 'dsh-directory-access-button dsh-directory-access-button-primary',
            disabled: props.busy || props.sharedDisabled || props.input.trim() === '', key: 'add',
          }, t(props.busy ? 'adding' : 'add')),
        ]),
        props.sharedDisabled
          ? h('p', { className: 'dsh-directory-access-section-description', key: 'shared-status' }, props.sharedStatus)
          : null,
        h('div', { className: 'dsh-directory-access-notes', key: 'notes' }, [
          h('p', { key: 'read-only' }, t('readOnlyNote')),
          h('p', { key: 'windows' }, t('windowsNote')),
          h('p', { key: 'validation' }, t('validationNote')),
        ]),
        props.error ? h('p', {
          id: errorId, className: 'dsh-directory-access-error', role: 'alert', key: 'error',
        }, props.error) : null,
        props.notice ? h('p', { className: 'dsh-directory-access-notice', role: 'status', key: 'notice' }, props.notice) : null,
        props.directories.length === 0
          ? h('p', { className: 'dsh-directory-access-empty', key: 'empty' }, t('empty'))
          : h('ul', { className: 'dsh-directory-access-list', 'aria-label': t('count', { count: props.directories.length }), key: 'list' },
            props.directories.map((directory, index) => h('li', { className: 'dsh-directory-access-item', key: directoryKey(directory) }, [
              h('code', { className: 'dsh-directory-access-path', title: directory, key: 'path' }, directory),
              h('button', {
                type: 'button', className: 'dsh-directory-access-button dsh-directory-access-remove',
                'aria-label': t('removeLabel', { path: directory }), disabled: props.busy || props.sharedDisabled,
                onClick: () => { void props.onRemove(index, directory) }, key: 'remove',
              }, t('remove')),
            ]))),
        props.temporary ?? (props.temporaryHint
          ? h('p', { className: 'dsh-directory-access-section-description', key: 'temporary-hint' }, props.temporaryHint)
          : null),
        h('div', { className: 'dsh-directory-access-footer', key: 'footer' },
          h('button', { type: 'button', className: 'dsh-directory-access-button', disabled: props.busy, onClick: props.onClose }, t('done'))),
      ])), document.body)
    }

    async function readTemporaryDirectories(ctx, sessionId) {
      const response = await ctx.remote.commands.execute(sessionId, '/directory-access temp list', [])
      if (!response.ok) throw new Error(response.error.message)
      const execution = response.value
      if (execution === undefined || execution.result.kind !== 'success') {
        throw new Error('temporary directory list failed')
      }
      const text = execution.result.text ?? ''
      return text === '' || text === 'No temporary directories.' ? [] : text.split(/\r?\n/)
    }

    async function executeTemporary(ctx, sessionId, line, predicate) {
      const response = await ctx.remote.commands.execute(sessionId, line, [])
      if (!response.ok) throw new Error(response.error.message)
      const execution = response.value
      if (execution === undefined) throw new Error('directory-access command is unavailable')
      if (execution.result.kind !== 'success') throw new Error('temporary directory command failed')
      const outcome = {
        kind: 'success',
        directories: await readTemporaryDirectories(ctx, sessionId),
      }
      if (!predicate(outcome)) throw new Error('temporary directory command did not apply')
      return outcome
    }

    function TemporaryDirectoryManager({ useProjection, runTemporary, readTemporary, t }) {
      const projection = useProjection(TEMPORARY_PROJECTION)
      const [fallback, setFallback] = React.useState(null)
      const [retry, setRetry] = React.useState(0)
      const [input, setInput] = React.useState('')
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState('')
      const [notice, setNotice] = React.useState('')
      const inputId = `${React.useId()}-temporary-input`
      const errorId = `${inputId}-error`
      const mounted = React.useRef(true)
      React.useEffect(() => () => { mounted.current = false }, [])
      React.useEffect(() => {
        if (projection !== undefined) return
        let active = true
        void readTemporary().then(directories => {
          if (active) setFallback(directories)
        }).catch(() => {
          if (active) setError(t('temporaryFailed'))
        })
        return () => { active = false }
      }, [projection === undefined, readTemporary, retry])
      if (projection === undefined && fallback === null) {
        return h('section', { className: 'dsh-directory-access-section' }, [
          h('h3', { className: 'dsh-directory-access-section-title', key: 'title' }, t('temporaryTitle')),
          h('p', { className: 'dsh-directory-access-section-description', key: 'loading' },
            error || t('temporaryLoading')),
          error ? h('button', {
            type: 'button', className: 'dsh-directory-access-button', key: 'retry',
            onClick: () => { setError(''); setRetry(value => value + 1) },
          }, t('retry')) : null,
        ])
      }
      const directories = projection?.directories ?? fallback
      const pending = busy || projection?.pending === true

      async function commit(action, directory) {
        if (pending) return
        setBusy(true)
        setError('')
        setNotice('')
        try {
          const expected = action === 'add'
            ? value => value?.directories.some(item => directoryKey(item) === directoryKey(directory))
            : value => value?.directories.every(item => directoryKey(item) !== directoryKey(directory))
          await runTemporary(`/directory-access temp ${action} ${directory}`, expected)
          if (!mounted.current) return
          setFallback(outcome.directories)
          if (action === 'add') setInput('')
          setNotice(t(action === 'add' ? 'temporaryAdded' : 'temporaryRemoved', { path: directory }))
        } catch {
          if (mounted.current) setError(t('temporaryFailed'))
        } finally {
          if (mounted.current) setBusy(false)
        }
      }

      function onAdd(event) {
        event.preventDefault()
        const directory = normalizeDirectoryInput(input)
        if (!isAbsoluteDirectoryInput(directory)) {
          setError(t('invalid'))
          setNotice('')
          return
        }
        if (directories.some(item => directoryKey(item) === directoryKey(directory))) {
          setError(t('duplicate'))
          setNotice('')
          return
        }
        if (directories.length >= 32) {
          setError(t('limit'))
          setNotice('')
          return
        }
        void commit('add', directory)
      }

      return h('section', { className: 'dsh-directory-access-section', key: 'temporary' }, [
        h('h3', { className: 'dsh-directory-access-section-title', key: 'title' }, t('temporaryTitle')),
        h('p', { className: 'dsh-directory-access-section-description', key: 'description' }, t('temporaryDescription')),
        h('form', { className: 'dsh-directory-access-form', onSubmit: onAdd, key: 'form' }, [
          h('div', { className: 'dsh-directory-access-field', key: 'field' }, [
            h('label', { className: 'dsh-directory-access-label', htmlFor: inputId, key: 'label' }, t('pathLabel')),
            h('input', {
              id: inputId, className: 'dsh-directory-access-input', value: input,
              placeholder: t('placeholder'), autoComplete: 'off', spellCheck: false,
              disabled: pending, 'aria-invalid': error ? true : undefined,
              'aria-describedby': error ? errorId : undefined,
              onChange: event => { setInput(event.target.value); setError(''); setNotice('') }, key: 'input',
            }),
          ]),
          h('button', {
            type: 'submit', className: 'dsh-directory-access-button dsh-directory-access-button-primary',
            disabled: pending || input.trim() === '', key: 'add',
          }, t(pending ? 'adding' : 'temporaryAdd')),
        ]),
        error ? h('p', { id: errorId, className: 'dsh-directory-access-error', role: 'alert', key: 'error' }, error) : null,
        notice ? h('p', { className: 'dsh-directory-access-notice', role: 'status', key: 'notice' }, notice) : null,
        directories.length === 0
          ? h('p', { className: 'dsh-directory-access-empty', key: 'empty' }, t('temporaryEmpty'))
          : h('ul', { className: 'dsh-directory-access-list', key: 'list' }, directories.map(directory => (
            h('li', { className: 'dsh-directory-access-item', key: directoryKey(directory) }, [
              h('code', { className: 'dsh-directory-access-path', title: directory, key: 'path' }, directory),
              h('button', {
                type: 'button', className: 'dsh-directory-access-button dsh-directory-access-remove',
                'aria-label': t('removeLabel', { path: directory }), disabled: pending,
                onClick: () => { void commit('remove', directory) }, key: 'remove',
              }, t('remove')),
            ])
          ))),
      ])
    }

    function DirectoryAccessControl({
      variant, useDirectoryAccess, save, t, useProjection, runTemporary, readTemporary, temporaryCount = 0,
    }) {
      const snapshot = useDirectoryAccess(state => state)
      const [open, setOpen] = React.useState(false)
      const [input, setInput] = React.useState('')
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState('')
      const [notice, setNotice] = React.useState('')
      if (variant === 'settings' && snapshot.status === 'unavailable') return null
      const directories = snapshot.value?.directories ?? []
      const totalCount = directories.length + temporaryCount
      const ready = snapshot.status === 'ready' && snapshot.writable
      const statusDescription = snapshot.status === 'loading'
        ? t('loading')
        : !snapshot.writable ? t('readOnlyConfig') : t('settingsDescription')

      async function commit(next, kind, path) {
        if (busy) return
        setBusy(true)
        setError('')
        setNotice('')
        try {
          if (!await save(next, snapshot.revision)) {
            setError(t('saveFailed'))
            return
          }
          if (kind === 'added') setInput('')
          setNotice(t(kind, { path }))
        } catch {
          setError(t('saveFailed'))
        } finally {
          setBusy(false)
        }
      }

      function onAdd(event) {
        event.preventDefault()
        const directory = normalizeDirectoryInput(input)
        if (!isAbsoluteDirectoryInput(directory)) {
          setError(t('invalid'))
          setNotice('')
          return
        }
        if (directories.some(item => directoryKey(item) === directoryKey(directory))) {
          setError(t('duplicate'))
          setNotice('')
          return
        }
        if (directories.length >= 32) {
          setError(t('limit'))
          setNotice('')
          return
        }
        void commit([...directories, directory], 'added', directory)
      }

      function openDialog() {
        setError('')
        setNotice('')
        setOpen(true)
      }

      const dialog = open ? h(DirectoryDialog, {
        key: 'dialog', t, busy, input, directories, error, notice, onAdd,
        sharedDisabled: !ready,
        sharedStatus: statusDescription,
        temporary: variant === 'input' && useProjection && runTemporary && readTemporary
          ? h(TemporaryDirectoryManager, { key: 'temporary', useProjection, runTemporary, readTemporary, t })
          : null,
        temporaryHint: variant === 'settings' ? t('temporaryComposerOnly') : '',
        onInput: value => { setInput(value); setError(''); setNotice('') },
        onRemove: (index, path) => commit(directories.filter((_, item) => item !== index), 'removed', path),
        onClose: () => { if (!busy) setOpen(false) },
      }) : null
      const styles = h('style', { key: 'styles' }, CSS)

      if (variant === 'settings') {
        return h(React.Fragment, null, [styles, h('div', { className: 'dsh-directory-access-settings-row', key: 'row' }, [
          h('div', { className: 'dsh-directory-access-settings-text', key: 'text' }, [
            h('div', { className: 'dsh-directory-access-settings-title', key: 'title' }, t('settingsTitle')),
            h('div', { className: 'dsh-directory-access-settings-description', key: 'description' },
              ready ? `${statusDescription} ${t('count', { count: directories.length })}` : statusDescription),
          ]),
          h('button', {
            type: 'button', className: 'dsh-directory-access-button', disabled: !ready || busy,
            onClick: openDialog, key: 'manage',
          }, t('manage')),
        ]), dialog])
      }

      return h(React.Fragment, null, [styles, h('button', {
        type: 'button', className: 'dsh-directory-access-trigger', key: 'trigger',
        'aria-label': t('triggerWithCount', { count: totalCount }),
        title: t('triggerDescription'), disabled: busy,
        onClick: openDialog,
      }, [
        h(FolderIcon, { key: 'icon' }),
        h('span', { className: 'dsh-directory-access-trigger-label', key: 'label' }, t('trigger')),
        h('span', { className: 'dsh-directory-access-count', key: 'count' }, totalCount),
      ]), dialog])
    }

    function InputDirectoryAccessControl(props) {
      const temporary = props.useProjection(TEMPORARY_PROJECTION)
      return h(DirectoryAccessControl, {
        ...props,
        temporaryCount: temporary?.directories.length ?? 0,
      })
    }

    const inject = ['slots', 'locale', 'configForms', 'remote', 'remote.commands']

    function apply(ctx) {
      const form = ctx.configForms.get(ENTRY_ID)
      ctx.effect(() => ctx.locale.register(NS, dictionaries), 'directory-access locales')
      const injected = () => ({
        hooks: { directoryAccess: form },
        save: (directories, revision) => form.mutate(
          [{ op: 'set', path: ['directories'], value: directories }], revision,
        ),
      })
      ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
        name: 'conversation.input.left', id: ENTRY_ID, order: 5, locale: NS,
        inject: sessionId => ({
          ...injected(),
          runTemporary: (line, predicate) => executeTemporary(ctx, sessionId, line, predicate),
          readTemporary: () => readTemporaryDirectories(ctx, sessionId),
        }),
      }, props => h(InputDirectoryAccessControl, { ...props, variant: 'input' })))
      ctx.slots.inject('settings.general.item', () => ctx.slots.register({
        name: 'settings.general.item', id: ENTRY_ID, order: -10, locale: NS, inject: injected,
      }, props => h(DirectoryAccessControl, { ...props, variant: 'settings' })))
    }

    module.exports = {
      apply, inject, dictionaries, normalizeDirectoryInput, isAbsoluteDirectoryInput, directoryKey,
      executeTemporary, readTemporaryDirectories,
    }
    return module.exports
  },
})
