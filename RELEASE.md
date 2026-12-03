# 发布与上架清单

目标公开仓库：`https://github.com/SatsukiRin-AI/dsh-directory-access`

目标 npm 包：`dsh-directory-access`

## 1. 发布 GitHub 仓库

创建公开仓库 `SatsukiRin-AI/dsh-directory-access`，添加 `dsh-plugin` topic，并将本目录作为仓库内容推送。仓库必须包含真实代码、`package.json` 中的 `dsh.bundle` 和根目录 `cordis.patch.yml`。

目录仓库要求仓库创建满 1 天后才能提交收录 PR；等待不影响 npm 发布和自行安装测试。

## 2. （可选）发布 npm

市场收录不要求 npm。需要 npm 安装或下载统计时再执行本节；仅使用 GitHub 可跳过。

```sh
npm login --registry https://registry.npmjs.org
npm publish --registry https://registry.npmjs.org
```

`prepack` 会自动执行语法检查、发布元数据检查和全部测试。发布后必须验证真实产物，而不能只看 npm 的成功提示：

```sh
npm view dsh-directory-access dist-tags.latest dist.tarball --registry https://registry.npmjs.org
npm pack dsh-directory-access@0.2.0 --registry https://registry.npmjs.org
```

确认 `latest` 为 `0.2.0`，且 tarball 能实际下载。镜像同步可能延迟，必要时稍后再试。

## 3. 干净 Profile 安装测试

使用一个专用测试 Profile 安装公开包，检查 Host 激活、输入区按钮、通用设置入口、添加/移除目录和新会话继承：

```sh
dsh plugin --profile directory-access-release-test add dsh-directory-access@0.2.0
```

测试完成后移除该测试 Profile 中的包。不要覆盖日常 Profile 来做过首次发布验证。

## 4. 提交插件市场收录 PR

1. Fork 并克隆 `https://github.com/awesome-dsh-plugin/awesome-dsh-plugin`。
2. 将 `market/SatsukiRin-AI__dsh-directory-access.yml` 复制到其 `data/plugins/SatsukiRin-AI__dsh-directory-access.yml`。
3. 只提交这一个条目文件，不手工编辑生成的 README。
4. 可在目录仓库运行 `npm ci && node scripts/generate-readme.mjs` 做本地校验；提交时仍只保留条目文件。
5. 创建 PR。目录 CI 会检查仓库年龄、`dsh.bundle`、分类、描述格式和生成结果。

合并后，市场与站点会自动更新，无需再修改 `dshmarket` 自身。
