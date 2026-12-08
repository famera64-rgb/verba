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

# 3. 启动服务（默认监听 http://localhost:3000）
npm start
```

> 如果想边改代码边热更新，也可以直接运行 `npm run dev`。

## 配置大模型 API（DeepSeek / Kimi / OpenAI）

1. 启动后打开 `http://localhost:3000`
2. 点击左侧 **「模型与设置」**
3. 选择 **DeepSeek**、**Kimi (Moonshot)**、**OpenAI** 或 **自定义 OpenAI 兼容接口**
4. 填入 API Key → 点击 **「测试连接」** → 点击 **「保存并启用」**

## 本地数据存储与备份

- 你的词库进度、自定义生词、生成的短文、难句收藏本、口语记录与模型设置全部存储在项目目录下的 `data/verba.db`。
- 也可以随时在「模型与设置」页面底部一键导出/导入 JSON 备份。
