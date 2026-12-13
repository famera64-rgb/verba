# Verba — AI 语境英语与雅思精进工作台

以「今日词汇」为锚点，打通 **背词（SM-2 间隔重复）→ AI 生成专属短文与点句语法追问 → 双轨纠错 AI 语音口语对话** 的个人英语学习平台。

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

## 配置大模型 API（DeepSeek / Kimi / OpenAI）

1. 启动后打开 `http://localhost:3000`
2. 点击左侧 **「模型与设置」**
3. 选择 **DeepSeek**、**Kimi (Moonshot)**、**OpenAI** 或 **自定义 OpenAI 兼容接口**
4. 填入 API Key → 点击 **「测试连接」** → 点击 **「保存并启用」**

## 本地数据存储与备份

- 默认数据目录为 data，可用 VERBA_DATA_DIR 指定。主库 verba.db 保存账号、登录会话和首个账号的业务数据，其余账号使用 users 下的独立库。录音在 user-audio 下按账号隔离。
- 「模型与设置」提供含录音的 ZIP 和轻量 JSON。两者均未加密，均不含登录凭据或模型密钥。个人备份上限 64 MiB、4096 条录音。平台加密快照、密钥和恢复演练见[部署指南](DEPLOY.md)。

## 词汇学习 V2 交接
涉及词库、今日任务、AI 选词或数据迁移，先阅读 [产品决策、实施记录与验收](docs/VOCAB_V2.md)，变更后同步更新。

## 设计交接
界面变更前阅读 [统一设计规范](DESIGN_RULES.md)，按其中的维护流程原位整理，遇到特色组件先向用户确认。
