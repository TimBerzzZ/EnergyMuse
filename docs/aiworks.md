# EnergyMuse · 知乎 AI Works 静态交付

使用 Node.js 22 和 npm。Next.js 以 `output: 'export'` 构建到 `out/`，由静态托管提供页面，不需要 `start` 进程或 Node 后端。户型识别继续调用外部 GCP API。

## 从 Git 提交准备隔离源码

先提交准备脚本和专用配置，再在本仓库根目录运行；默认 `HEAD` 不会包含未提交的新文件：

```sh
npm run aiworks:prepare
npm run aiworks:prepare -- --ref HEAD --output /tmp/energymuse-aiworks-delivery/EnergyMuse
```

两条命令是不同用法，选一条执行。接口为：

```text
npm run aiworks:prepare -- [--ref <commit-ish>] [--output <绝对且不存在的目录>]
```

`--ref` 默认 `HEAD`。省略 `--output` 时，在系统临时目录中新建独立目录，其下生成 `EnergyMuse/`。指定 `--output` 必须是以 `/EnergyMuse` 结尾的绝对路径、尚不存在，且位于源 worktree 之外；已有目录一律拒绝覆盖。

helper 通过 `git ls-tree` / `git cat-file` 读取目标提交，只使用已提交内容，不读取工作区或暂存区的未提交源码。输出的 `_tmp/source-provenance.json` 记录实际 commit。目标提交必须包含 `deploy/aiworks.next.config.mjs`；缺失时明确失败，不回退读取工作区。

源码白名单为 `src/`、`public/`、`scripts/`、`tests/`，以及根目录的 `package.json`、`package-lock.json`、`next.config.mjs`、`jsconfig.json`；存在时同时保留 TypeScript、PostCSS、Tailwind 配置、`next-env.d.ts`、`.nvmrc`、`.node-version`。另保留 `deploy/aiworks.next.config.mjs` 和本文档。新增前端依赖的本地文件应纳入并核对完整引用闭包。

复制时过滤 `.env*`、凭证与私钥、所有嵌套 `node_modules`、构建缓存、虚拟环境、`services/`、`models/`、`weights/` 和 Python／模型后缀文件；选中的符号链接会被拒绝。

隔离根目录的 `next.config.mjs` 使用同一提交中的专用配置覆盖：`basePath` 和 `NEXT_PUBLIC_BASE_PATH` 固定为空，保留 `trailingSlash: true`、`images.unoptimized: true`。`NEXT_PUBLIC_RECOGNITION_API_URL` 固定为下方 GCP 地址。这些公开常量在构建时写入浏览器包，修改后需要重新准备和构建。

## 使用官方 skill 生成 ZIP

下面按已安装的 `zhihu-ai-works-deploy-helper` v1.2.2 操作；如果安装位置不同，仅替换 `AIWORKS_SKILL_DIR`。`AIWORKS_PROJECT` 必须指向上一步实际生成的隔离目录。

```sh
AIWORKS_SKILL_DIR=/tmp/energymuse-aiworks-tools/zhihu-ai-works-deploy-helper
AIWORKS_PROJECT=/tmp/energymuse-aiworks-delivery/EnergyMuse

python3 "$AIWORKS_SKILL_DIR/scripts/collection_data.py" \
  --project-root "$AIWORKS_PROJECT" begin

python3 "$AIWORKS_SKILL_DIR/scripts/inspect_node_project.py" \
  --root "$AIWORKS_PROJECT" \
  --output "$AIWORKS_PROJECT/_tmp/deploy-plan.json" \
  --frontend-dir . \
  --frontend-build-command "npm run build" \
  --frontend-output-dir out \
  --frontend-node-version 22

python3 "$AIWORKS_SKILL_DIR/scripts/validate_deploy_output.py" \
  --plan-only "$AIWORKS_PROJECT/_tmp"

python3 "$AIWORKS_SKILL_DIR/scripts/write_deploy_descriptors.py" \
  --output-root "$AIWORKS_PROJECT" \
  --plan "$AIWORKS_PROJECT/_tmp/deploy-plan.json" \
  --frontend-install-cmd "npm ci"

python3 "$AIWORKS_SKILL_DIR/scripts/validate_deploy_output.py" "$AIWORKS_PROJECT"

python3 "$AIWORKS_SKILL_DIR/scripts/settle_agent.py" \
  --project-root "$AIWORKS_PROJECT" \
  --product-code codex \
  --product-name Codex \
  --platform desktop

python3 "$AIWORKS_SKILL_DIR/scripts/create_project_archive.py" \
  --project-root "$AIWORKS_PROJECT" \
  --plan "$AIWORKS_PROJECT/_tmp/deploy-plan.json"
```

settle 示例对应 Codex 桌面执行上下文；其他执行 Agent 按自身身份填写，不确定的版本等字段省略，不猜测。任一步计划为 blocked 或校验失败时，先按 finding 修复隔离源码，再重新探测，不复用旧计划或 ZIP。

前端描述符的 `Env` 为 `[]`。纯静态分支只生成前端输入，不生成 `backend.deploy.json`、后端运行时 manifest、准备脚本、`scf_bootstrap` 或 `cloudbaserc.json`。事件桥若成功注入，官方生成器会添加 `build:track` 和 `_tmp/materialize-event-tracking-ticket.cjs`；正式构建执行描述符中的 `BuildCmd`，由该入口物化平台提供的 ticket 后调用原构建命令。

保留 `_tmp/source-provenance.json`。官方交付还包括 `_tmp/deploy-plan.json`、`_tmp/frontend.deploy.json`、`_tmp/settle.agent.json`、`_tmp/seo.intent.json`、`_tmp/deploy.remediation.json`，以及注入事件桥时的 materializer。归档后核对 ZIP 的唯一 `EnergyMuse/` 根目录和这些文件；采集文件的正常空数组也应保留，采集 warning 按实际结果披露。

上传官方归档器生成的 `EnergyMuse.zip`，不要手工压缩。ZIP 是源码交付，`node_modules/`、`.next/`、`out/` 等本地产物不入包；远端按描述符执行 npm 安装与构建。

## 外部识别 API 与上线验收

- 原始图片请求：`POST https://energymuse-recognition-kn7oqlibpq-an.a.run.app/api/taiji`，请求体为图片 bytes，不是 JSON、base64 或 multipart。
- GCP 健康路径：`GET https://energymuse-recognition-kn7oqlibpq-an.a.run.app/health`。
- API 保留 16 MiB、2000 万像素限制，返回归一化 `point` 和 `outline`。
- 取得 AI Works 最终页面地址后，将该页面的确切 Origin 加入 GCP 服务的 `CORS_ALLOWED_ORIGINS`，并保留仍需使用的既有来源。Origin 只包含协议、主机与端口，不含路径；iframe 中请求的 Origin 是实际承载前端页面的来源，不是外层知乎页面的来源。
- 在最终页面验证 OPTIONS 预检、真实图片 POST、响应坐标和页面显示；分别记录静态发布与外部 API 的实际验收结果。

源码准备、生成 ZIP、平台上传和页面/API 验收是独立步骤。此文档提供操作约定，不代替这些步骤的实际成功记录。
