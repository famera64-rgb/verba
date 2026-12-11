# Verba 线上部署指南

> 本文档记录 Verba 项目的标准线上部署方式，供后续开发与运维快速复用。

## 1. 服务器环境信息
- **代码仓库**：`https://github.com/famera64-rgb/verba.git`（主分支 `main`）
- **服务器路径**：`/home/ubuntu/verba`（`~/verba`）
- **运行方式**：Docker Compose（`docker-compose.yml`），容器名 `verba-app`，端口 `3000:3000`
- **数据持久化**：宿主机 `./data` 挂载到容器 `/app/data`（SQLite 数据库、TTS 缓存、用户录音均在此目录）
- **环境变量文件**：Docker Compose 通过 `env_file` 读取项目根目录的 **`.env`**（注意：本地开发 `next dev` 读取 `.env.local`，**线上 Docker 读取 `.env`**）

## 2. 必备环境变量（`.env`）
线上服务器 `~/verba/.env` 中需配置（密钥值请勿提交到 Git）：

```bash
# 鉴权与数据库隔离（线上推荐开启）
VERBA_REQUIRE_AUTH=true

# 默认大模型配置（如使用）
VERBA_DEFAULT_PROVIDER=deepseek
VERBA_DEFAULT_API_KEY=<your_llm_api_key>

# 腾讯云智聆口语评测（新版本 soenew）
TENCENT_SOE_SECRET_ID=<your_tencent_secret_id>
TENCENT_SOE_SECRET_KEY=<your_tencent_secret_key>
TENCENT_SOE_APP_ID=<your_tencent_app_id>

# 可选：Simli 数字人视频通话
SIMLI_API_KEY=<your_simli_api_key>
```

## 3. 日常更新部署命令
本地推送到 `origin/main` 后，在 Ubuntu 服务器执行：

```bash
cd ~/verba
git pull origin main
sudo docker compose up -d --build
```

## 4. 常用运维排查命令
- **查看容器状态**：`sudo docker compose ps`
- **查看实时日志**：`sudo docker compose logs -f --tail=100`
- **仅重启容器（改完 `.env` 后）**：`sudo docker compose up -d`
- **停止服务**：`sudo docker compose down`
