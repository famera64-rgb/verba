# Verba · 在语境中学英语

Verba 面向长期英语学习者。把学过的词带进文章、语法课和口语对话，逐步从读懂走向会用。

## 项目文档

| 需要了解 | 从这里开始 |
| --- | --- |
| 开发协作与设计 | [协作约定](AGENTS.md) · [品牌与产品定位](docs/BRAND.md) · [界面与动效规范](DESIGN_RULES.md) |
| 词库与学习 | [词汇学习交接](docs/VOCAB_V2.md) · [词库建设报告](docs/词库建设报告.md) · [拓展学习复核](docs/拓展学习教学复核.md) |
| 语法课程 | [英语语法总纲](docs/英语语法总纲.md) · [知识目录](docs/语法知识目录.csv) · [考研路线](docs/GRAMMAR.md) |
| 课堂制作 | [教学设计](docs/语法教学设计.md) · [定语从句脚本](docs/定语从句互动课堂脚本.md) · [进度与数据](docs/语法数据设计.md) |
| 测试与发布 | [界面验收](docs/UI_TEST.md) · [数据与备份](docs/DATA_LIFECYCLE.md) · [部署指南](DEPLOY.md) |

## 环境要求

- **Node.js 22+**（项目使用 Node.js 22 内置 `node:sqlite`，无需额外安装数据库或原生 C++ 编译工具）
- 浏览器建议使用 **Chrome / Edge**（原生支持 Web Speech API 免费语音识别与英/美音朗读）

## 本地启动步骤

```bash
# 1. 进入项目目录并安装依赖
cd verba
npm install

# 2. 构建生产版本（推荐，响应极快且无开发模式浮标）
npm run build

# 3. 仅限个人电脑预览（PowerShell）
$env:VERBA_LOCAL_ONLY="true"
npm start -- -H 127.0.0.1
```

> macOS/Linux 使用 `VERBA_LOCAL_ONLY=true npm start -- -H 127.0.0.1`。开发热更新使用 `npm run dev -- -H 127.0.0.1`。本地免登录模式不可公开访问。生产部署请按 [部署指南](DEPLOY.md) 配置 HTTPS 与专用密钥。

语法试教入口在开发模式下可见。生产构建默认隐藏。如需在测试构建中启用，请在构建前设置 `NEXT_PUBLIC_VERBA_GRAMMAR=true`。课堂录音随项目发布，播放和重播不调用合成服务。

## 个人设置与管理中心

个人设置按学习、语音、设备使用偏好、资料和数据分组。只有已核实且具备管理员角色的 sen 可在管理中心测试和启用平台模型。未登录预览不提供管理入口，可通过服务器环境配置模型。旧个人密钥不会自动共享，首次升级请阅读[部署指南](DEPLOY.md)。

## 本地数据存储与备份

- 默认数据目录为 data，可用 VERBA_DATA_DIR 指定。主库 verba.db 保存账号、登录会话和首个账号的业务数据，其余账号使用 users 下的独立库。录音在 user-audio 下按账号隔离。
- 「模型与设置」提供含录音的 ZIP 和轻量 JSON。两者均未加密，均不含登录凭据或模型密钥。ZIP 默认上限 1 GiB、4096 条录音，文字数据上限 64 MiB。平台加密快照、密钥和恢复演练见[部署指南](DEPLOY.md)。
