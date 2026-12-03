# DSH 指定目录授权

[English](README.md)

一个面向 DeepSeek Harness Web GUI 的目录授权插件，提供两类文件工具授权：

- **共享授权目录**：写入当前 Profile 的实时插件配置，应用到现有、新建、恢复及子代理会话。
- **临时授权目录**：只属于当前会话，不写入 Profile；恢复同一会话时根据其命令日志重建。

两类授权都通过 `ctx.sandboxPolicy.registerWritableRoot()` 注册，不会改变会话权限模式。

## 安装

从公开 GitHub 仓库安装：

```sh
dsh plugin --profile web add github:SatsukiRin-AI/dsh-directory-access
```

使用其他 Profile 时替换 `web`。包声明支持 DSH `>=0.2.2-rc.5 <0.3.0-0` 和 Node.js `>=24.9.0`。

## 使用

1. 在会话输入区左侧点击“目录授权”。
2. 选择“共享授权目录（持久保存）”或“临时授权目录（仅当前会话）”区域。
3. 输入绝对目录，例如 `D:\work\project` 或 `/work/project`，然后确认。
4. 使用额外授权时，保持会话权限为“工作区内修改”。

共享目录也可进入“设置 → 通用 → 指定目录授权”管理。临时目录刻意只在当前会话的输入区弹窗中管理。

用户也可以直接管理临时授权：

```text
/directory-access temp add D:\work\project
/directory-access temp remove D:\work\project
/directory-access temp clear
/directory-access temp list
```

## 权限边界

- `read-only` 始终保持只读，本插件不会切换权限模式。
- Windows 的额外目录只覆盖 Harness 文件工具。沙箱中的 PowerShell、终端和其他进程仍只有原工作区及私有临时目录权限。
- DSH 在每次文件调用时检查目录存在性、类型和物理路径。失效项不会导致插件失活，仍可移除。
- 只有用户 UI 和用户命令能修改授权，不提供 Agent 自助提权工具。
- 每类最多 32 项。

## 开发

```sh
npm ci
npm run check
npm test
npm pack --dry-run
```

版本记录见 [CHANGELOG.md](CHANGELOG.md)，可选的 npm 与市场发布步骤见 [RELEASE.md](RELEASE.md)。

## 许可证

MIT © SatsukiRin-AI
