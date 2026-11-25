# 星宿与居所

手机端 H5 提供出生值日宿测算、守护神介绍和方位建议。上传单套户型图后，后端调用 CubiCasa5k 生成二维轮廓。页面将太极点、八方和二十四山作为独立图层叠加在底图上。

## 启动

只体验星宿与方位建议时，可直接用浏览器打开 index.html。户型识别需要运行 Python 服务。

1. 建议使用 Python 3.12 创建虚拟环境，并执行 `python -m pip install -r requirements.txt`。
2. 从 [CubiCasa5k 官方仓库](https://github.com/CubiCasa/CubiCasa5k) 获取源码和官方检查点。当前开发环境使用源码提交 `c34440266665a11f4484eb06cd2e4b7d72ad76c1`。若源码中的 `extract_wall_polygon` 有两处 `stats.mode(widths).mode[0]`，将其改为 `stats.mode(widths, keepdims=True).mode[0]`，以兼容新版 SciPy。
3. 把环境变量 `CUBICASA_DIR` 设为源码目录，把 `CUBICASA_WEIGHTS` 设为检查点文件路径。原工作区默认查找同级 `referCode/CubiCasa5k` 和其中的 `model_best_val_loss_var.pkl`。
4. 运行 `python plan_server.py`，浏览器访问 `http://127.0.0.1:8001/`。手机测试时用 `--host` 指定电脑的 Wi-Fi IPv4 地址，再从同一局域网访问对应地址。

模型代码和权重由上游提供，请在使用前查阅 [CubiCasa5k 许可](https://github.com/CubiCasa/CubiCasa5k/blob/c34440266665a11f4484eb06cd2e4b7d72ad76c1/LICENSE)。本仓库中的太极点取识别外围内、沿图纸横竖轴的最大内接矩形中心，图纸上方默认为北。
