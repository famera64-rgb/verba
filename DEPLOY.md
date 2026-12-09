# Verba 服务器部署指南（国内 / 香港轻量服务器）

本指南适用于阿里云、腾讯云、火山引擎等**国内或香港轻量应用服务器**（推荐配置：2核 2G 以上，Ubuntu 22.04 / Debian 12）。

## 1. 服务器安装 Docker（如已安装可跳过）

```bash
curl -fsSL https://get.docker.com | sh
sudo systemctl enable --now docker
```

> 若国内服务器拉取 Docker 镜像较慢，可配置国内镜像源或直接使用香港节点。

## 2. 拉取代码并配置环境变量

```bash
git clone https://github.com/famera64-rgb/verba.git
cd verba
cp .env.example .env
nano .env
```

在 `.env` 中修改以下两项：
- `VERBA_AUTH_SECRET`：随便改一串 32 位以上随机字符。
- `VERBA_DEFAULT_API_KEY`：填入你的 DeepSeek / Kimi / OpenAI API Key（填好后朋友注册登录即可直接用 AI，不需要自己配 Key）。
- `VERBA_REQUIRE_AUTH=true`：开启强制登录（第一个注册的账号自动成为管理员）。

## 3. 一键启动服务

```bash
docker compose up -d --build
```

启动后访问 `http://你的服务器IP:3000` 即可使用（请确保服务器防火墙/安全组已放行 `3000` 端口）。

## 4. 可选：导入本地 40 万离线词库（秒级查词 & 词形变体）

如果想在服务器上启用离线词库，任选以下一种方式：
- **方式 A（推荐，直接上传本地已建好的文件）**：将你电脑上的 `d:\verba\verba\data\ecdict.db` 上传到服务器的 `verba/data/ecdict.db`。
- **方式 B（在服务器自动构建）**：
  ```bash
  docker exec -it verba-app node scripts/build-ecdict.mjs
  ```

## 5. 后续更新代码

```bash
cd verba
git pull
docker compose up -d --build
```

> 所有用户数据、学习进度、词库和语音缓存都保存在宿主机 `./data` 目录中，重建容器不会丢失数据。
