# 星宿与居所

手机端 H5 提供出生值日宿测算、守护神介绍和方位建议。上传单套户型图后，后端调用 CubiCasa5k 生成二维轮廓。页面将太极点、八方和二十四山作为独立图层叠加在底图上。

## 启动

只体验星宿与方位建议时，可直接用浏览器打开 index.html。户型识别需要运行 Python 服务。

1. 建议使用 Python 3.12 创建虚拟环境，并执行 `python -m pip install -r requirements.txt`。
2. 安装 Git LFS，在克隆目录运行 `git lfs pull`，下载 `vendor/CubiCasa5k/model_best_val_loss_var.pkl`。
3. 服务默认使用 `vendor/CubiCasa5k` 下的源码及权重。如需使用外部副本，可通过 `CUBICASA_DIR` 和 `CUBICASA_WEIGHTS` 指定路径。
4. 运行 `python plan_server.py`，浏览器访问 `http://127.0.0.1:8001/`。手机测试时用 `--host` 指定电脑的 Wi-Fi IPv4 地址，再从同一局域网访问对应地址。

随附源码来自 CubiCasa5k 提交 `c34440266665a11f4484eb06cd2e4b7d72ad76c1`。本地后处理补丁为墙体阈值增加可选参数，并适配 SciPy 的众数返回值。源码保留上游归属及非商业许可。权重来源见 [上游下载说明](https://github.com/CubiCasa/CubiCasa5k#evaluation)。使用前请查阅 [CubiCasa5k 许可](https://github.com/CubiCasa/CubiCasa5k/blob/c34440266665a11f4484eb06cd2e4b7d72ad76c1/LICENSE)。本仓库中的太极点取识别外围内、沿图纸横竖轴的最大内接矩形中心，图纸上方默认为北。
