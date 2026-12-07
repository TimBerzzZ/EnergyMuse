# EnergyMuse · 养元小筑

面向演示的传统文化与居住空间体验。前端使用 Next.js App Router / React，静态导出到知乎 AI Works，并保留 GitHub Pages 预览；户型识别由独立 Python / CubiCasa5k API 提供。

- [知乎项目页](https://www.zhihu.com/project/detail/90797)
- [正式应用](https://dg491kiedyy9.aiworks.site/)
- [路演视频](https://dg491kiedyy9.aiworks.site/pitch/index.html)
- [AI Works 打包说明](docs/aiworks.md)

## 本地开发

```sh
npm ci
npm run dev
```

打开 http://127.0.0.1:3000/ 。生日、星宿、罗盘示例、修方与画笺都由前端运行。上传户型需要另开识别服务：

```sh
python3 -m venv services/recognition/.venv
services/recognition/.venv/bin/python -m pip install -r services/recognition/requirements.txt
services/recognition/.venv/bin/python services/recognition/plan_server.py --host 127.0.0.1 --port 8002
```

先按[识别服务说明](services/recognition/README.md)准备固定版本模型。复制 `.env.example` 为 `.env.local` 可指定识别 API。前端默认连接 http://127.0.0.1:8002/api/taiji 。

## 工程布局

```text
src/app/                 页面入口、元数据、全局与修方样式
src/components/          导航与业务视图、独立的罗盘和画笺
src/components/canvas/   天幕、罗盘、画笺的绘制函数
src/lib/                 业务数据、测算规则、资源路径与字体字符集
public/assets/           原项目插画
services/recognition/    独立识别 API、模型源码与容器定义
tests/                  测算与迁移回归用例
docs/                   来源核对与验收说明
.github/workflows/       测试、静态构建与 Pages 发布
```

## 本次迁移口径

- 首页、星宿、居所及画笺沿用参考工程的视觉、交互和计算结果。
- 修方保留三个子 Tab；四种心愿、入户吉日、能量摆件恢复旧站的完整视觉与内容。
- 修方采用旧 `luckyDays` 规则；2026年12月无生辰时为14个吉日，其中上吉5天。
- 仍使用2026流年，画笺保留原02-04换年口径。已有规则差异记录于[来源说明](docs/legacy-source-audit.md)，本次不额外改动。
- 无账号、交易或历史记录。生日仅前端计算；上传图发送到识别服务，在内存中处理。

## 验证与发布

```sh
npm test
npm run fonts
npm run build
```

`out/` 是静态产物。GitHub Actions 在 `lyz_dev` 更新时发布到 https://timberzzz.github.io/EnergyMuse/ 。仓库变量 `RECOGNITION_API_URL` 指定云端 `/api/taiji` 地址；工作流负责设置 `/EnergyMuse` 子路径。

手动构建 Pages 路径：

```sh
NEXT_PUBLIC_BASE_PATH=/EnergyMuse NEXT_PUBLIC_RECOGNITION_API_URL=https://YOUR-SERVICE.run.app/api/taiji npm run build
```

识别服务部署到 GCP `armazi-apps-hq` 的东京区，使用按请求运行的 CPU 实例，最低0、最高1。模型权重由构建上下文提供，使用 SHA256 校验；权重不提交到 Git。

已上线的识别服务及当前前端发布进度见 [部署记录](docs/deployment.md)。

## 来源

前端从现有参考工程迁移，并依据[旧版已发布源码](https://r2m5wmizsen52.ok.kimi.link/)恢复修方。公开源信息与字体核对见 [docs/legacy-source-audit.md](docs/legacy-source-audit.md)。CubiCasa5k 的上游归属与许可完整保留在 [识别服务 vendor 目录](services/recognition/vendor/CubiCasa5k/LICENSE)。
