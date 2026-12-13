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

个人备份只迁移当前账号的学习数据。JSON 仅复用同一条消息仍匹配的原录音，ZIP 校验清单后将音频写入当前账号的新地址，提交后清理无引用的旧文件。两种格式均为明文，反向代理须允许 /api/backup 上传 64 MiB。回滚须恢复旧版本配套的数据目录和配置。

### 平台备份与恢复

在 Ubuntu 宿主机独立运行，应用容器不持有备份凭据。每小时使用 SQLite 在线备份逐库读取已提交数据，连同关联录音和隔离区原件做一批 Restic 加密快照。逐库一致，跨库不保证同一时刻。每次扫描全部源文件，仓库去重后增量存储。排除可再生缓存、词典和 .env，单独保管部署配置与恢复密钥。保留最近 24 个小时、30 个日历日、6 个自然月各自的代表快照，取并集。每月 1 日 03:30 检查仓库、独立恢复最新快照，成功后回收无引用数据。

1. 安装 Python 3.10+、flock、Restic（本地验证版 0.20.0），运行 `python3 -B scripts/platform_backup_test.py`。为生产单独初始化异地加密仓库，开启独立访问控制和存储端防误删。不要与其他应用共享仓库。密码离线另存，丢失无法恢复。工作目录预留足够空间容纳完整临时副本。
2. 在宿主机创建仅 root 可读的 /etc/verba-backup/environment，按下列模板填写。后端认证变量也只放在此处。另建同权限的 /etc/verba-backup/alert，只写 VERBA_BACKUP_ALERT，值为接收 JSON POST 的 HTTPS 告警地址。不要把这些文件放入项目。调整数据路径时同步修改服务内的 ReadWritePaths，SQLite 只读连接可能需要创建 WAL 附属文件。

```ini
VERBA_BACKUP_SOURCE=/home/ubuntu/verba/data
VERBA_BACKUP_HOST=verba-production
RESTIC_REPOSITORY=s3:https://<endpoint>/<bucket>/verba
RESTIC_PASSWORD_FILE=/etc/verba-backup/password
```

3. 从已核对的发布版本安装，升级脚本和定时器时重复安装。先手动验证首份快照、演练结果和告警送达，再启用定时器。服务失败由 OnFailure 通知，另从外部监测最新成功时间以覆盖主机离线。任务日志用 journalctl 查看。缺失录音会保留标记不完整的快照，暂停本次淘汰并告警。核对历史隔离文件和消息归属，禁止自动认领，故障期间优先选上一份已验证的完整快照。

```bash
sudo install -D -m 0755 scripts/platform_backup.py /usr/local/lib/verba/platform_backup.py
sudo install -m 0644 ops/verba-archive* /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl start verba-archive@backup.service
sudo systemctl start verba-archive@drill.service
# 以下操作会发送一次演练告警
sudo systemctl start verba-archive-alert.service
sudo systemctl enable --now verba-archive-backup.timer verba-archive-drill.timer
sudo systemctl list-timers 'verba-archive*'
```

4. 灾难恢复时使用同一受控环境，在隔离主机执行 `python3 /usr/local/lib/verba/platform_backup.py restore --snapshot latest --target /srv/verba-recovered`。也可传入已核实属于该实例的快照 ID。目标必须不存在，父目录须受保护。程序验证文件、数据库和录音，清除登录会话、标记中断任务后才交付目录。停写并保留现状后再切换到相匹配的版本与数据，核对权限、轮换鉴权密钥、重新登录，抽查进度和音频，再恢复流量。禁止直接覆盖运行库。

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
