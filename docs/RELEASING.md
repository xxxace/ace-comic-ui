# 发布指南（单包 `ace-comic-ui` · npm + GitHub Release）

本仓库按 [ADR-0010](./adr/0010-single-unscoped-npm-package.md) 采用 **单一无 scope npm 包 `ace-comic-ui`** 对外分发，内部子包（`tokens` / `hooks` / `motion` / `icons` / `resolver` / `components` 等）均为 `private: true`，构建时由 `tsdown` 全量内联打包进 `ace-comic-ui/dist/`。

## 已就绪的 TypeScript / IDE 支持

- `ace-comic-ui` 的 `dist/index.js`、`dist/index.d.ts`、`dist/resolver.js`、`dist/resolver.d.ts` 与 `volar.d.ts` **零 `@ace-comic/*` 内部导入残留**（由 `pnpm verify:publish` 强制校验）。
- 全部入口采用 ESM + `"types"` 优先的 `exports` 字段，通过 `publint` 与 `attw`（`esm-only`：`node16` ESM + `bundler`）校验。
- 内置 `volar.d.ts`（`ace-comic-ui/volar`）支持全局注册时的 `GlobalComponents` 类型提示。
- 内置 `dist/web-types.json`（JetBrains WebStorm / IntelliJ 自动补全），版本号自动同步自 `packages/ui/package.json`。
- 直接导出令牌类型 `AcPresetName` 与 `AcCssToken`。

## 日常发版步骤

### 1. 本地门禁自检

```bash
pnpm verify:repo
pnpm build
pnpm typecheck
pnpm lint
pnpm test
pnpm verify:publish
```

### 2. 使用 Changesets 记录变更并升版

```bash
pnpm changeset
pnpm changeset version
pnpm build
pnpm verify:publish
```

### 3. 提交版本并推送 Tag（触发 `.github/workflows/release.yml`）

```bash
git add -A
git commit -m "chore: release vX.Y.Z"
git tag vX.Y.Z
git push origin main --tags
```

- 也可以在 GitHub Actions 里手动运行 `Release` workflow 并保持 `dry_run: true` 先做云端演练。
- Tag 名含 `-alpha` / `-beta` / `-rc` 时自动使用对应 `--tag` 发布，不会覆盖 `latest`。

### 4. 本地手动发布命令（仅在首次引导或未绑定 OIDC 时使用）

> **务必使用 `pnpm publish`，不要直接用 `npm publish`**，确保 `catalog:` 等协议被正确重写。

```bash
pnpm login --registry=https://registry.npmjs.org/
pnpm --filter ace-comic-ui publish --access public --no-git-checks --registry=https://registry.npmjs.org/
```

### 5. 绑定 GitHub Actions Trusted Publishing（推荐，只需一次）

首次发布成功后，打开 `https://www.npmjs.com/package/ace-comic-ui/access`，在 **Trusted Publisher** 中选择 **GitHub Actions**：

- Owner：`xxxace`
- Repository：`ace-comic-ui`
- Workflow filename：`release.yml`

绑定后即可享受免 Token 自动发布与 `--provenance` 溯源签名。
