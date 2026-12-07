# AI Works 发布与验收

核对日期：2026-12-07（Asia/Tokyo）。

## 已发布版本

- [知乎项目页](https://www.zhihu.com/project/detail/90797)：项目 ID `90797`，版本 `1.0.0`，平台返回 `review_status: passed`，项目页已显示可运行的内嵌应用。
- [正式应用](https://dg491kiedyy9.aiworks.site/) 与 [路演视频](https://dg491kiedyy9.aiworks.site/pitch/index.html) 均通过无登录 HTTP 200 检查。
- 上传源码来自 `lyz_dev` 的 `25e4a68`，包含 `3302c5a` 新增的视频与播放页；后续验收文档提交不改变这份已部署代码。
- 使用官方 `zhihu-ai-works-deploy-helper` v1.2.2 生成纯静态前端描述符；Node 22、npm ci、build:track、静态产物 out。无 Node 后端、bootstrap 或 CloudBase 数据库。
- 归档 SHA256：`317fccf7cca96e530b0e3cd417e344689826e0fc3f489e22a30ec81d7c5bd906`；17,926,124 字节、42 个文件，CRC 与来源记录校验通过。上传副本名为 `EnergyMuse-AIWorks-25e4a68.zip`，内容与原始 `EnergyMuse.zip` 一致。
- ZIP 不含 Git 历史、Python 服务、模型、node_modules、本地环境文件或构建产物。平台事件桥仅注入隔离交付副本，原业务源码未因此修改。

## 实际验收

- 5 项业务测试、1259 字符字体覆盖检查、最终交付副本生产构建通过。
- Chrome 中输入 `2002-09-17`、女性：翼火蛇、南方朱雀及原吉方正常。
- 预览页真实上传公开户型 fixture，OPTIONS 204、POST 200，罗盘显示轮廓、文件名和太极点。
- 正式域名已加入识别服务 CORS。正式知乎项目页内嵌应用通过原生文件选择器上传同一 fixture，显示识别成功与罗盘叠加；正式 Origin 的独立 OPTIONS 检查为204。
- 预览页面和正式内嵌页面均实际下载画笺；下载文件经 Pillow 解码，PNG、900 × 1200。正式内嵌下载为 `养元画笺-翼火蛇 (3).png`。
- 1511px 桌面及模拟390 × 844手机视口验收；修方三个子页无页面横向溢出，四种心愿可切换，12月14个吉日/5个上吉，摆件全部8件、各心愿筛选3件。
- Chrome DevTools 实际字体检查确认使用网页 STZhongsong；不是仅检查 CSS 字体声明。
- 视频页面已实际播放：时长90.005秒，播放推进至5.37秒后暂停。未声称完整观看90秒或完成实体手机测试。

## 识别服务

仍使用 GCP `armazi-apps-hq` 东京区的 `energymuse-recognition`，公网 API 为 `https://energymuse-recognition-kn7oqlibpq-an.a.run.app/api/taiji`。

最终就绪修订为 `energymuse-recognition-00004-q5x`，100%流量、2 CPU、4 GiB、并发1、超时120秒、最高1实例。此次只更新 CORS 来源；保留原 Pages/本地来源并加入已观察到的预览与正式域名，未新增 IAM 权限。

## 初期预览异常

平台首次显示部署成功时，预览入口曾返回空白404。保存草稿和同包重建后仍观察过404；项目进入审核后预览恢复，随后审核通过、正式域名及内嵌应用验收成功。没有证据确认404由ZIP文件名导致，不将推测写作根因。

完整结构化记录见 [aiworks-verification.json](aiworks-verification.json)，可复现打包步骤见 [aiworks.md](aiworks.md)。
