# DSH 指定目录授权

[English](README.md)

一个面向 DeepSeek Harness Web GUI 的持久目录授权插件。它通过 `ctx.sandboxPolicy.registerWritableRoot()` 扩展文件工具的 `workspace-write` 范围，并把目录列表保存到当前 Profile 的插件实时配置。

## 安装

npm 发布后执行：

```sh
dsh plugin --profile web add dsh-directory-access
```

使用其他 Profile 时替换 `web`。包声明支持 DSH `>=0.2.2-rc.5 <0.3.0-0` 和 Node.js `>=24.9.0`。

## 使用

1. 在会话输入区左侧点击“目录授权”，或进入“设置 → 通用 → 指定目录授权”。
2. 输入绝对目录，例如 `D:\work\project` 或 `/work/project`。
3. 点击“授权目录”；添加和移除都会立即保存。
4. 使用额外目录授权时，保持会话权限为“工作区内修改”。

授权会重算到所有现有 Agent，并自动应用到新会话、恢复会话和子代理。插件卸载时会移除它注册的全部授权。

## 权限边界

- `read-only` 始终保持只读，本插件不会切换权限模式。
- Windows 的额外目录只覆盖 Harness 文件工具。沙箱中的 PowerShell、终端和其他进程仍只有原工作区及私有临时目录权限。
- DSH 在每次文件调用时检查目录存在性、类型和物理路径。失效配置不会导致插件失活，仍可从列表移除。
- 只有用户 UI 能修改授权列表，不提供 Agent 自助提权工具。
- 最多保存 32 项。

## 开发

```sh
npm ci
npm run check
npm test
npm pack --dry-run
```

版本记录见 [CHANGELOG.md](CHANGELOG.md)，npm 与插件市场发布步骤见 [RELEASE.md](RELEASE.md)。

## 许可证

MIT © SatsukiRin-AI
