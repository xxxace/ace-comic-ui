# 发布指南（npm + GitHub Release）

本仓库已经完成首次发布前的工程准备，采用成熟组件库通用的 **Changesets + `publint` + `attw` + 外部消费者 `vue-tsc`/Vite 冒烟校验 + Git Tag 原子发布（npm Provenance）** 流程。

## 当前发布范围

| 状态 | 包名 | 说明 |
| :--- | :--- | :--- |
| **首批发布（7 个，固定版本联动）** | `@ace-comic/tokens`, `@ace-comic/hooks`, `@ace-comic/motion`, `@ace-comic/icons`, `@ace-comic/resolver`, `@ace-comic/components`, `@ace-comic/ui` | 已配好 `publishConfig.access: public`、`LICENSE` 自动拷贝、`web-types.json`、Volar 声明与 `verify:publish` 校验 |
| **暂缓发布（`private: true`）** | `@ace-comic/metadata`, `@ace-comic/registry`, `@ace-comic/cli`, `@ace-comic/agent-skills` | 构建期工具或 Phase 0 骨架，待 Phase 2 就绪后再移除 `private: true` 并从 `.changeset/config.json` 的 `ignore` 中移出 |

## 已就绪的 TypeScript / IDE 支持

- 全部 JS/TS 入口采用 ESM + `"types"` 优先的 `exports` 字段，通过 `attw`（`node16` ESM + `bundler`）校验。
- `@ace-comic/ui` 内置 `volar.d.ts`（`"@ace-comic/ui/volar"`）支持全局注册时的 `GlobalComponents` 类型提示。
- `@ace-comic/ui` 内置 `dist/web-types.json`（JetBrains WebStorm / IntelliJ 自动补全），且版本号自动同步自 `packages/ui/package.json`。
- `@ace-comic/ui` 额外导出 `AcPresetName` 与 `AcCssToken`（来自 `@ace-comic/tokens/types`）。
- 根目录 `LICENSE` 为唯一事实源；`prepack` 脚本会在打包/发布时自动拷入各包并由 `.gitignore` 忽略，避免重复维护或提交垃圾文件。

## 发布前只需由你完成一次的账号配置

1. **登录/确认 npm 账号与 scope**：在 npmjs.com 确认 `@ace-comic` 组织（或 scope）已创建，并开启账号 2FA。
2. **配置 GitHub Actions 自动发版（npm OIDC Trusted Publishing，推荐）**：
   - 先在本地手动完成**首次引导发布**（见下方第 4 步），因为 npmjs.com 要求包已存在后才能绑定 Trusted Publisher。
   - 在 npmjs.com 为上述 7 个包分别进入 `Settings -> Trusted Publisher`，选择 **GitHub Actions**，填写：
     - Owner：`xxxace`
     - Repository：`ace-comic-ui`
     - Workflow filename：`release.yml`
   - 后续发布无需任何 `NPM_TOKEN` Secret；[`.github/workflows/release.yml`](../.github/workflows/release.yml) 刻意省略了 `setup-node` 的 `registry-url`（避免注入空 `NODE_AUTH_TOKEN` 干扰 OIDC），并在发布前自动确保 `npm >= 11.5.1` 且开启 `--provenance`。
   - 若改用 Granular Access Token，请改为添加 `NPM_TOKEN` Secret，并在 publish 步骤写入 `//registry.npmjs.org/:_authToken` 后再发布。

## 首次发布步骤（推荐先发 `0.1.0-beta.1` 试水，或直接 `0.1.0`）

### 1. 本地门禁自检（无需登录 npm）

```bash
pnpm verify:repo
pnpm build
pnpm typecheck
pnpm lint
pnpm test
pnpm verify:publish
```

### 2. 记录变更并联动更新版本号

```bash
pnpm changeset
# 选择任意一个公开包并选 minor（7 个核心包已在 .changeset/config.json 配置 fixed，会自动同步版本）
pnpm changeset version
# 或先发 beta（示例：把 7 个核心包版本同步为 0.1.0-beta.1）：
# pnpm changeset pre enter beta
# pnpm changeset version
```

然后重建元数据并再跑一次发布前校验，确保 `dist/web-types.json` 中的版本号已同步：

```bash
pnpm build
pnpm verify:publish
```

### 3. 提交版本并推送 Tag（触发 `.github/workflows/release.yml`）

```bash
git add -A
git commit -m "chore: release v0.1.0-beta.1"
git tag v0.1.0-beta.1
git push origin main --tags
```

- 也可以先在 GitHub Actions 里手动运行 `Release` workflow 并保持 `dry_run: true`，做一次云端全量演练。
- Tag 名含 `-alpha` / `-beta` / `-rc` 时，workflow 会自动使用对应 `--tag` 发布，不会覆盖 `latest`。

### 4. 若需本地手动首次引导发布（替代方案）

> 注意：**务必使用 `pnpm publish`，不要直接用 `npm publish`**，否则 `workspace:*` 和 `catalog:` 协议不会被自动替换。

```bash
pnpm login
pnpm -r \
  --filter @ace-comic/tokens \
  --filter @ace-comic/hooks \
  --filter @ace-comic/motion \
  --filter @ace-comic/icons \
  --filter @ace-comic/resolver \
  --filter @ace-comic/components \
  --filter @ace-comic/ui \
  publish --access public --tag beta
```

> 本地手动发布时不要传 `--provenance`（provenance 仅限 GitHub Actions 等受支持的 CI 环境使用）。

## 首次发布成功后别忘了

1. 更新 `README.md`、`README.en.md`、`apps/docs/guide/getting-started.md` 与 `apps/docs/en/guide/getting-started.md`：移除「npm 包尚未发布」提示，补上 npm 版本 badge。
2. 在仓库外的全新 Vite + Vue 3.5 项目执行 `pnpm add @ace-comic/ui` 做一次线上真装验收。
3. 运行 `pnpm verify:readme`，确认双语 README 一致。
4. 录制并发布演示视频！
