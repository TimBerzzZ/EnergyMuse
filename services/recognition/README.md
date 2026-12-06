# EnergyMuse 户型识别 API

独立的 Python 3.12 CPU 服务，不提供静态文件。保留原 `referCode_2D/plan_server.py` 的识别链路：EXIF 朝向、白底合成、512 像素 letterbox、CubiCasa5k 房间与墙体后处理、最大连接外围，以及该外围内沿图纸横竖轴的最大内接矩形中心。返回坐标归一化为原图宽高的比例；图纸上方默认为北。

## API

- `GET /health` → `200 {"status":"ok"}`，只检查 HTTP 服务存活，不预热模型。
- `POST /api/taiji` 接受图片原始二进制请求体，必须提供 `Content-Length`，不是 JSON、base64 或 multipart。成功返回 `{ "point": { "x": 0.5, "y": 0.5 }, "outline": [[0.1, 0.1], [0.9, 0.1], [0.9, 0.9], [0.1, 0.9]] }`；示例坐标仅展示响应结构。
- 图片上限为 16 MiB、2000 万像素。超限体积返回 413，坏图及无法识别的户型返回 422，上传格式错误返回 400，未预期推理错误返回 500。错误响应为 `{ "error": "用户可读提示" }`，不包含内部文件路径或堆栈。
- 只实现上述接口，其他 GET/POST 路径返回 404；模型、vendor 和源码不经 HTTP 暴露。

`/healthz` 保留为本地兼容别名。Cloud Run [保留部分以 `z` 结尾的 URL 路径](https://docs.cloud.google.com/run/docs/known-issues#reserved-url-paths)，公网探活应使用 `/health`。

默认 CORS 来源为 `https://timberzzz.github.io`、`http://127.0.0.1:3000`、`http://localhost:3000`。支持 `OPTIONS` 预检及 `Content-Type` 请求头；其他浏览器来源返回 403。无 `Origin` 的命令行和健康检查请求可以访问。CORS 是浏览器访问策略，不是身份验证机制。

`CORS_ALLOWED_ORIGINS` 可用逗号分隔的完整来源覆盖默认列表；来源只含协议、主机和端口，不含 `/EnergyMuse` 等路径，也不接受 `*`。示例：`CORS_ALLOWED_ORIGINS=https://timberzzz.github.io`。

## 本地运行

从本目录运行：

```sh
python3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python plan_server.py --host 127.0.0.1 --port 8002
```

默认绑定 `0.0.0.0`，端口优先读取 `PORT`，未设置时为 8080；显式 `--host`、`--port` 覆盖默认值。可通过 `CUBICASA_DIR` / `--cubicasa-dir` 指定源码目录，通过 `CUBICASA_WEIGHTS` / `--cubicasa-weights` 指定模型路径。默认源码为 `vendor/CubiCasa5k`，默认权重为 `models/model_best_val_loss_var.pkl`，没有机器专用路径。

```sh
curl http://127.0.0.1:8002/health
curl -H 'Content-Type: image/png' --data-binary @floorplan.png http://127.0.0.1:8002/api/taiji
.venv/bin/python -m unittest discover -s tests -v
```

## 权重与容器构建

权重不进入 Git。本地准备 `models/model_best_val_loss_var.pkl`，固定文件大小 **208651193 字节**，SHA256 为：

```text
dd20b4e1bf1d670f2125107b079df06958b1ccd36e49a464ab739aeb00b8e7a2
```

该文件来自原项目已经下载的 CubiCasa5k 检查点；上游下载入口见 [固定提交的 Evaluation 说明](https://github.com/CubiCasa/CubiCasa5k/tree/c34440266665a11f4484eb06cd2e4b7d72ad76c1#evaluation)。将下载结果与 `models/SHA256SUMS` 核对后才能构建；构建过程中不从可变地址重新下载模型。

从本服务目录作为构建上下文运行：

```sh
docker build --platform linux/amd64 -t energymuse-recognition .
docker run --rm -p 8002:8080 -e CORS_ALLOWED_ORIGINS=https://timberzzz.github.io energymuse-recognition
```

Docker 使用 CPU 版 PyTorch，以非 root 用户运行，并在构建时校验模型 SHA256。缺失或错误权重会使构建失败。`.gitignore` 排除模型；`.dockerignore` 和 `.gcloudignore` 则保留该模型供构建使用。Cloud Build 必须使用这个服务目录作为上下文；若在仓库根目录提交构建，需另行确保根上传规则没有排除模型文件。

计划部署 Cloud Run：项目 `armazi-apps-hq`，地区 `asia-northeast1`，最小实例 0、最大实例 1。建议先将每实例并发设为 1，使用 CPU 和足够加载模型及图像的内存，再根据实测调整；健康检查路径为 `/health`。模型按实例懒加载，首次识别包含初始化时间。HTTP 服务本身不会在响应后继续后台推理。

## 上游来源和许可

`vendor/CubiCasa5k` 来自提交 `c34440266665a11f4484eb06cd2e4b7d72ad76c1`，保持原项目随附版本，其中后处理已有墙体阈值可选参数和 SciPy 众数返回值兼容补丁。本次整理未改动 vendor 源码；排除了上游 Git 元数据、Python 缓存和无关权重。

上游 README 和 [LICENSE](vendor/CubiCasa5k/LICENSE) 均保留；CubiCasa5K 使用 **Creative Commons Attribution-NonCommercial 4.0 International** 许可。该公开部署用于非商业演示；服务代码的整理不改变上游模型和源码的归属或许可。
