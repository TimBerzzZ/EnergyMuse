<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# 项目协作说明

## UI 与内容修改后的字体检查

每次修改 UI 或内容后，交付前检查项目是否已向华文中宋网页字体服务申请页面显示所需的所有字符。

- 收集 HTML 中的可见文案和 JavaScript 动态渲染的文案，覆盖各星宿结果、提示和错误状态。如果 CSS 也生成可见文字，一并检查。字符范围包括汉字、数字、拉丁字母及标点。
- 解码 index.html 中华文中宋字体请求链接的 text 参数，将实际使用的字符与已申请字符逐一比对。将缺失字符合并到现有集合，去重后重新编码，保留此前申请的字符。
- 更新后再次比对，确认没有缺字，并检查字体请求能否正常加载。条件允许时，在手机预览验证新增文案是否混用备用字体。如果无法完成字体加载或真机验证，在交付说明中注明。

## 华文中宋数字与文字的视觉对齐

- 华文中宋的数字与文字同行时，单独用 CSS 微调数字的垂直位置，让两者字形的视觉中心落在同一条水平线上。字号、设备或字体版本变化时，复核实际显示，并按需要调整偏移量。
- 日期等连续数字可以作为一组微调。偏移仅作用于数字或日期组，避免改变整行行高或带动相邻文字。
