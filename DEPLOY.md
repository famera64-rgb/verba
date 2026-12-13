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
# 每个环境使用独立、稳定的随机值，至少 32 个字符。勿复制占位符或开发默认值。
VERBA_AUTH_SECRET=<server-only-random-secret>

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

## 3. 账号与录音升级检查

生产入口必须使用 HTTPS，反向代理到应用。Compose 强制登录并关闭本地免登录模式。启动前核实服务器已有独立 VERBA_AUTH_SECRET，不要把实际值写入仓库。密钥缺失或不合要求会阻止启动。升级后原有账号及密码保留，旧登录需要重新验证。更换密钥也会使现有会话失效。修改密码会撤销该账号所有旧会话。

首次升级须先停止旧实例和写入，完整备份原 data（包括 users、user-audio 和 SQLite 附属文件）及配置。仅启动一个新实例进行迁移。旧录音按各账号的用户消息关联移到 user-audio/账号编号。无明确归属或冲突的旧文件不对外提供，原件保留在 unassigned 或原处，查阅启动日志后人工核对。若以前自定义了 VERBA_DATA_DIR，先核对原项目 data/user-audio，旧版录音可能仍在那里。未核对归属前不要合并不同实例的数据目录。

新版本禁止用个人 JSON 代替平台备份。全量恢复仅复用当前账号相同消息仍关联的原文件，缺失项恢复文字。被替换且无引用的录音会在事务提交后清理。回滚须恢复旧版本配套的数据目录，不能只回退代码。恢复服务器快照后轮换独立密钥并重新登录，避免恢复过期的登录权限。

## 4. 日常更新部署命令
推送到 origin/main 只更新代码仓库。发布前核对目标提交，先在隔离环境运行 npm run build、npm run test:study、npm run test:tasks 和 npm run test:accounts。生产环境手动部署，提前构建镜像。切换前等待 AI 任务结束，停止写入并对整个 data 目录做一致性备份，记录旧提交和镜像。保留服务器现有 .env。

本次版本首次启动按账号创建 background_tasks 表，读取旧版数据时还会初始化词汇 V2。任务状态保留 7 天，超过 5 分钟未确认的任务需核对原始记录。服务中断不会自动补发模型请求。发布后验证账号隔离、旧学习进度、生成中刷新、未读提示与音视频释放。回滚时停止写入，恢复匹配的镜像和数据快照，先保护发布后的新增记录。

在 Ubuntu 服务器执行以下更新命令：

```bash
cd ~/verba
git pull --ff-only origin main
sudo docker compose up -d --build
```

## 5. 常用运维排查命令
- **查看容器状态**：`sudo docker compose ps`
- **查看实时日志**：`sudo docker compose logs -f --tail=100`
- **仅重启容器（改完 `.env` 后）**：`sudo docker compose up -d`
- **停止服务**：`sudo docker compose down`
