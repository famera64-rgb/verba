# Verba 线上部署指南

> 本文档记录 Verba 项目的标准线上部署方式，供后续开发与运维快速复用。

## 1. 服务器环境信息

### 千问固定场景与朗读

在服务器项目根目录 .env 中设 NEXT_PUBLIC_VERBA_QWEN_TTS=true 后用 docker compose build verba 构建，开关编入客户端和服务端，单独重启不会切换。默认关闭。密钥只来自服务端百炼配置，禁止放进构建参数。单词和 Live 分别保留原有发音服务与 Omni。
发布前单独传输 data/tts-fixed/qwen-v1.sqlite，放在宿主机同名路径，核对校验值并用新镜像运行 node --experimental-strip-types scripts/scene-audio.mjs --check。当前三位老师各 166 条。不要用本地测试库覆盖线上个人数据。固定场景命中应返回 X-TTS-Cache 为 FIXED。千问动态合成按字符预留费用，成功后记入用量。文章朗读另按文章内容与口音识别版本，执行文章语音模块额度。估算费用需与服务商账单核对。保留旧镜像、配置与旧音频目录，回退时恢复对应构建版本。

### 口语发布验收

1. 确认容器运行新版本、管理中心固定音频已就绪。访问 [口语计时入口](https://verbacube.com/?speechDebug=1)，登录后进入普通外教的随心聊，开启自动朗读。正常入口不显示计时。
2. 同一外教连续发 5 条不同短问题，每次等播完，间隔小于 60 秒。记录首轮与后四轮的回复、等音频、起播、总计以及缓存类型。只比较不同回复且没有命中缓存的轮次。英文和等译文属于回复的一部分，语音可能与翻译同时执行，不要把分项累加。起播取浏览器 playing 事件，实际扬声器声音需试听。
3. 核对正在输入到音文联动的过渡、整句不卡顿、自动播放次数。等待期间关闭朗读、进入其他会话，检查没有旧音频响起。超时显示文字，手动重听仍可用。60 秒后再次发送，检查空闲连接释放后可恢复。
4. 两个测试账号分别同时与不同外教交流，确认内容与声线无串用。复查固定跟读首句、Live、分析卡折叠与重读。出现异常记录时间、环境和计时行，不要提交原文、凭证或完整网络日志。对比结果以实际线上样本为准。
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

### 新手入口与账号保护（默认关闭）

先在隔离环境验证，再在目标环境设置 VERBA_REQUIRE_AUTH=true 和 VERBA_ONBOARDING=true。默认沿用原登录注册。启用后旧账号可登录，旧注册接口停止新建，未登录时进入 /welcome。确认挂载的 data/ecdict.db 完整，npm run build 会自动生成 Entry.html，勿仅复制离线演示页替代正式入口。主库新增 first_use，平台恢复脚本需同步更新。启用后已有无密码账号依赖找回入口，回退前必须安排恢复路径，不能仅关闭欢迎页。

先用隔离库验证新账号、老账号、退出恢复、跨标签、计费与回滚。初始保护为单实例全站每小时最多 30 个新账号，未设密码时每日文字上限 20,000 Tokens，Live 默认每日 5 分钟，按管理中心模块额度执行，仍受单次时长、费用及全站预算约束。并非身份验证，设置密码即可进入普通额度。公开开放前在可信反向代理补充按来源限流，核对预算和单机容量，检查异常注册及未完成账号。旧备份还原后检查被撤销的凭证是否回退。

## 3. 账号与录音升级检查

生产入口必须使用 HTTPS，反向代理到应用。Compose 强制登录并关闭本地免登录模式。启动前核实服务器已有独立 VERBA_AUTH_SECRET，不要把实际值写入仓库。密钥缺失或不合要求会阻止启动。升级后原有账号及密码保留，旧登录需要重新验证。更换密钥也会使现有会话失效。修改密码会撤销该账号所有旧会话。

首次升级须先停止旧实例和写入，完整备份原 data（包括 users、user-audio 和 SQLite 附属文件）及配置。仅启动一个新实例进行迁移。旧录音按各账号的用户消息关联移到 user-audio/账号编号。无明确归属或冲突的旧文件不对外提供，原件保留在 unassigned 或原处，查阅启动日志后人工核对。若以前自定义了 VERBA_DATA_DIR，先核对原项目 data/user-audio，旧版录音可能仍在那里。未核对归属前不要合并不同实例的数据目录。

个人备份只迁移当前账号的学习数据。JSON 仅复用同一条消息仍匹配的原录音，ZIP 校验清单后将音频写入当前账号的新地址，提交后清理无引用的旧文件。两种格式均为明文，JSON 及 ZIP 内学习数据上限 64 MiB。ZIP 默认 1024 MiB，应用环境变量 VERBA_BACKUP_MAX_MIB 可设 1–2048，录音最多 4096 条。仅对 /api/backup 配置匹配的上传大小、超时及流式传输，预览和正式恢复各上传一次。录音逐条处理，数据目录需另留至少两倍归档大小的临时空间，另计代理缓冲及并发。回滚须恢复旧版本配套的数据目录和配置。

### 平台模型与管理员

注册一律为普通用户。管理中心仅向已登录且账号为 sen、角色为 admin 的用户开放，由服务端统一计算权限。昵称和首位注册身份不授予权限。个人偏好接口不接受模型字段，模型读取、启用及连接测试都要验证权限。

部署新版本后，在项目目录执行 `sudo docker compose exec verba node scripts/model-admin.mjs` 只读核对账号、编号、角色和创建时间。先通过独立渠道核实所有者。已有 admin 无需操作。仅在核实通过且角色缺失时执行 `sudo docker compose exec verba node scripts/model-admin.mjs --grant 已核实的数字编号`，会撤销该账号全部旧登录。禁止仅凭同名注册授权。上线回归应同时覆盖普通账号、无权限的同名账号、错误编号和未登录访问。

首次启用可使用服务器 VERBA_DEFAULT_PROVIDER、VERBA_DEFAULT_API_KEY、VERBA_DEFAULT_BASE_URL 和 VERBA_DEFAULT_MODEL。管理中心保存后启用主库独立配置，管理员手填的密钥存入主库，环境密钥仅在同一服务和地址且没有保存密钥时使用，不写入数据库。更换地址需重新提供匹配的密钥。旧个人模型配置留存，不会自动用于全站。个人备份不含平台配置，服务器快照含数据库内凭据，须保护快照和密钥。切换前先准备平台模型并测试，未启用时仅可用非 AI 功能及已有演示能力。当前不新增 Token 管理。

### 个人测试阶段（当前推荐）

个人 ZIP 供单账号迁移。宿主机每日快照覆盖实例内所有账号，仅适用于当前私人测试环境。启用后每天按服务器时间 03:00 备份到本机独立加密仓库，保留最近 7 个有成功快照的日期，手动演练。与正式策略分标签管理。若机器或系统盘损坏，同盘备份可能一起丢失。每周及重要更新前将个人 ZIP 下载到受保护的另一台设备。

1. 先按下文安装依赖、脚本与服务单元，暂不启用正式版定时器。创建仅 root 可访问的 /etc/verba-backup 与 /var/lib/verba-archive，使用密码管理器生成仓库密码并离线保管。将密码单独保存到 /etc/verba-backup/password，权限 0600。首次配置前确认路径没有其他实例的数据，勿覆盖已有配置。
2. 在 /etc/verba-backup/environment 写入以下内容并设权限 0600。无需云存储凭据，未配置 alert 文件时从系统日志查看失败。

```ini
VERBA_BACKUP_PROFILE=personal
VERBA_BACKUP_SOURCE=/home/ubuntu/verba/data
VERBA_BACKUP_HOST=verba-personal
RESTIC_REPOSITORY=/var/lib/verba-archive/repo
RESTIC_PASSWORD_FILE=/etc/verba-backup/password
```

3. 首次创建空仓库时执行第一行，已有仓库跳过。逐步检查退出状态，首份备份和演练均成功才启用每日任务。演练在临时目录进行，不替换正在使用的数据。

```bash
sudo restic -r /var/lib/verba-archive/repo --password-file /etc/verba-backup/password init
sudo systemctl start verba-archive@backup.service
sudo systemctl start verba-archive@drill.service
sudo systemctl enable --now verba-archive-daily.timer
sudo systemctl list-timers verba-archive-daily.timer
sudo journalctl -u verba-archive@backup.service -n 30
```

升级默认保留原注册方式。正式发码前使用 sen 在管理中心 → 内测管理选择「邀请注册」，核验无邀请码无法注册、旧账号可以登录，再生成批次。轮换 VERBA_AUTH_SECRET 前需安排未用码重发。回退到旧版时邀请限制不再生效，回退前先在入口暂停新注册。内测的注册限制、通知与数据清理计划统一见[数据保存、清理与备份](docs/DATA_LIFECYCLE.md)。

### 正式版平台备份与恢复

切换前停用每日定时器，另建专用异地仓库，设置 VERBA_BACKUP_PROFILE=production，保留旧仓库独立凭据及策略记录用于恢复。新旧仓库的历史数据不会自动迁移或互相淘汰。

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

词库与阅读版首次打开各账号数据库时自动补充阅读位置、问答范围及自定义标题字段和索引。无需手动改表或重新导入词典。跨版本升级还应检查第 3 节的账号和录音迁移。任务状态保留 7 天，超过 5 分钟未确认的任务需核对原始记录。服务中断不会自动补发模型请求。

以下步骤适用于当前 Ubuntu 单实例和默认 data 挂载。若自定义数据路径或另有写入进程，按实际路径备份并停止所有写入。先核对 .env、HTTPS、磁盘空间和运行中容器挂载，确认 git status 无未保存的部署改动。新版本使用统一的模型配置，先阅读第 3 节。升级后检查注册方式与费用额度，开放内测前切换为邀请注册。每日备份须单独在宿主机启用。

```bash
cd ~/verba
git status --short
df -h .
sudo du -sh data
sudo docker inspect verba-app --format '{{json .Mounts}}'
git rev-parse HEAD
sudo docker inspect verba-app --format '{{.Image}}'
```

记下旧提交和镜像 ID。逐行执行，任何一步失败都先停止后续操作。核实新提交与本次发布一致后再构建。构建期间旧容器继续运行。

```bash
git pull --ff-only origin main
git rev-parse HEAD
sudo docker compose build verba
```

等后台任务结束，保留旧镜像。将备份存放在构建目录外，确认归档完整再启动新容器。备份包含明文密钥，仅限管理员访问。

```bash
backup=$(sudo mktemp -d /var/backups/verba-XXXXXXXX)
echo "$backup"
sudo docker compose stop verba
sudo tar -C "$PWD" -cf "$backup/pre-upgrade.tar" data .env
sudo tar -tf "$backup/pre-upgrade.tar" >/dev/null
sudo docker compose up -d --no-build verba
sudo docker compose ps
sudo docker compose logs --tail=80 verba
sudo docker compose exec verba node scripts/model-admin.mjs
```

若归档失败且新容器尚未启动，可用 `sudo docker compose start verba` 恢复原容器。上线后核对 sen 权限、模型连接、原学习进度、完整词典查词、阅读位置恢复和旧录音。回滚时停止写入，先另存发布后的新增记录，再恢复配套的旧版本、镜像、配置及数据快照。不要用旧镜像直接连接已升级的数据。

## 5. 常用运维排查命令
- **查看容器状态**：`sudo docker compose ps`
- **查看实时日志**：`sudo docker compose logs -f --tail=100`
- 随心聊生成异常可在重新部署前执行 `sudo docker compose logs --timestamps --since 2h verba 2>&1 | grep -F '[speaking.turn]'`。按用户看到的排查编号匹配 `trace`。没有编号时按出错时间和模式查找。容器重建可能清除旧日志。
- `blank` 表示空白，`missing_example` 表示缺少示范，`invalid_json` 表示格式异常，`incomplete` 表示模型未正常完成。相同编号下的 `retry` 表示补试，`recovered` 表示补试成功，`failed` 表示本轮失败，`feedback_failed` 表示回复已经发出但分析未完成。耗时 `ms` 仅统计单次模型调用。此日志不包含对话原文。
- **仅重启容器（改完 `.env` 后）**：`sudo docker compose up -d`
- **停止服务**：`sudo docker compose down`
