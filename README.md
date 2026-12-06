# 星宿与居所

手机端 H5 提供值日星宿测算、守护方位、居所罗盘、修方建议和养元画笺导出。上传户型图后，后端调用 CubiCasa5k 识别二维轮廓，居所罗盘以识别的太极点为中心叠加房屋原图、八方和二十四山。

## 启动

前端使用 JavaScript 模块。只体验页面时，可在本目录运行 `python -m http.server 18081 --bind 127.0.0.1`，再用浏览器访问 `http://127.0.0.1:18081/`。户型识别需要运行下方的 Python 服务。

1. 建议使用 Python 3.12 创建虚拟环境，并执行 `python -m pip install -r requirements.txt`。
2. 使用随仓库提供的模型时，安装 Git LFS 后运行 `git lfs pull`，下载 `vendor/CubiCasa5k/model_best_val_loss_var.pkl`。
3. 运行 `python plan_server.py`，浏览器访问 `http://127.0.0.1:8001/`。手机测试时可以用 ADB 转发 `adb reverse tcp:8001 tcp:8001`；也可以用 `--host` 指定电脑的 Wi-Fi IPv4 地址，再从同一局域网访问对应地址。

## 外置 CubiCasa5k

源码目录须包含 `floortrans/`，权重须是与源码兼容的 CubiCasa5k 推理检查点。可将源码和权重放在仓库之外，使用命令行参数指定：

```powershell
python plan_server.py --cubicasa-dir "D:\Models\CubiCasa5k" --cubicasa-weights "D:\ModelWeights\model_best_val_loss_var.pkl"
```

也支持通过环境变量配置：

```powershell
$env:CUBICASA_DIR = "D:\Models\CubiCasa5k"
$env:CUBICASA_WEIGHTS = "D:\ModelWeights\model_best_val_loss_var.pkl"
python plan_server.py
```

命令行参数覆盖对应环境变量。省略权重配置时，服务在选定的源码目录内查找 `model_best_val_loss_var.pkl`。省略源码配置时，服务默认使用 `vendor/CubiCasa5k`。已有外置权重时，可以不用下载仓库里的 LFS 权重。

随附源码来自 CubiCasa5k 提交 `c34440266665a11f4484eb06cd2e4b7d72ad76c1`。本地后处理补丁为墙体阈值增加可选参数，并适配 SciPy 的众数返回值。源码保留上游归属及非商业许可。权重来源见 [上游下载说明](https://github.com/CubiCasa/CubiCasa5k#evaluation)。使用前请查阅 [CubiCasa5k 许可](https://github.com/CubiCasa/CubiCasa5k/blob/c34440266665a11f4484eb06cd2e4b7d72ad76c1/LICENSE)。本仓库中的太极点取识别外围内、沿图纸横竖轴的最大内接矩形中心，图纸上方默认为北。
