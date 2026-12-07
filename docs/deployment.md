# 部署与交付状态

核对日期：2026-12-07（Asia/Tokyo）。

## 权威源码

- 工作仓库：原 `referCode_2D`，分支 `lyz_dev`，保留原 Git 历史。
- Next.js 迁移与修方恢复提交：`95a5591`。
- Cloud Run 健康路径修复提交：`54d4037`。
- 独立 EnergyMuse 工作副本已归档，不作为第二份持续维护的源码。
- 新发布远程：`energymuse` → `https://github.com/TimBerzzZ/EnergyMuse.git`。旧远程未推送。
- 当前版本不将权重提交到普通 Git；历史 Git LFS 对象保留，当前模型来源、SHA256 与许可见识别服务说明。

## 已上线的识别服务

- 项目：`armazi-apps-hq`；地区：`asia-northeast1`。
- 服务：`energymuse-recognition`。
- 地址：https://energymuse-recognition-kn7oqlibpq-an.a.run.app
- 健康检查：https://energymuse-recognition-kn7oqlibpq-an.a.run.app/health
- 识别接口：同地址的 `POST /api/taiji`。
- 实际就绪修订：`energymuse-recognition-00002-ffg`，100% 流量。
- 镜像摘要：`sha256:7206f530f48183ca70a1ae73bae123cf5b4e0cc48f44499d9a17efe43339310a`。
- 镜像运行代码对应提交 `54d4037`。

已通过服务/修订 describe、v2 REST 实际状态及公网请求核对：2 CPU、4 GiB、并发1、超时120秒、最高1实例；最低实例字段省略，按[Cloud Run 默认值0](https://docs.cloud.google.com/run/docs/container-contract#instance-lifecycle)处理。服务 Ready，已收敛，公开调用无令牌请求通过。

构建复用现有权限和本机 Docker；依赖轮子先与官方 SHA256 核对，再离线安装。未新增 IAM 角色或权限。模型本身也在构建时校验 SHA256。

`/healthz` 在 Cloud Run 会遇到[平台保留路径](https://docs.cloud.google.com/run/docs/known-issues#reserved-url-paths)；公网使用 `/health`，本地保留 `/healthz` 兼容。

## 已完成的公网 API 验收

- `GET /health`：200，JSON `{"status":"ok"}`。
- 携带生产 Origin `https://timberzzz.github.io` 的预检：204，允许来源与方法正确。
- 真实户型 `POST /api/taiji`：200，用时9.825秒。
- 太极点为 `x=0.4453125, y=0.4904109589041096`；全部21个轮廓点与本地基准逐项一致。
- 结构化核对记录：[cloud-verification.json](cloud-verification.json)。

## 已发布的前端

- 公网预览：<https://timberzzz.github.io/EnergyMuse/>。
- 公有仓库：<https://github.com/TimBerzzZ/EnergyMuse>，默认分支与发布分支均为 `lyz_dev`。
- 原仓库历史已推送至 `energymuse` 远程；旧远程未推送。
- Pages 采用 workflow 发布；仓库变量 `RECOGNITION_API_URL` 已设置并读回验证，值为上述 Cloud Run `/api/taiji`。
- 发布提交 `907a6cc` 的 [工作流](https://github.com/TimBerzzZ/EnergyMuse/actions/runs/47699302259) 第二次 attempt 成功。Pages 环境已允许 lyz_dev 部署，原环境保护仍保留。
- 已从该公网页面实际上传真实户型：预检204、识别POST 200，页面显示户型轮廓和太极点；桌面与模拟手机修方、星宿结果和PNG实际下载均通过。具体记录见 [verification.md](verification.md)。

## 知乎 AI Works 正式发布

[项目90797](https://www.zhihu.com/project/detail/90797) 已审核通过，[正式应用](https://dg491kiedyy9.aiworks.site/) 可公开访问。已部署源码为 `25e4a68`，含最新路演视频；正式知乎内嵌页面的真实上传与PNG下载均已验收。GCP最终修订为 `energymuse-recognition-00004-q5x`，新增预览及正式应用域名的CORS，其他资源配置保留。详见 [AI Works发布记录](aiworks-release.md)。
