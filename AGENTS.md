<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## 数据管理交接
涉及数据保存、删除、缓存、文件、备份、恢复或内测时，先读[数据保存、清理与备份](docs/DATA_LIFECYCLE.md)，按清单检查关联影响，原位更新决策和验收状态。

## 词汇学习 V2 交接
涉及词库、今日任务、AI 选词或数据迁移，先阅读 [产品决策、实施记录与验收](docs/VOCAB_V2.md)，变更后同步更新。

公共例句必须先锁定词义。按 docs/VOCAB_V2.md 的例句建设流程从当前数据库选取单词、词性、词义和编号，禁止先写句再猜编号或为迁就例句改义。

## 品牌与产品定位交接
理解产品定位，或涉及品牌、Logo、视觉、文案与动效时，先读 [Verba 品牌与产品定位](docs/BRAND.md)。仅记录用户明确确认的内容，区分暂用方向与正式定稿。关键设计先展示，确认后再继续。

## 设计交接
界面变更前阅读 [统一设计规范](DESIGN_RULES.md)，按其中的维护流程原位整理，遇到特色组件先向用户确认。

## 语音合成费用
每次调用 TTS 生成音频后，在最终回复中说明本次预估费用（人民币），包含试音、补录和重生成。优先按服务返回的计费用量和对应地区的模型单价估算，区分估算和实际账单。仅重听或复用已有录音时说明新增合成费用为 0 元。
