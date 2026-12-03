# DSH Directory Access

[中文说明](README.zh.md)

A DeepSeek Harness Web GUI plugin for granting Harness file tools persistent access to user-selected directories. It uses `ctx.sandboxPolicy.registerWritableRoot()` and stores the directory list as live plugin configuration in the active Profile.

## Install

After the npm release:

```sh
dsh plugin --profile web add dsh-directory-access
```

Replace `web` when using another Profile. The package declares support for DSH `>=0.2.2-rc.5 <0.3.0-0` and Node.js `>=24.9.0`.

## Use

1. Open **Directory access** at the left of the session composer, or **Settings → General → Directory access**.
2. Enter an absolute directory such as `D:\work\project` or `/work/project`.
3. Select **Grant access**. Additions and removals save immediately.
4. Keep the session in **Workspace write** mode when using the additional grants.

The directory list is reconciled with all current Agents and automatically applied to new, resumed, and child sessions. Removing a directory updates subsequent registrations. Unloading the plugin removes every registration it owns.

## Permission boundaries

- Read-only sessions remain read-only; the plugin never switches permission modes.
- On Windows, additional directories apply only to Harness file tools. Sandboxed PowerShell, terminals, and other processes keep their original workspace and private-temp access.
- DSH checks directory existence, type, and physical containment on every file operation. Invalid saved entries do not disable the plugin and remain removable.
- Only the user interface edits the list. The plugin deliberately exposes no Agent tool for granting itself more access.
- At most 32 directories can be saved.

## Development

```sh
npm ci
npm run check
npm test
npm pack --dry-run
```

See [CHANGELOG.md](CHANGELOG.md) for releases and [RELEASE.md](RELEASE.md) for npm and marketplace publishing steps.

## License

MIT © SatsukiRin-AI
