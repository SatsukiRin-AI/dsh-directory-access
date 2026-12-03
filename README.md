# DSH Directory Access

[中文说明](README.zh.md)

A DeepSeek Harness Web GUI plugin with two kinds of file-tool directory grants:

- **Shared directories** persist as live plugin configuration in the active Profile and apply to current, new, resumed, and child sessions.
- **Temporary directories** belong only to their Session, never enter the Profile, and rebuild from that Session's command log when it resumes.

Both use `ctx.sandboxPolicy.registerWritableRoot()`; neither changes the session's permission mode.

## Install

From the public GitHub repository:

```sh
dsh plugin --profile web add github:SatsukiRin-AI/dsh-directory-access
```

Replace `web` when using another Profile. The package declares support for DSH `>=0.2.2-rc.5 <0.3.0-0` and Node.js `>=24.9.0`.

## Use

1. Open **Directory access** at the left of the session composer.
2. Use **Shared directories (persistent)** or **Temporary directories (this session only)**.
3. Enter an absolute directory such as `D:\work\project` or `/work/project` and confirm.
4. Keep the session in **Workspace write** mode when using additional grants.

Shared directories can also be managed under **Settings → General → Directory access**. Temporary directories are intentionally managed only from a live session's composer dialog.

Users can also manage temporary grants directly:

```text
/directory-access temp add D:\work\project
/directory-access temp remove D:\work\project
/directory-access temp clear
/directory-access temp list
```

## Permission boundaries

- Read-only sessions remain read-only; the plugin never switches permission modes.
- On Windows, additional directories apply only to Harness file tools. Sandboxed PowerShell, terminals, and other processes keep their original workspace and private-temp access.
- DSH checks directory existence, type, and physical containment on every file operation. Invalid entries do not disable the plugin and remain removable.
- Only user UI and user commands edit grants. The plugin deliberately exposes no Agent tool for granting itself more access.
- Each category holds at most 32 directories.

## Development

```sh
npm ci
npm run check
npm test
npm pack --dry-run
```

See [CHANGELOG.md](CHANGELOG.md) for releases and [RELEASE.md](RELEASE.md) for optional npm and marketplace publishing steps.

## License

MIT © SatsukiRin-AI
